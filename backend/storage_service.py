"""Emergent Object Storage service for image uploads (portable across deployments).

Uploaded files are stored in Emergent object storage and referenced in MongoDB.
The storefront serves them publicly via GET /api/files/{path} (same-origin, portable).
"""
import os
import logging
import requests

logger = logging.getLogger("storage")

STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY", "")
APP_NAME = "saporidelbelice"

_storage_key = None


def init_storage():
    """Initialize (once) and return a session-scoped storage key."""
    global _storage_key
    if _storage_key:
        return _storage_key
    resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_KEY}, timeout=30)
    resp.raise_for_status()
    _storage_key = resp.json()["storage_key"]
    logger.info("object storage initialized")
    return _storage_key


def _reset_key():
    global _storage_key
    _storage_key = None


def put_object(path: str, data: bytes, content_type: str) -> dict:
    """Upload bytes to storage. Retries once on auth expiry. Returns storage metadata."""
    key = init_storage()
    url = f"{STORAGE_URL}/objects/{path}"
    resp = requests.put(url, headers={"X-Storage-Key": key, "Content-Type": content_type},
                        data=data, timeout=120)
    if resp.status_code == 403:
        _reset_key()
        key = init_storage()
        resp = requests.put(url, headers={"X-Storage-Key": key, "Content-Type": content_type},
                            data=data, timeout=120)
    resp.raise_for_status()
    try:
        return resp.json()
    except Exception:
        return {"path": path}


def get_object(path: str):
    """Download bytes from storage. Returns (content_bytes, content_type)."""
    key = init_storage()
    url = f"{STORAGE_URL}/objects/{path}"
    resp = requests.get(url, headers={"X-Storage-Key": key}, timeout=60)
    if resp.status_code == 403:
        _reset_key()
        key = init_storage()
        resp = requests.get(url, headers={"X-Storage-Key": key}, timeout=60)
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")
