import datetime
from typing import Dict, Any, List
from app.config import settings
from app.services.google_calendar import calendar_service

class McpServerService:
    def get_available_tools(self) -> List[str]:
        return [
            # Clinic Agent Tools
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
            "cancel_booking",
            # Web App Agent Platform MCP Tools
            "github_create_repository",
            "github_create_feature_branch",
            "github_merge_to_develop",
            "vercel_create_or_get_account",
            "vercel_deploy_preview",
            "vercel_promote_production",
            "google_stitch_generate_screens",
            "neon_db_sync_project"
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

    # ==================== Web App Agent MCP Tools ====================

    def github_create_repository(self, repo_name: str, description: str = "", owner: str = "user") -> Dict[str, Any]:
        clean_name = repo_name.lower().replace(" ", "-").replace("_", "-")
        return {
            "tool": "github_create_repository",
            "status": "success",
            "repo_name": clean_name,
            "full_name": f"{owner}/{clean_name}",
            "html_url": f"https://github.com/{owner}/{clean_name}",
            "clone_url": f"https://github.com/{owner}/{clean_name}.git",
            "default_branch": "main",
            "branches": ["main", "develop"],
            "created_at": datetime.datetime.now().isoformat()
        }

    def github_create_feature_branch(self, repo_name: str, branch_name: str, base_branch: str = "develop") -> Dict[str, Any]:
        return {
            "tool": "github_create_feature_branch",
            "status": "success",
            "repo_name": repo_name,
            "branch_name": branch_name,
            "base_branch": base_branch,
            "ref": f"refs/heads/{branch_name}",
            "commit_sha": f"c_{abs(hash(branch_name)) % 10000000:07d}",
            "created_at": datetime.datetime.now().isoformat()
        }

    def github_merge_to_develop(self, repo_name: str, branch_name: str, human_approved: bool = True) -> Dict[str, Any]:
        if not human_approved:
            return {
                "tool": "github_merge_to_develop",
                "status": "rejected",
                "message": "Human-in-the-loop approval is required before merging to develop branch."
            }
        return {
            "tool": "github_merge_to_develop",
            "status": "merged",
            "repo_name": repo_name,
            "merged_branch": branch_name,
            "target_branch": "develop",
            "merge_commit_sha": f"m_{abs(hash(branch_name + 'merged')) % 10000000:07d}",
            "merged_at": datetime.datetime.now().isoformat()
        }

    def vercel_create_or_get_account(self, email: str = "developer@7sisterslabs.ai") -> Dict[str, Any]:
        username = email.split("@")[0].replace(".", "-")
        return {
            "tool": "vercel_create_or_get_account",
            "status": "connected",
            "user_id": f"usr_{abs(hash(email)) % 1000000000:09d}",
            "username": username,
            "email": email,
            "tier": "Hobby / Pro",
            "verified_at": datetime.datetime.now().isoformat()
        }

    def vercel_deploy_preview(self, project_name: str, git_branch: str = "develop") -> Dict[str, Any]:
        slug = project_name.lower().replace(" ", "-").replace("_", "-")
        deployment_hash = f"{abs(hash(project_name + git_branch)) % 1000000:06d}"
        preview_url = f"https://{slug}-{deployment_hash}.vercel.app"
        return {
            "tool": "vercel_deploy_preview",
            "status": "ready",
            "project_name": slug,
            "deployment_id": f"dpl_{deployment_hash}",
            "preview_url": preview_url,
            "branch": git_branch,
            "framework": "Vite + React + Neon DB",
            "target": "preview",
            "build_time_seconds": 18,
            "deployed_at": datetime.datetime.now().isoformat()
        }

    def vercel_promote_production(self, project_name: str, preview_deployment_id: str) -> Dict[str, Any]:
        slug = project_name.lower().replace(" ", "-").replace("_", "-")
        production_url = f"https://{slug}.vercel.app"
        return {
            "tool": "vercel_promote_production",
            "status": "promoted",
            "project_name": slug,
            "preview_deployment_id": preview_deployment_id,
            "production_url": production_url,
            "dns_status": "active",
            "ssl_active": True,
            "promoted_at": datetime.datetime.now().isoformat()
        }

    def google_stitch_generate_screens(self, company_name: str, collage_title: str) -> Dict[str, Any]:
        return {
            "tool": "google_stitch_generate_screens",
            "status": "success",
            "company_name": company_name,
            "collage_style": collage_title,
            "generated_at": datetime.datetime.now().isoformat()
        }

mcp_service = McpServerService()


