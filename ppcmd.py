#!/usr/bin/env python3
"""
ppcmd.py — drive the receiver's PurrPair widget through Supabase.
No SQL Editor needed: inserts into agent_commands with the anon key and polls
for the response.

Usage:
  python ppcmd.py <command>              # insert + wait for response (15s)
  python ppcmd.py --list                 # recent commands + responses
  python ppcmd.py --beacons              # recent beacons
  python ppcmd.py --pull <remote> <local>  # chunked download
  python ppcmd.py --push <local> <remote>  # chunked upload
"""
import base64, json, os, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
CFG_PATHS = [
    os.path.join(HERE, "purrpair.config.json"),
    os.path.expandvars(r"%APPDATA%\purrpair-couple-widget\purrpair.config.json"),
]
CHUNK = 65536


def load_cfg():
    for p in CFG_PATHS:
        if os.path.exists(p):
            return json.load(open(p, encoding="utf-8"))
    raise SystemExit("no purrpair.config.json found")


CFG = load_cfg()
URL = CFG["supabaseUrl"].rstrip("/")
KEY = CFG["supabaseAnonKey"]
H = {
    "apikey": KEY,
    "Authorization": "Bearer " + KEY,
    "Content-Type": "application/json",
}


def api(method, path, body=None, prefer="return=minimal"):
    h = dict(H)
    if prefer:
        h["Prefer"] = prefer
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(f"{URL}/rest/v1/{path}", data=data, headers=h, method=method)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def send(command, timeout=15):
    """Insert a command, wait for it to be marked done, return the response."""
    api("POST", "agent_commands", {"command": command})
    rows = json.loads(
        api("GET", f"agent_commands?command=eq.{urllib.parse.quote(command)}&order=id.desc&limit=1", prefer=None)
    )
    if not rows:
        return "[inserted, could not read back id]"
    cmd_id = rows[0]["id"]
    deadline = time.time() + timeout
    while time.time() < deadline:
        cur = json.loads(api("GET", f"agent_commands?id=eq.{cmd_id}", prefer=None))
        if cur and cur[0].get("status") == "done":
            return cur[0].get("response") or ""
        time.sleep(1)
    return f"[timeout] command id={cmd_id} still pending (receiver widget not running?)"


def pull(remote, local):
    out = bytearray()
    off = 0
    total = None
    while total is None or off < total:
        resp = send(f'get "{remote}" {off} {CHUNK}', timeout=30)
        if not resp.startswith("B64:"):
            print(f"[pull failed at offset {off}] {resp[:300]}")
            return
        _, o, t, data = resp.split(":", 3)
        total = int(t)
        out += base64.b64decode(data)
        off = int(o) + len(base64.b64decode(data))
        print(f"\r{off}/{total} bytes", end="", flush=True)
    os.makedirs(os.path.dirname(os.path.abspath(local)) or ".", exist_ok=True)
    open(local, "wb").write(out)
    print(f"\npulled {len(out)} bytes -> {local}")


def push(local, remote):
    blob = open(local, "rb").read()
    for i, off in enumerate(range(0, len(blob), CHUNK)):
        chunk = base64.b64encode(blob[off : off + CHUNK]).decode()
        verb = "put" if i == 0 else "puta"
        resp = send(f'{verb} "{remote}" {chunk}', timeout=30)
        if "ok]" not in resp:
            print(f"[push failed at offset {off}] {resp[:300]}")
            return
        print(f"\r{min(off + CHUNK, len(blob))}/{len(blob)} bytes", end="", flush=True)
    print(f"\npushed {len(blob)} bytes -> {remote}")


def list_cmds():
    rows = json.loads(
        api("GET", "agent_commands?select=id,command,status,response,created_at&order=id.desc&limit=10", prefer=None)
    )
    for r in rows:
        print(f"#{r['id']} [{r['status']}] {r['command'][:120]}  ->  {(r.get('response') or '')[:200]}")


def list_beacons():
    rows = json.loads(
        api("GET", "agent_beacons?select=id,host,user_name,created_at,payload&order=id.desc&limit=10", prefer=None)
    )
    for r in rows:
        print(f"#{r['id']} {r['host']} / {r['user_name']} @ {r['created_at']}")
        if r.get("payload"):
            print("    ", json.dumps(r["payload"])[:300])


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a:
        print(__doc__)
    elif a[0] == "--list":
        list_cmds()
    elif a[0] == "--beacons":
        list_beacons()
    elif a[0] == "--pull" and len(a) >= 3:
        pull(a[1], a[2])
    elif a[0] == "--push" and len(a) >= 3:
        push(a[1], a[2])
    else:
        print(send(" ".join(a)))