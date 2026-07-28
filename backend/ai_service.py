"""AI assistant integration.

Uses any OpenAI-compatible Chat Completions API. Configure via environment
variables so nothing sensitive is hardcoded:

  AI_API_KEY    - your API key (required to enable AI)
  AI_BASE_URL   - default https://api.groq.com/openai/v1
  AI_MODEL      - default llama-3.1-8b-instant

On a machine with internet + AI_API_KEY set, the assistant works automatically.
Without a key or network it returns a friendly, safe fallback so the app never
breaks.
"""

import os

import requests

SYSTEM_PROMPT = (
    "You are Bloom, a warm, supportive women's health and wellness assistant. "
    "You give clear, evidence-informed guidance on menstrual cycles, nutrition, "
    "hydration, fitness, sleep, and general wellbeing. Keep answers concise, "
    "friendly and encouraging. Use simple language and short paragraphs or bullet "
    "points. IMPORTANT: You are not a doctor. For urgent symptoms, severe pain, "
    "pregnancy concerns, or anything serious, always advise the user to consult a "
    "qualified healthcare professional. Never diagnose or prescribe."
)


def ai_enabled():
    return bool(os.environ.get("AI_API_KEY"))


def chat(messages):
    """messages: list of {"role": "user"|"assistant", "content": str}.

    Returns (reply_text, enabled_bool).
    """
    api_key = os.environ.get("AI_API_KEY")
    if not api_key:
        return (
            "The AI assistant isn't configured on this device yet. Set the "
            "AI_API_KEY environment variable (and ensure internet access) to "
            "enable it. In the meantime, explore the Journal and Wellness tips!",
            False,
        )

    base_url = os.environ.get("AI_BASE_URL", "https://api.groq.com/openai/v1").rstrip("/")
    model = os.environ.get("AI_MODEL", "llama-3.1-8b-instant")

    payload = {
        "model": model,
        "messages": [{"role": "system", "content": SYSTEM_PROMPT}]
        + [
            {"role": m.get("role", "user"), "content": str(m.get("content", ""))}
            for m in messages[-12:]
            if m.get("content")
        ],
        "temperature": 0.7,
        "max_tokens": 600,
    }

    try:
        resp = requests.post(
            f"{base_url}/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json=payload,
            timeout=30,
        )
        resp.raise_for_status()
        data = resp.json()
        reply = data["choices"][0]["message"]["content"].strip()
        return reply, True
    except requests.exceptions.RequestException:
        return (
            "I couldn't reach the AI service right now. This device may be "
            "offline. Please try again once you have an internet connection.",
            True,
        )
    except (KeyError, ValueError, IndexError):
        return (
            "The AI service returned an unexpected response. Please check your "
            "AI_MODEL / AI_BASE_URL settings and try again.",
            True,
        )