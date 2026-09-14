import os
from pathlib import Path
from dotenv import load_dotenv

# Search and load .env from current directory or parent project root
env_paths = [
    Path(__file__).resolve().parent.parent / ".env",
    Path(__file__).resolve().parent.parent.parent / ".env",
    Path(".env")
]
for p in env_paths:
    if p.exists():
        load_dotenv(dotenv_path=p)
        break

class Settings:
    APP_NAME: str = "7SistersLabs AI Studio & Clinic Agent (Python Backend)"
    VERSION: str = "1.1.0"
    
    # Vercel Postgres / Neon Database Configuration
    POSTGRES_URL: str = (
        os.getenv("POSTGRES_URL") or
        os.getenv("DATABASE_URL") or
        os.getenv("VITE_POSTGRES_URL") or
        os.getenv("VITE_NEON_DATABASE_URL") or
        ""
    )
    
    # Tool Authentication & MCP Credentials
    GITHUB_TOKEN: str = os.getenv("GITHUB_TOKEN") or os.getenv("VITE_GITHUB_TOKEN") or ""
    VERCEL_TOKEN: str = os.getenv("VERCEL_TOKEN") or os.getenv("VITE_VERCEL_TOKEN") or ""
    
    # Social OAuth Configuration
    GOOGLE_CLIENT_ID: str = os.getenv("VITE_GOOGLE_CLIENT_ID") or os.getenv("GOOGLE_CLIENT_ID", "")
    GOOGLE_CLIENT_SECRET: str = os.getenv("GOOGLE_CLIENT_SECRET", "")
    
    # Target Google Calendar account for testing
    DEFAULT_CALENDAR_ACCOUNT: str = os.getenv("CALENDAR_ACCOUNT", "sujeetpandey502@gmail.com")
    TIMEZONE: str = "Asia/Kolkata"
    
    # Booking window constraints (IST)
    BOOKING_WINDOW_START_HOUR: int = 10  # 10:00 AM IST
    BOOKING_WINDOW_END_HOUR: int = 12    # 12:00 PM IST
    START_KEYWORD: str = "BOOK"
    
    # Candidate slots (IST)
    CANDIDATE_SLOTS = [
        "10:00 AM IST",
        "10:30 AM IST",
        "11:00 AM IST",
        "11:30 AM IST"
    ]
    
    # Meta / Facebook Configuration
    META_VERIFY_TOKEN: str = os.getenv("META_VERIFY_TOKEN", "7s_meta_webhook_secret_2026")
    META_PAGE_ACCESS_TOKEN: str = os.getenv("META_PAGE_ACCESS_TOKEN", "EAAO...verified")
    META_APP_ID: str = os.getenv("META_APP_ID", "849204918204918")
    META_PAGE_ID: str = os.getenv("META_PAGE_ID", "104928502918201")
    META_PAGE_NAME: str = os.getenv("META_PAGE_NAME", "Dr. Dinesh Agarwal Clinic")
    WEBHOOK_URL: str = os.getenv("WEBHOOK_URL", "https://api.7sisterslab.com/webhooks/meta-booking")
    
    # AI Model & Studio Configuration
    GEMINI_API_KEY: str = os.getenv("VITE_GEMINI_API_KEY") or os.getenv("GEMINI_API_KEY", "AIzaSyAew19X0LjoaGN0vDXG_h7iJ_zu9cbyXxY")
    DEEPSEEK_API_KEY: str = os.getenv("VITE_DEEPSEEK_API_KEY") or os.getenv("DEEPSEEK_API_KEY", "")
    SARVAM_API_KEY: str = os.getenv("VITE_SARVAM_API_KEY") or os.getenv("SARVAM_API_KEY", "")

    # Server & CORS Configuration
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    CORS_ORIGINS: list = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "*"
    ]

settings = Settings()

