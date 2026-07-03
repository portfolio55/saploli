"""Lightweight in-memory sliding-window rate limiter (per client IP).

Used to protect authentication endpoints against brute-force attacks.
Suitable for the single-worker MVP deployment. For multi-worker/production
scale, swap the in-memory store for Redis.
"""
import time
from collections import defaultdict, deque

from fastapi import Request, HTTPException

_hits = defaultdict(deque)


def _client_ip(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for", "")
    if fwd:
        return fwd.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def rate_limiter(max_requests: int = 15, window_seconds: int = 60, scope: str = "default"):
    """Return a FastAPI dependency enforcing max_requests per window per IP."""

    async def _dependency(request: Request):
        ip = _client_ip(request)
        key = f"{scope}:{ip}"
        now = time.time()
        dq = _hits[key]
        while dq and now - dq[0] > window_seconds:
            dq.popleft()
        if len(dq) >= max_requests:
            retry = int(window_seconds - (now - dq[0])) + 1
            raise HTTPException(
                status_code=429,
                detail="Too many attempts. Please try again in a moment.",
                headers={"Retry-After": str(max(1, retry))},
            )
        dq.append(now)

    return _dependency


# Pre-built dependencies for auth endpoints
login_rate_limit = rate_limiter(max_requests=30, window_seconds=60, scope="login")
admin_login_rate_limit = rate_limiter(max_requests=20, window_seconds=60, scope="admin_login")
