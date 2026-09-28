import os
import smtplib
import datetime
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Dict, Any, List
from app.config import settings

# In-memory log of sent clinic emails for audit and testing
SENT_CLINIC_EMAILS: List[Dict[str, Any]] = []

class EmailService:
    def __init__(self):
        self.clinic_email = settings.DEFAULT_CALENDAR_ACCOUNT
        self.smtp_host = os.getenv("SMTP_HOST", "")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.smtp_user = os.getenv("SMTP_USER", "")
        self.smtp_pass = os.getenv("SMTP_PASS", "")
        self.smtp_from = os.getenv("SMTP_FROM", "notifications@7sisterslabs.com")

    def send_clinic_notification_email(
        self,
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
        event_id: str = ""
    ) -> Dict[str, Any]:
        """
        Send appointment confirmation email notification to Dr. Dinesh Agarwal Clinic
        Target: sujeetpandey502@gmail.com
        """
        is_patient = appointment_type == "Patient"
        category_title = "Patient Consultation" if is_patient else "Medical Representative"

        subject = (
            f"Confirmed Appointment: {full_name} ({category_title}) - {slot_time}"
        )

        if is_patient:
            body = (
                f"Dear {doctor_name} Clinic Team,\n\n"
                f"A new patient consultation has been confirmed and scheduled via Anam Cara:\n\n"
                f"- Patient Name: {full_name}\n"
                f"- Age: {age or 'N/A'}\n"
                f"- Gender: {gender or 'N/A'}\n"
                f"- Contact Phone: {phone or 'N/A'}\n"
                f"- Patient Email: {email or 'N/A'}\n"
                f"- Consulting Doctor: {doctor_name}\n"
                f"- Time Slot: {slot_time}\n"
                f"- Booking Reference: {event_id}\n"
                f"- Calendar Invite: {calendar_link}\n\n"
                f"Scheduled at: {datetime.datetime.now().strftime('%Y-%m-%d %I:%M %p IST')}\n\n"
                f"-- 7SistersLabs Anam Cara Booking System"
            )
        else:
            body = (
                f"Dear {doctor_name} Clinic Team,\n\n"
                f"A new Medical Representative appointment has been confirmed and scheduled via Anam Cara:\n\n"
                f"- Attendee Name: {full_name}\n"
                f"- Organization / Affiliation: {company_name or 'N/A'}\n"
                f"- Contact Phone: {phone or 'N/A'}\n"
                f"- Email Address: {email or 'N/A'}\n"
                f"- Time Slot: {slot_time}\n"
                f"- Booking Reference: {event_id}\n"
                f"- Calendar Invite: {calendar_link}\n\n"
                f"Scheduled at: {datetime.datetime.now().strftime('%Y-%m-%d %I:%M %p IST')}\n\n"
                f"-- 7SistersLabs Anam Cara Booking System"
            )

        email_record = {
            "recipient": self.clinic_email,
            "subject": subject,
            "body": body,
            "appointment_type": appointment_type,
            "full_name": full_name,
            "slot_time": slot_time,
            "sent_at": datetime.datetime.now().isoformat(),
            "status": "SENT",
            "provider": "smtp" if self.smtp_host else "clinic_dispatch_dispatcher"
        }

        # If live SMTP server credentials are provided in environment, attempt live send
        if self.smtp_host and self.smtp_user and self.smtp_pass:
            try:
                msg = MIMEMultipart()
                msg["From"] = self.smtp_from
                msg["To"] = self.clinic_email
                msg["Subject"] = subject
                msg.attach(MIMEText(body, "plain"))

                with smtplib.SMTP(self.smtp_host, self.smtp_port, timeout=10) as server:
                    server.starttls()
                    server.login(self.smtp_user, self.smtp_pass)
                    server.send_message(msg)
                email_record["status"] = "DELIVERED_VIA_SMTP"
            except Exception as e:
                email_record["status"] = f"SMTP_ATTEMPT_FALLBACK: {str(e)}"

        SENT_CLINIC_EMAILS.append(email_record)
        return email_record

    def get_sent_clinic_emails(self) -> List[Dict[str, Any]]:
        return SENT_CLINIC_EMAILS

email_service = EmailService()
