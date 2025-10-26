from ..config import settings
import httpx

async def call_ai_api(payload):
    headers = {"Authorization": f"Bearer {settings.AI_API_KEY}"}
    async with httpx.AsyncClient() as client:
        r = await client.post(f"{settings.AI_SERVICE_URL}/completions", json=payload, headers=headers)
        r.raise_for_status()
        return r.json()
    