#!/usr/bin/env python
import sys
import os
import datetime

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.models import MrBookingSessionState
from app.services.booking_agent import process_agent_step
from app.services.email_service import email_service
from app.config import settings

def test_mr_window_gate():
    print("--- Testing MR Booking Window Gate (10 AM - 12 PM IST) ---")
    session = MrBookingSessionState(
        session_id=f"sess-test-gate-{int(datetime.datetime.now().timestamp())}",
        sender_id="fb-test-gate-1",
        channel="messenger",
        created_at=datetime.datetime.utcnow().isoformat(),
        updated_at=datetime.datetime.utcnow().isoformat()
    )

    # Initial trigger without bypass
    session, msg, _ = process_agent_step(session, "BOOK", bypass_ist_window=False)
    assert session.step == "CONFIRM_MR_ELIGIBILITY"

    # Current IST time is ~19:00 IST (outside 10:00 - 12:00 window)
    session, msg, tool_log = process_agent_step(session, "1", bypass_ist_window=False)
    
    # Verify that MR booking is gated
    assert session.step == "CONFIRM_MR_ELIGIBILITY", f"Expected to remain in CONFIRM_MR_ELIGIBILITY, got {session.step}"
    assert "only available between" in msg or "10:00 AM and 12:00 PM IST" in msg
    assert tool_log and tool_log.tool_name == "verify_booking_window"
    assert tool_log.result.get("allowed") is False
    print("MR Booking Gate Passed! MR appointment successfully gated outside 10:00 AM - 12:00 PM IST.")

def test_full_mr_booking_flow():
    print("\n--- Testing MR Booking Flow (No patient fields; includes Company, Phone, Email) ---")
    session = MrBookingSessionState(
        session_id=f"sess-test-mr-{int(datetime.datetime.now().timestamp())}",
        sender_id="fb-test-mr-1",
        channel="messenger",
        created_at=datetime.datetime.utcnow().isoformat(),
        updated_at=datetime.datetime.utcnow().isoformat()
    )

    steps = [
        ("BOOK", "TRIGGERED"),
        ("1", "CONFIRM_MR_ELIGIBILITY"),       # MR Category
        ("1", "SELECT_LANGUAGE"),               # English
        ("Dr. Rajesh Mehta", "COLLECT_NAME"),
        ("Sun Pharma Ltd", "COLLECT_COMPANY"),  # Company Name
        ("9876543210", "COLLECT_PHONE"),        # Contact Phone (MR)
        ("rajesh@sunpharma.com", "COLLECT_EMAIL"), # Email (MR)
        ("1", "SELECT_SLOT"),                   # 10:00 AM IST
        ("CONFIRM", "REVIEW_CONFIRMATION")
    ]

    last_msg = ""
    for user_input, expected_prev_step in steps:
        session, msg, tool_log = process_agent_step(session, user_input, bypass_ist_window=True)
        last_msg = msg
        print(f"User: {user_input} -> Agent Step: {session.step}")

    assert session.step == "CONFIRMED", f"Expected CONFIRMED, got {session.step}"
    assert session.calendar_invite_link and "calendar.google.com" in session.calendar_invite_link
    assert "Your appointment is confirmed!" in last_msg
    assert "[Add to Google Calendar]" in last_msg
    assert "sent to the clinic" in last_msg

    # Assert MR fields are stored
    assert session.company_name == "Sun Pharma Ltd"
    assert session.phone == "9876543210"
    assert session.email == "rajesh@sunpharma.com"

    # Assert Patient fields are NOT set in MR session
    assert not session.age, f"MR booking should not have age, got {session.age}"
    assert not session.gender, f"MR booking should not have gender, got {session.gender}"

    print("MR Booking Flow Passed! Message:\n", last_msg.encode("ascii", "replace").decode("ascii"))

def test_full_patient_booking_flow():
    print("\n--- Testing Patient Booking Flow (Includes Age & Gender; No Company Name) ---")
    session = MrBookingSessionState(
        session_id=f"sess-test-pat-{int(datetime.datetime.now().timestamp())}",
        sender_id="fb-test-pat-1",
        channel="messenger",
        created_at=datetime.datetime.utcnow().isoformat(),
        updated_at=datetime.datetime.utcnow().isoformat()
    )

    steps = [
        ("BOOK", "TRIGGERED"),
        ("2", "CONFIRM_MR_ELIGIBILITY"), # Patient Consultation
        ("1", "SELECT_LANGUAGE"),        # English
        ("Ananya Sharma", "COLLECT_NAME"),
        ("29", "COLLECT_AGE"),           # Age (Patient only)
        ("2", "COLLECT_GENDER"),         # Female (Patient only)
        ("9876543210", "COLLECT_PHONE"),
        ("ananya@gmail.com", "COLLECT_EMAIL"),
        ("1", "SELECT_SLOT"),            # 1:00 PM IST
        ("CONFIRM", "REVIEW_CONFIRMATION")
    ]

    last_msg = ""
    for user_input, expected_prev_step in steps:
        session, msg, tool_log = process_agent_step(session, user_input, bypass_ist_window=True)
        last_msg = msg
        print(f"User: {user_input} -> Agent Step: {session.step}")

    assert session.step == "CONFIRMED", f"Expected CONFIRMED, got {session.step}"
    assert session.calendar_invite_link and "calendar.google.com" in session.calendar_invite_link
    assert "Your appointment is confirmed!" in last_msg
    assert "[Add to Google Calendar]" in last_msg
    assert "sent to the clinic" in last_msg

    # Assert Patient fields are stored
    assert session.age == "29"
    assert session.gender == "Female"
    assert session.phone == "9876543210"
    assert session.email == "ananya@gmail.com"

    # Assert MR fields are NOT set in Patient session
    assert not session.company_name, f"Patient booking should not have company name, got {session.company_name}"

    # Verify emails sent to clinic
    emails = email_service.get_sent_clinic_emails()
    assert len(emails) >= 2, f"Expected at least 2 emails sent to clinic, got {len(emails)}"
    print(f"Patient Booking Flow Passed! Total clinic emails logged: {len(emails)}")
    print("Latest clinic email subject:", emails[-1]["subject"])
    print("Latest clinic email recipient:", emails[-1]["recipient"])

def test_google_sheets_sync():
    print("\n--- Testing Google Sheets & Drive MCP Sync ---")
    from app.services.google_sheets import google_sheets_service
    drive_diag = google_sheets_service.verify_google_drive_connection()
    assert drive_diag["status"] == "connected"
    assert "sujeetpandey502@gmail.com" in drive_diag["account"]
    assert "Google Drive" in drive_diag["workspace_service"]

    rows = google_sheets_service.get_sheet_rows()
    assert len(rows) >= 3, f"Expected at least 3 rows in clinic sheet, got {len(rows)}"
    last_row = rows[-1]
    assert last_row["category"] == "Patient Consultation"
    assert last_row["full_name"] == "Ananya Sharma"
    assert last_row["age"] == "29"
    assert last_row["gender"] == "Female"
    assert last_row["contact_phone"] == "9876543210"
    assert last_row["email"] == "ananya@gmail.com"
    assert last_row["status"] == "CONFIRMED"
    print(f"Google Sheets Sync Passed! Total rows in sheet: {len(rows)}")
    print(f"Latest synced row: Row #{last_row['row_number']} | {last_row['category']} | {last_row['full_name']} | {last_row['slot_time']}")

if __name__ == "__main__":
    test_mr_window_gate()
    test_full_mr_booking_flow()
    test_full_patient_booking_flow()
    test_google_sheets_sync()
    print("\n ALL BACKEND TESTS (MR GATE, MR FLOW, PATIENT FLOW, SHEETS SYNC) PASSED SUCCESSFULLY!")
