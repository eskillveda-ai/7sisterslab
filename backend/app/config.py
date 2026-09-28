import os

class Settings:
    APP_NAME: str = "Anam Cara - Dr. Dinesh Agarwal Clinic Agent (Python Backend)"
    VERSION: str = "1.0.0"
    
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
