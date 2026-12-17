import argparse
import json
from pathlib import Path
from threading import Event
from urllib.parse import urlsplit

from jadeui import IPCManager, JadeUIApp, LocalServer, Window

ROOT = Path(__file__).resolve().parents[1]
DEV_ORIGIN = "http://127.0.0.1:5173"
APP_NAME = "{{PROJECT}}"


def echo(_window_id: int, raw: str) -> str:
    try:
        payload = json.loads(raw)
    except (ValueError, TypeError):
        payload = None
    value = payload.get("message") if isinstance(payload, dict) else None
    text = value.strip() if isinstance(value, str) else ""
    if not text:
        return json.dumps({"ok": False, "error": "Enter a message before sending."})
    if len(text) > 400:
        return json.dumps(
            {"ok": False, "error": "Messages must be 400 characters or fewer."}
        )
    return json.dumps({"message": text})


def main() -> None:
    parser = argparse.ArgumentParser(description="Start the JadeView desktop app.")
    parser.add_argument("--dev", action="store_true", help="use the local Vite server")
    dev = parser.parse_args().dev
    dist = ROOT / "web" / "dist"
    if not dev and not (dist / "index.html").is_file():
        raise SystemExit("Build the frontend with npm run build first.")
    profile = ROOT / ".jadeview" / "python"
    profile.mkdir(parents=True, exist_ok=True)

    ready = Event()
    app = JadeUIApp()
    app.on_ready(ready.set)
    app.initialize(
        enable_dev_tools=dev,
        data_directory=str(profile),
        app_name=APP_NAME,
        app_signature="starter." + APP_NAME,
    )
    if not ready.wait(timeout=20):
        raise SystemExit("Timed out waiting for JadeView to initialize.")
    ipc = IPCManager()
    ipc.register_handler("echo", echo)
    server = None
    if dev:
        entry, origins = DEV_ORIGIN + "/", DEV_ORIGIN
    else:
        server = LocalServer()
        server.start(root_path=str(dist))
        entry = server.get_url("index.html")
        base = urlsplit(entry)
        name = base.hostname
        if base.scheme != "jade" or not name:
            raise SystemExit(
                "Expected a JadeView protocol address, not a file fallback."
            )
        origins = f"jade://{name},https://jade.{name}"

    window = Window(
        title=APP_NAME,
        width=980,
        height=660,
        min_width=285,
        min_height=360,
        url=entry,
        cors_whitelist=origins,
    )
    window.show()
    app.run()


if __name__ == "__main__":
    main()
