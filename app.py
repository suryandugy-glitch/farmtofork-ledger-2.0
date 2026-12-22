import datetime as dt
import io
import json
import os
import re
import sqlite3
import urllib.parse
import urllib.request
import uuid
from contextlib import contextmanager
from decimal import Decimal, InvalidOperation

import qrcode
from flask import Flask, jsonify, request, send_file, send_from_directory

app = Flask(__name__, static_folder="static")
app.config["MAX_CONTENT_LENGTH"] = 64 * 1024
DB_PATH = os.environ.get("LEDGER_DB", "/tmp/farmtofork-ledger.db" if os.environ.get("VERCEL") else "ledger.db")
BATCH_ID_RE = re.compile(r"^FTF-[A-F0-9]{12}$")
VALID_STAGES = {"Collected", "Transported", "Received", "Retail"}


def utc_now():
    return dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")


@contextmanager
def database():
    conn = sqlite3.connect(DB_PATH, timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA busy_timeout=15000")
    conn.execute("PRAGMA foreign_keys=ON")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db():
    with database() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS batches (
                id TEXT PRIMARY KEY,
                product TEXT NOT NULL,
                farm TEXT NOT NULL,
                location TEXT NOT NULL,
                harvest TEXT NOT NULL,
                price REAL NOT NULL CHECK(price > 0),
                created TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                batch TEXT NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
                stage TEXT NOT NULL,
                note TEXT NOT NULL DEFAULT '',
                created TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_events_batch ON events(batch, id);
            CREATE TABLE IF NOT EXISTS market_cache (
                query TEXT PRIMARY KEY,
                payload TEXT NOT NULL
            );
        """)


init_db()


def error(message, status):
    return jsonify(error=message), status


@app.errorhandler(413)
def too_large(_exc):
    return error("Request is too large.", 413)


@app.errorhandler(500)
def internal_error(_exc):
    app.logger.exception("Unhandled application error")
    return error("An unexpected server error occurred. Please try again.", 500)


@app.get("/")
def home():
    return send_from_directory("static", "index.html")


@app.get("/api/health")
def health():
    try:
        with database() as conn:
            conn.execute("SELECT 1")
        return jsonify(status="ok", time=utc_now(),
                       storage="temporary" if os.environ.get("VERCEL") else "local",
                       persistence="not_configured")
    except sqlite3.Error:
        app.logger.exception("Health check failed")
        return error("Database unavailable.", 503)


@app.get("/api/batches")
def batches():
    with database() as conn:
        rows = conn.execute("SELECT * FROM batches ORDER BY created DESC LIMIT 500").fetchall()
    return jsonify([dict(row) for row in rows])


@app.post("/api/batches")
def create_batch():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return error("Send a valid JSON object.", 400)

    fields = ("product", "farm", "location", "harvest")
    values = {}
    for field in fields:
        value = data.get(field)
        if not isinstance(value, str) or not value.strip() or len(value.strip()) > 200:
            return error(f"{field.title()} is required (maximum 200 characters).", 400)
        values[field] = value.strip()

    try:
        harvest = dt.date.fromisoformat(values["harvest"])
        raw_price = data.get("price")
        if isinstance(raw_price, bool) or raw_price is None:
            raise ValueError
        price = Decimal(str(raw_price))
        if not price.is_finite() or price <= 0 or price > Decimal("100000000"):
            raise ValueError
        if harvest > dt.date.today():
            raise ValueError
    except (ValueError, TypeError, InvalidOperation):
        return error("Enter a valid past or current harvest date and a positive price.", 400)

    batch_id = "FTF-" + uuid.uuid4().hex[:12].upper()
    created = utc_now()
    with database() as conn:
        conn.execute(
            "INSERT INTO batches(id,product,farm,location,harvest,price,created) VALUES(?,?,?,?,?,?,?)",
            (batch_id, values["product"], values["farm"], values["location"],
             values["harvest"], float(price), created),
        )
        conn.execute(
            "INSERT INTO events(batch,stage,note,created) VALUES(?,?,?,?)",
            (batch_id, "Created", "Initial record · self-reported", created),
        )
    return jsonify(id=batch_id), 201


@app.get("/api/batches/<ident>")
def batch_detail(ident):
    if not BATCH_ID_RE.fullmatch(ident):
        return error("Invalid batch ID.", 400)
    with database() as conn:
        batch = conn.execute("SELECT * FROM batches WHERE id=?", (ident,)).fetchone()
        if batch is None:
            return error("Batch not found.", 404)
        events = conn.execute(
            "SELECT id,batch,stage,note,created FROM events WHERE batch=? ORDER BY id", (ident,)
        ).fetchall()
    return jsonify(batch=dict(batch), events=[dict(row) for row in events])


@app.post("/api/batches/<ident>/events")
def add_event(ident):
    if not BATCH_ID_RE.fullmatch(ident):
        return error("Invalid batch ID.", 400)
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return error("Send a valid JSON object.", 400)
    stage, note = data.get("stage"), data.get("note", "")
    if stage not in VALID_STAGES:
        return error("Choose a valid supply-chain stage.", 400)
    if not isinstance(note, str) or len(note) > 500:
        return error("Event note must be 500 characters or fewer.", 400)

    with database() as conn:
        exists = conn.execute("SELECT 1 FROM batches WHERE id=?", (ident,)).fetchone()
        if exists is None:
            return error("Batch not found.", 404)
        conn.execute(
            "INSERT INTO events(batch,stage,note,created) VALUES(?,?,?,?)",
            (ident, stage, note.strip(), utc_now()),
        )
    return jsonify(ok=True), 201


@app.get("/api/batches/<ident>/qr")
def batch_qr(ident):
    if not BATCH_ID_RE.fullmatch(ident):
        return error("Invalid batch ID.", 400)
    with database() as conn:
        exists = conn.execute("SELECT 1 FROM batches WHERE id=?", (ident,)).fetchone()
    if exists is None:
        return error("Batch not found.", 404)

    base_url = os.environ.get("PUBLIC_URL", request.url_root.rstrip("/")).rstrip("/")
    target = base_url + "/?batch=" + urllib.parse.quote(ident)
    image = qrcode.make(target)
    output = io.BytesIO()
    image.save(output, format="PNG")
    output.seek(0)
    return send_file(output, mimetype="image/png", max_age=3600)


@app.get("/api/market")
def market():
    state = request.args.get("state", "West Bengal").strip()
    commodity = request.args.get("commodity", "Potato").strip()
    if not state or not commodity or len(state) > 100 or len(commodity) > 100:
        return error("State and commodity are required (maximum 100 characters each).", 400)

    cache_key = json.dumps([state.casefold(), commodity.casefold()], ensure_ascii=False)
    api_key = os.environ.get("DATA_GOV_API_KEY")
    upstream_error = None
    if api_key:
        params = {
            "api-key": api_key, "format": "json", "limit": "100",
            "filters[state]": state, "filters[commodity]": commodity,
        }
        url = "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?" + urllib.parse.urlencode(params)
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "FarmToForkLedger/2.0"})
            with urllib.request.urlopen(req, timeout=10) as response:
                payload = json.load(response)
            records = payload.get("records", [])
            if not isinstance(records, list):
                raise ValueError("Unexpected market data response.")
            result = {
                "records": records, "fetched": utc_now(),
                "source": "AGMARKNET / data.gov.in", "cached": False,
                "units": "₹ per quintal",
            }
            with database() as conn:
                conn.execute(
                    "INSERT OR REPLACE INTO market_cache(query,payload) VALUES(?,?)",
                    (cache_key, json.dumps(result, ensure_ascii=False)),
                )
            return jsonify(result)
        except Exception as exc:
            app.logger.warning("Market data request failed: %s", exc)
            upstream_error = "The live market feed could not be reached."

    with database() as conn:
        cached = conn.execute("SELECT payload FROM market_cache WHERE query=?", (cache_key,)).fetchone()
    if cached:
        result = json.loads(cached["payload"])
        result["cached"] = True
        result["notice"] = "Showing the last successfully fetched result."
        return jsonify(result)
    if not api_key:
        return error("Live market data is not configured. Add DATA_GOV_API_KEY in the deployment environment.", 503)
    return error(upstream_error or "Market data is temporarily unavailable.", 503)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5001)), debug=False)
