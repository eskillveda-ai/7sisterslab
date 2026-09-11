#!/usr/bin/env python
import sys
import os
import datetime

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.models import MrBookingSessionState
from app.services.booking_agent import process_agent_step
from app.services.email_service import email_service
from app.config import settings

def test_full_mr_booking_flow():
    print("--- Testing MR Booking Flow ---")
    session = MrBookingSessionState(
        session_id=f"sess-test-mr-{int(datetime.datetime.now().timestamp())}",
        sender_id="fb-test-mr-1",
        channel="messenger",
        created_at=datetime.datetime.utcnow().isoformat(),
        updated_at=datetime.datetime.utcnow().isoformat()
    )

    steps = [
        ("BOOK", "TRIGGERED"),
        ("1", "COLLECT_LANGUAGE"), # MR Category
        ("1", "COLLECT_NAME"),     # English
        ("Dr. Rajesh Mehta", "COLLECT_COMPANY"),
        ("Sun Pharma Ltd", "SELECT_SLOT"),
        ("1", "REVIEW_CONFIRMATION"), # 10:00 AM IST
        ("CONFIRM", "CONFIRMED")
    ]

    for user_input, expected_prev_step in steps:
        session, msg, tool_log = process_agent_step(session, user_input, bypass_ist_window=True)
        print(f"User: {user_input} -> Agent Step: {session.step}")

    assert session.step == "CONFIRMED", f"Expected CONFIRMED, got {session.step}"
    assert session.calendar_invite_link and "calendar.google.com" in session.calendar_invite_link
    assert "Your appointment is confirmed!" in msg
    assert "[Add to Google Calendar]" in msg
    assert "sent to the clinic" in msg
    print("MR Booking Flow Passed! Message:\n", msg.encode("ascii", "replace").decode("ascii"))

def test_full_patient_booking_flow():
    print("\n--- Testing Patient Booking Flow ---")
    session = MrBookingSessionState(
        session_id=f"sess-test-pat-{int(datetime.datetime.now().timestamp())}",
        sender_id="fb-test-pat-1",
        channel="messenger",
        created_at=datetime.datetime.utcnow().isoformat(),
        updated_at=datetime.datetime.utcnow().isoformat()
    )

    steps = [
        ("BOOK", "TRIGGERED"),
        ("2", "COLLECT_LANGUAGE"),  # Patient Consultation
        ("1", "COLLECT_NAME"),      # English
        ("Ananya Sharma", "COLLECT_AGE"),
        ("29", "COLLECT_GENDER"),
        ("2", "COLLECT_PHONE"),     # Female
        ("9876543210", "COLLECT_EMAIL"),
        ("ananya@gmail.com", "SELECT_SLOT"),
        ("1", "REVIEW_CONFIRMATION"), # 1:00 PM IST
        ("CONFIRM", "CONFIRMED")
    ]

    for user_input, expected_prev_step in steps:
        session, msg, tool_log = process_agent_step(session, user_input, bypass_ist_window=True)
        print(f"User: {user_input} -> Agent Step: {session.step}")

    assert session.step == "CONFIRMED", f"Expected CONFIRMED, got {session.step}"
    assert session.calendar_invite_link and "calendar.google.com" in session.calendar_invite_link
    assert "Your appointment is confirmed!" in msg
    assert "[Add to Google Calendar]" in msg
    assert "sent to the clinic" in msg

    # Verify emails sent to clinic
    emails = email_service.get_sent_clinic_emails()
    assert len(emails) >= 2, f"Expected at least 2 emails sent to clinic, got {len(emails)}"
    print(f"Patient Booking Flow Passed! Total clinic emails logged: {len(emails)}")
    print("Latest clinic email subject:", emails[-1]["subject"])
    print("Latest clinic email recipient:", emails[-1]["recipient"])

if __name__ == "__main__":
    test_full_mr_booking_flow()
    test_full_patient_booking_flow()
    print("\n ALL BACKEND TESTS PASSED SUCCESSFULLY!")
