

import os
import json
import secrets
import urllib.request
import urllib.parse
from datetime import datetime, timezone
from http.server import HTTPServer, BaseHTTPRequestHandler

ADMIN_TOKEN = os.environ.get("ADMIN_TOKEN", "admin328")
AI_API_KEY = os.environ.get("AI_API_KEY", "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")
AI_API_URL = os.environ.get("AI_API_URL", "https://api.openai.com/v1")
AI_MODEL = os.environ.get("AI_MODEL", "gpt-4o")
PEXELS_API_KEY = os.environ.get("PEXELS_API_KEY", "")

UPDATE = {
    "date": "2026-12-20T00:00",
    "name": "KARTIK.AI New Features",
    "description": "New AI features",
}

def released():
    try:
        date = datetime.fromisoformat(UPDATE["date"])
        if date.tzinfo is None:
            date = date.replace(tzinfo=timezone.utc)
        return datetime.now(timezone.utc) >= date.astimezone(timezone.utc)
    except ValueError:
        return False

class Handler(BaseHTTPRequestHandler):

    def send_json(self, data, status=200):
        raw = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header(
            "Access-Control-Allow-Headers",
            "Content-Type, Authorization"
        )
        self.send_header(
            "Access-Control-Allow-Methods",
            "GET, POST, OPTIONS"
        )
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_OPTIONS(self):
        self.send_json({"ok": True})

    def read_body(self):
        length = int(self.headers.get("Content-Length", 0))
        if length > 20000:
            raise ValueError("Request too large")
        return json.loads(self.rfile.read(length) or b"{}")

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)

        if parsed.path == "/api/update":
            self.send_json({
                **UPDATE,
                "released": released()
            })
            return

        if parsed.path == "/api/images":
            self.search_images(parsed.query)
            return

        self.send_json({"error": "Not found"}, 404)

    def do_POST(self):
        try:
            data = self.read_body()
            path = urllib.parse.urlparse(self.path).path

            if path == "/api/admin/update":
                self.admin_update(data)
            elif path == "/api/chat":
                self.chat(data)
            elif path == "/api/video":
                self.video(data)
            else:
                self.send_json({"error": "Not found"}, 404)

        except Exception as error:
            self.send_json({"error": str(error)}, 400)

    def admin_update(self, data):
        if not ADMIN_TOKEN:
            self.send_json(
                {"error": "Server admin token is not configured"},
                503
            )
            return

        auth = self.headers.get("Authorization", "")
        supplied = auth.removeprefix("Bearer ").strip()

        if not secrets.compare_digest(supplied, ADMIN_TOKEN):
            self.send_json({"error": "Admin access denied"}, 403)
            return

        date = str(data.get("date", ""))
        name = str(data.get("name", "")).strip()
        description = str(data.get("description", "")).strip()

        if len(name) > 100 or len(description) > 1000:
            self.send_json({"error": "Text is too long"}, 400)
            return

        try:
            datetime.fromisoformat(date)
        except ValueError:
            self.send_json({"error": "Invalid date"}, 400)
            return

        if not name:
            self.send_json({"error": "Update name required"}, 400)
            return

        UPDATE.update({
            "date": date,
            "name": name,
            "description": description
        })

        self.send_json({
            "message": "Update schedule saved on server"
        })

    def chat(self, data):
        if not AI_API_KEY or not AI_API_URL or not AI_MODEL:
            self.send_json({
                "error": "Configure AI_API_KEY, AI_API_URL and AI_MODEL"
            }, 503)
            return

        message = str(data.get("message", "")).strip()

        if not message or len(message) > 5000:
            self.send_json({"error": "Invalid message"}, 400)
            return

        payload = {
            "model": AI_MODEL,
            "messages": [
                {"role": "user", "content": message}
            ]
        }

        request = urllib.request.Request(
            AI_API_URL.rstrip("/") + "/chat/completions",
            data=json.dumps(payload).encode(),
            headers={
                "Authorization": "Bearer " + AI_API_KEY,
                "Content-Type": "application/json"
            },
            method="POST"
        )

        with urllib.request.urlopen(request, timeout=60) as response:
            result = json.loads(response.read())

        reply = result["choices"][0]["message"]["content"]
        self.send_json({"reply": reply})

    def search_images(self, query_string):
        if not PEXELS_API_KEY:
            self.send_json({
                "error": "Configure PEXELS_API_KEY"
            }, 503)
            return

        params = urllib.parse.parse_qs(query_string)
        query = params.get("q", [""])[0].strip()

        if not query or len(query) > 150:
            self.send_json({"error": "Invalid search"}, 400)
            return

        url = (
            "https://api.pexels.com/v1/search?"
            + urllib.parse.urlencode({
                "query": query,
                "per_page": 12
            })
        )

        request = urllib.request.Request(
            url,
            headers={"Authorization": PEXELS_API_KEY}
        )

        with urllib.request.urlopen(request, timeout=30) as response:
            result = json.loads(response.read())

        images = [
            {
                "url": photo["src"]["medium"],
                "alt": photo.get("alt", query)
            }
            for photo in result.get("photos", [])
        ]

        self.send_json({"images": images})

    def video(self, data):
        self.send_json({
            "error": "Video provider is not configured yet.",
            "message": "Connect a supported video-generation API to enable this feature."
        }, 501)

    def log_message(self, format, *args):
        print(format % args)


if __name__ == "__main__":
    if not ADMIN_TOKEN:
        print("WARNING: Set ADMIN_TOKEN before using admin features.")

    server = HTTPServer(("0.0.0.0", 8000), Handler)
    print("KARTIK.AI backend running on port 8000")
    server.serve_forever()
