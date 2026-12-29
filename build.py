"""Generate two independent static directories from trusted local catalogs."""
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")


def build(site, config):
    handle = config["handle"]
    post = config[site]["post"]
    if (handle or post) and not re.fullmatch(r"[a-zA-Z0-9_]{1,15}", handle):
        raise ValueError("Use the X handle without @")
    if post and not re.fullmatch(rf"https://x\.com/{handle}/status/[0-9]{{1,20}}", post, re.I):
        raise ValueError(f"{site}: use the canonical post URL for @{handle}")
    data = json.loads(read(f"data/{site}.json"))
    library = site == "legends"
    items = data["D" if library else "C"]
    for row in items:
        if not re.fullmatch(r"""https?://[^\s<>"']+""", row["u"]):
            raise ValueError(row["u"])
    cfg = dict(handle=handle, post=post, noun="library" if library else "catalog",
               key=f"unlock:{site}:{post}")
    values = {k: encode(v) for k, v in data.items()}
    values.update(CFG=encode(cfg), N=f"{len(items):,}",
                  NL=len(data.get("L", [])), NS=len({r["s"] for r in data.get("C", [])}))
    page = read(f"tpl/{site}.html").replace("/*COVERS*/", read("tpl/covers.css"))
    page = page.replace("/*SHARED*/", read("tpl/shared.js"))
    page = re.sub(r"__([A-Z]+)__", lambda m: str(values[m[1]]), page)
    out = ROOT / "dist" / site
    out.mkdir(parents=True, exist_ok=True)
    (out / "index.html").write_text(page, encoding="utf-8")
    print(site, len(items), "gated" if post else "open")


if __name__ == "__main__":
    settings = json.loads(read("config.json"))
    for name in ("legends", "ws0"):
        build(name, settings)
