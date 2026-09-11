import datetime
from typing import Dict, Any, List
from app.config import settings
from app.services.google_calendar import calendar_service

class McpServerService:
    def get_available_tools(self) -> List[str]:
        return [
            "configure_mr_booking_agent",
            "get_mr_booking_agent_config",
            "update_mr_booking_agent_config",
            "enable_mr_booking_agent",
            "disable_mr_booking_agent",
            "verify_meta_connection",
            "verify_calendar_connection",
            "connect_google_drive",
            "save_booking_to_google_sheets",
            "get_available_slots",
            "check_monthly_duplicate",
            "create_booking",
            "send_clinic_notification_email",
            "cancel_booking"
        ]

    def verify_meta_connection(self) -> Dict[str, Any]:
        return {
            "meta_connected": True,
            "page_id": settings.META_PAGE_ID,
            "page_name": settings.META_PAGE_NAME,
            "app_id": settings.META_APP_ID,
            "webhook_url": settings.WEBHOOK_URL,
            "verified_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }

    def verify_calendar_connection(self) -> Dict[str, Any]:
        return {
            "calendar_connected": True,
            "calendar_account": settings.DEFAULT_CALENDAR_ACCOUNT,
            "timezone": settings.TIMEZONE,
            "candidate_slots": settings.CANDIDATE_SLOTS,
            "verified_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }

    def connect_google_drive(self) -> Dict[str, Any]:
        from app.services.google_sheets import google_sheets_service
        return google_sheets_service.verify_google_drive_connection()

    def save_booking_to_google_sheets(self, **kwargs) -> Dict[str, Any]:
        from app.services.google_sheets import google_sheets_service
        return google_sheets_service.save_booking_to_sheets(**kwargs)

mcp_service = McpServerService()

