"""On-demand LLM translation of Italian product descriptions with MongoDB caching.
Product NAMES stay Italian; only descriptions are translated.
Uses the Emergent universal LLM key.
"""
import os
import hashlib
import logging
from database import translations

logger = logging.getLogger("translation")

EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY", "")

LANG_NAMES = {"en": "English", "fr": "French", "de": "German", "es": "Spanish", "it": "Italian"}


def _cache_key(text: str, lang: str) -> str:
    return hashlib.sha256(f"{lang}:{text}".encode("utf-8")).hexdigest()


async def translate_description(text: str, target_lang: str) -> str:
    """Translate an Italian description to the target language (cached). Returns IT unchanged."""
    if not text:
        return ""
    if target_lang == "it" or target_lang not in LANG_NAMES:
        return text

    key = _cache_key(text, target_lang)
    cached = await translations.find_one({"_id": key})
    if cached:
        return cached["translation"]

    if not EMERGENT_LLM_KEY:
        return text  # graceful fallback

    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        lang = LANG_NAMES[target_lang]
        system = (
            "You are a professional culinary e-commerce translator for a premium Sicilian "
            f"gourmet food shop. Translate the following product description from Italian to {lang}. "
            "Keep Italian product names, brand names, place names (e.g. Sicilia, Modica, Bel\u00ece) "
            "and protected denominations (DOP, IGP, DOC, DOCG) untranslated. Keep the tone natural, "
            "elegant and appetizing. Do not add notes or preface. Return ONLY the translated text."
        )
        chat = LlmChat(api_key=EMERGENT_LLM_KEY, session_id=f"t-{key[:12]}",
                       system_message=system).with_model("openai", "gpt-4o-mini")
        resp = await chat.send_message(UserMessage(text=text[:4000]))
        translation = (resp or "").strip()
        if not translation:
            return text
        # cache (non-fatal: concurrent requests may race on the same key)
        try:
            await translations.update_one({"_id": key},
                                          {"$set": {"lang": target_lang, "translation": translation}},
                                          upsert=True)
        except Exception:
            pass
        return translation
    except Exception as e:  # pragma: no cover
        logger.warning(f"translation failed ({target_lang}): {e}")
        return text
