import hashlib
import http.server
import threading
import urllib.error

import pytest
from fetch import ChecksumError, RateLimiter, download

DATA = bytes(range(256)) * 40
HALF = len(DATA) // 2
NO_WAIT = lambda seconds: None


@pytest.fixture
def server():
    """Serves DATA with ranges. The first request breaks off half way."""
    seen = []

    class Handler(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            seen.append(self.headers.get("Range"))
            if self.path == "/refused":
                self.send_error(403)
                return
            start = int((self.headers.get("Range") or "bytes=0-")[len("bytes="):-1])
            self.send_response(206 if start else 200)
            self.send_header("Content-Length", str(len(DATA) - start))
            self.end_headers()
            self.wfile.write(DATA[start:HALF] if len(seen) == 1 else DATA[start:])

        def log_message(self, *args):
            pass

    running = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=running.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{running.server_port}", seen
    running.shutdown()


def test_a_broken_download_continues_and_is_checked(server, tmp_path):
    address, seen = server
    target = tmp_path / "file"
    download(f"{address}/file", target, "sha256", hashlib.sha256(DATA).hexdigest(), RateLimiter(0), NO_WAIT)
    assert target.read_bytes() == DATA and seen == [None, f"bytes={HALF}-"]


def test_a_wrong_checksum_keeps_nothing(server, tmp_path):
    with pytest.raises(ChecksumError):
        download(f"{server[0]}/file", tmp_path / "file", "sha256", "0", RateLimiter(0), NO_WAIT)
    assert list(tmp_path.iterdir()) == []


def test_a_refusal_is_not_tried_again(server, tmp_path):
    with pytest.raises(urllib.error.HTTPError):
        download(f"{server[0]}/refused", tmp_path / "file", "sha256", "0", RateLimiter(0), NO_WAIT)
    assert len(server[1]) == 1
