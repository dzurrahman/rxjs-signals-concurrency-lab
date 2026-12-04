#!/usr/bin/env python3
"""Server transaksi tiruan untuk eksperimen jaringan.

Endpoint:
  GET  /health
  GET  /stats
  POST /reset
  POST /config          {"latencyMs": 250, "jitterMs": 0, "failureRate": 0}
  POST /api/transaction {"id": 1, "kind": "submit", "label": "bayar", "value": 50000}

Server menunda setiap permintaan selama latencyMs +/- jitterMs, lalu
mengembalikan status ok/failed sesuai failureRate.
"""
from __future__ import annotations

import json
import os
import random
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = os.environ.get("HOST", "0.0.0.0")
PORT = int(os.environ.get("PORT", "8080"))

_lock = threading.Lock()
_state = {
    "requests": 0,
    "completed": 0,
    "failed": 0,
    "active": 0,
    "maxActive": 0,
    "latencyMs": float(os.environ.get("LATENCY_MS", "250")),
    "jitterMs": float(os.environ.get("JITTER_MS", "0")),
    "failureRate": float(os.environ.get("FAILURE_RATE", "0")),
}


def snapshot() -> dict:
    with _lock:
        return dict(_state)


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "TxLab/1.0"

    def log_message(self, fmt, *args):  # senyap saat eksperimen
        pass

    # ---------------------------------------------------------------- util
    def _cors(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def _json(self, code: int, payload: dict) -> None:
        body = json.dumps(payload, separators=(",", ":")).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self._cors()
        self.end_headers()
        self.wfile.write(body)

    def _body(self) -> dict:
        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        try:
            return json.loads(raw.decode() or "{}")
        except json.JSONDecodeError:
            return {}

    # ------------------------------------------------------------- routing
    def do_OPTIONS(self) -> None:  # noqa: N802
        self.send_response(204)
        self._cors()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        if self.path.startswith("/health"):
            self._json(200, {"status": "ok", "time": time.time()})
        elif self.path.startswith("/stats"):
            self._json(200, snapshot())
        else:
            self._json(404, {"error": "not found"})

    def do_POST(self) -> None:  # noqa: N802
        if self.path.startswith("/reset"):
            with _lock:
                for key in ("requests", "completed", "failed", "active", "maxActive"):
                    _state[key] = 0
            self._json(200, snapshot())
            return

        if self.path.startswith("/config"):
            body = self._body()
            with _lock:
                if "latencyMs" in body:
                    _state["latencyMs"] = max(0.0, float(body["latencyMs"]))
                if "jitterMs" in body:
                    _state["jitterMs"] = max(0.0, float(body["jitterMs"]))
                if "failureRate" in body:
                    rate = float(body["failureRate"])
                    _state["failureRate"] = min(1.0, max(0.0, rate))
            self._json(200, snapshot())
            return

        if self.path.startswith("/api/transaction"):
            self._transaction()
            return

        self._json(404, {"error": "not found"})

    # --------------------------------------------------------- transaksi
    def _transaction(self) -> None:
        body = self._body()
        with _lock:
            _state["requests"] += 1
            _state["active"] += 1
            _state["maxActive"] = max(_state["maxActive"], _state["active"])
            latency = _state["latencyMs"]
            jitter = _state["jitterMs"]
            rate = _state["failureRate"]

        received = time.time()
        delay_ms = max(0.0, latency + random.uniform(-jitter, jitter))
        time.sleep(delay_ms / 1000.0)
        failed = random.random() < rate

        with _lock:
            _state["active"] -= 1
            if failed:
                _state["failed"] += 1
            else:
                _state["completed"] += 1

        finished = time.time()
        self._json(200, {
            "id": body.get("id"),
            "kind": body.get("kind"),
            "label": body.get("label"),
            "status": "failed" if failed else "ok",
            "value": body.get("value"),
            "serverMs": round((finished - received) * 1000.0, 3),
            "receivedAt": round(received * 1000.0, 3),
            "finishedAt": round(finished * 1000.0, 3),
        })


def main() -> None:
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    server.daemon_threads = True
    print(f"txlab server di {HOST}:{PORT} | {snapshot()}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
