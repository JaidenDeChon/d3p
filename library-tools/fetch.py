"""Shared download helpers: polite rate limit, retries, resume and checksums."""
from __future__ import annotations

import hashlib
import time
import urllib.error
import urllib.request
from collections.abc import Callable
from http import HTTPStatus
from pathlib import Path

USER_AGENT = "offline-library-builder/1.0"
TIMEOUT_SECONDS = 60
MAX_TRIES = 5
FIRST_WAIT_SECONDS = 2.0
WAIT_GROWTH = 2
CHUNK_BYTES = 1024 * 1024
PART_SUFFIX = ".part"
RETRY_STATUSES = {
    HTTPStatus.TOO_MANY_REQUESTS,
    HTTPStatus.INTERNAL_SERVER_ERROR,
    HTTPStatus.BAD_GATEWAY,
    HTTPStatus.SERVICE_UNAVAILABLE,
    HTTPStatus.GATEWAY_TIMEOUT,
}


class ChecksumError(RuntimeError):
    """The finished file does not match the checksum its publisher gives."""


class RateLimiter:
    """Leaves at least `interval` seconds between calls, over one connection."""

    def __init__(self, interval: float) -> None:
        self._interval = interval
        self._next = 0.0

    def wait(self) -> None:
        now = time.monotonic()
        if now < self._next:
            time.sleep(self._next - now)
        self._next = time.monotonic() + self._interval


def _with_retries[T](action: Callable[[], T], pause: Callable[[float], None]) -> T:
    wait = FIRST_WAIT_SECONDS
    for attempt in range(1, MAX_TRIES + 1):
        try:
            return action()
        except urllib.error.HTTPError as error:
            # A refusal is an answer, not a glitch: only busy or broken servers get another try.
            if error.code not in RETRY_STATUSES or attempt == MAX_TRIES:
                raise
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if attempt == MAX_TRIES:
                raise
        pause(wait)
        wait *= WAIT_GROWTH
    raise AssertionError("unreachable")


def get_bytes(url: str, limiter: RateLimiter, pause: Callable[[float], None] = time.sleep) -> bytes:
    def once() -> bytes:
        limiter.wait()
        request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
            return response.read()

    return _with_retries(once, pause)


def file_digest(path: Path, algorithm: str) -> str:
    with path.open("rb") as handle:
        return hashlib.file_digest(handle, algorithm).hexdigest()


def download(
    url: str,
    target: Path,
    algorithm: str,
    expected: str,
    limiter: RateLimiter,
    pause: Callable[[float], None] = time.sleep,
) -> None:
    """Download to `target`, continuing a partial file, and keep it only if the checksum matches."""
    part = target.with_name(target.name + PART_SUFFIX)
    target.parent.mkdir(parents=True, exist_ok=True)

    def once() -> None:
        limiter.wait()
        have = part.stat().st_size if part.exists() else 0
        headers = {"User-Agent": USER_AGENT}
        if have:
            headers["Range"] = f"bytes={have}-"
        try:
            response = urllib.request.urlopen(
                urllib.request.Request(url, headers=headers), timeout=TIMEOUT_SECONDS
            )
        except urllib.error.HTTPError as error:
            if have and error.code == HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE:
                return  # Everything is already here; the checksum decides below.
            raise
        with response:
            resumed = response.status == HTTPStatus.PARTIAL_CONTENT
            expected_bytes = response.headers.get("Content-Length")
            received = 0
            with part.open("ab" if resumed else "wb") as handle:
                while chunk := response.read(CHUNK_BYTES):
                    handle.write(chunk)
                    received += len(chunk)
            if expected_bytes is not None and received < int(expected_bytes):
                raise ConnectionError(f"{url} stopped after {received} of {expected_bytes} bytes")

    _with_retries(once, pause)
    actual = file_digest(part, algorithm)
    if actual != expected.lower():
        part.unlink()
        raise ChecksumError(f"{target.name}: expected {expected}, got {actual}")
    part.replace(target)
