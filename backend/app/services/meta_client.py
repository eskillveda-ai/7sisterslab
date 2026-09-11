import httpx
from typing import Dict, Any
from app.config import settings

class MetaClient:
    def __init__(self):
        self.access_token = settings.META_PAGE_ACCESS_TOKEN
        self.api_url = "https://graph.facebook.com/v18.0/me/messages"

    async def send_messenger_message(self, recipient_id: str, text: str) -> Dict[str, Any]:
        """
        Send outbound response message to Facebook Messenger requester
        """
        if not self.access_token or "verified" not in self.access_token:
            return {"status": "simulated", "recipient_id": recipient_id, "text": text}

        payload = {
            "recipient": {"id": recipient_id},
            "message": {"text": text}
        }
        params = {"access_token": self.access_token}

        async with httpx.AsyncClient() as client:
            try:
                res = await client.post(self.api_url, json=payload, params=params, timeout=5.0)
                return res.json()
            except Exception as e:
                return {"status": "error", "error": str(e)}

meta_client = MetaClient()
