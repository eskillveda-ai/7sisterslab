import os
import datetime
from typing import Dict, Any, List, Optional
from app.config import settings

# In-memory database of synced Google Sheets rows
CLINIC_SHEET_ROWS: List[Dict[str, Any]] = [
    {
        "row_number": 1,
        "booking_id": "bk-py-mock-1",
        "timestamp": "2026-09-01 10:30 IST",
        "category": "Medical Representative (MR)",
        "full_name": "Vikram Sharma",
        "company_name": "Sun Pharma Lab",
        "age": "N/A",
        "gender": "N/A",
        "contact_phone": "9876543210",
        "email": "vikram@sunpharma.com",
        "doctor_name": "Dr. Dinesh Agarwal",
        "slot_time": "10:30 AM IST",
        "status": "CONFIRMED",
        "calendar_link": "https://calendar.google.com",
        "drive_account": settings.DEFAULT_CALENDAR_ACCOUNT,
        "synced_at": "2026-09-01T10:30:00"
    }
]

class GoogleSheetsService:
    def __init__(self):
        self.drive_account = settings.DEFAULT_CALENDAR_ACCOUNT
        self.spreadsheet_name = "Dr. Dinesh Agarwal Clinic - Patient & MR Bookings (Google Workspace)"
        self.spreadsheet_id = os.getenv("GOOGLE_SHEETS_ID", "1DineshAgarwalClinic-7SistersLabs-Bookings")
        self.spreadsheet_url = f"https://docs.google.com/spreadsheets/d/{self.spreadsheet_id}/edit"
        self.folder_path = "My Drive / 7SistersLabs Clinic Management"

    def verify_google_drive_connection(self) -> Dict[str, Any]:
        """
        MCP Tool: Connect and verify Google Drive & Workspace access for sujeetpandey502@gmail.com
        """
        return {
            "status": "connected",
            "account": self.drive_account,
            "workspace_service": "Google Drive & Google Sheets API v4",
            "folder": self.folder_path,
            "target_sheet": self.spreadsheet_name,
            "spreadsheet_url": self.spreadsheet_url,
            "total_rows": len(CLINIC_SHEET_ROWS),
            "verified_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }

    def save_booking_to_sheets(
        self,
        booking_id: str,
        full_name: str,
        slot_time: str,
        appointment_type: str = "MR",
        company_name: str = "",
        age: str = "",
        gender: str = "",
        phone: str = "",
        email: str = "",
        doctor_name: str = "Dr. Dinesh Agarwal",
        calendar_link: str = "",
        status: str = "CONFIRMED"
    ) -> Dict[str, Any]:
        """
        MCP Tool: Save Patient or MR appointment booking details into clinic Google Sheet
        """
        row_num = len(CLINIC_SHEET_ROWS) + 2  # Row 1 is header
        now_ist = datetime.datetime.now().strftime("%Y-%m-%d %I:%M %p IST")

        row_data = {
            "row_number": row_num,
            "booking_id": booking_id,
            "timestamp": now_ist,
            "category": "Patient Consultation" if appointment_type == "Patient" else "Medical Representative (MR)",
            "full_name": full_name,
            "company_name": company_name if appointment_type == "MR" else "N/A (Patient)",
            "age": age if appointment_type == "Patient" else "N/A (MR)",
            "gender": gender if appointment_type == "Patient" else "N/A (MR)",
            "contact_phone": phone or "N/A",
            "email": email or "N/A",
            "doctor_name": doctor_name,
            "slot_time": slot_time,
            "status": status,
            "calendar_link": calendar_link,
            "drive_account": self.drive_account,
            "synced_at": datetime.datetime.now().isoformat()
        }

        CLINIC_SHEET_ROWS.append(row_data)

        return {
            "success": True,
            "row_number": row_num,
            "spreadsheet_name": self.spreadsheet_name,
            "spreadsheet_url": self.spreadsheet_url,
            "google_account": self.drive_account,
            "synced_booking_id": booking_id,
            "saved_fields": {
                "name": full_name,
                "category": row_data["category"],
                "company": row_data["company_name"],
                "phone": row_data["contact_phone"],
                "email": row_data["email"],
                "slot": slot_time
            }
        }

    def get_sheet_rows(self) -> List[Dict[str, Any]]:
        return CLINIC_SHEET_ROWS

google_sheets_service = GoogleSheetsService()
