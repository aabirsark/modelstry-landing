"""Local-only HTTP backend server (binds strictly to 127.0.0.1).

Exposes:
  GET /health
  GET /export-waitlist?days=3[&mock=1]
"""

from __future__ import annotations

from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from urllib.parse import parse_qs, urlparse

from export_waitlist import generate_waitlist_spreadsheet_bytes

HOST = "127.0.0.1"
PORT = int(os.environ.get("PORT", "8001"))


class LocalBackendHandler(BaseHTTPRequestHandler):
    def _send_json(self, status_code: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        parsed = urlparse(self.path)

        if parsed.path == "/health":
            self._send_json(200, {"status": "ok", "host": HOST, "port": PORT})
            return

        if parsed.path == "/export-waitlist":
            params = parse_qs(parsed.query)
            try:
                days = int(params.get("days", ["3"])[0])
                if days < 1 or days > 365:
                    raise ValueError("days must be between 1 and 365")
            except ValueError as exc:
                self._send_json(400, {"error": str(exc)})
                return

            use_mock = params.get("mock", ["0"])[0].lower() in {"1", "true", "yes"}

            try:
                xlsx_bytes = generate_waitlist_spreadsheet_bytes(days=days, mock=use_mock)
            except FileNotFoundError as exc:
                self._send_json(500, {"error": str(exc)})
                return
            except Exception as exc:
                self._send_json(500, {"error": f"Failed to export waitlist: {exc}"})
                return

            stamp = datetime.now(timezone.utc).strftime("%Y%m%d")
            filename = f"modelstry-waitlist-last-{days}-days-{stamp}.xlsx"

            self.send_response(200)
            self.send_header(
                "Content-Type",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            )
            self.send_header("Content-Disposition", f'attachment; filename="{filename}"')
            self.send_header("Content-Length", str(len(xlsx_bytes)))
            self.end_headers()
            self.wfile.write(xlsx_bytes)
            return

        self._send_json(404, {"error": "Not found. Try GET /export-waitlist?days=3 or GET /health"})


def run_server() -> None:
    server = ThreadingHTTPServer((HOST, PORT), LocalBackendHandler)
    print(f"Local waitlist backend listening on http://{HOST}:{PORT} (localhost only)")
    print(f"Download spreadsheet: http://{HOST}:{PORT}/export-waitlist?days=3")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down local backend...")
    finally:
        server.server_close()


if __name__ == "__main__":
    run_server()

