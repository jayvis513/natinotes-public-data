# PUBLIC COPY of tools/validate_public.py from the private NatiNotes repository, kept here so pull requests to this
# repository can be checked without any access to private code. Change the original, then copy it again.
"""Validate the public data folder before it is shown to readers. Standard library only.
Exit code 0 = safe to publish; 1 = problems (listed). Also writes data/manifest.json and a dated snapshot when --write is given.

Checks: schema numbers, required fields, http(s) links only, dates, the free-price rule, duplicates, expired
events, image keys against the registry, registry completeness, and a scan for things that must never be public."""
import json, os, re, sys, hashlib, shutil, datetime
PUB = sys.argv[1]; WRITE = "--write" in sys.argv
NOW = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-5)))
errs, warns = [], []
def load(n):
    try: return json.load(open(os.path.join(PUB, "data", n), encoding="utf-8"))
    except Exception as e: errs.append(f"{n}: cannot read ({e})"); return {}
def url_ok(u): return isinstance(u, str) and re.match(r"^https?://[^\s]+$", u) is not None
ev, fr, op, dz, im, hm = [load(n) for n in ("events.json", "free.json", "openings.json", "discoveries.json", "images.json", "home.json")]
for n, d in (("events", ev), ("free", fr), ("openings", op), ("discoveries", dz), ("images", im), ("home", hm)):
    if d.get("schema") != 2: errs.append(f"{n}: schema must be 2")
imgs = im.get("images", {})
seen = set()
for i, e in enumerate(ev.get("events", [])):
    tag = f"event {i} {e.get('n', '?')[:30]}"
    for k in ("d", "t", "n", "w", "a", "c", "u", "s", "co"):
        if not e.get(k): errs.append(f"{tag}: missing {k}")
    if not url_ok(e.get("u")): errs.append(f"{tag}: bad link")
    try: datetime.date.fromisoformat(e["d"])
    except Exception: errs.append(f"{tag}: bad date")
    if "st" in e and not re.match(r"^\d\d:\d\d$", e.get("st", "")): errs.append(f"{tag}: bad start time")
    if e.get("en") and not re.match(r"^\d\d:\d\d$", e["en"]): errs.append(f"{tag}: bad end time")
    if e.get("p") == 0 and not re.search(r"\bfree\b", e.get("c", ""), re.I): errs.append(f"{tag}: marked free but the price text does not say free")
    if e.get("p") is None and re.match(r"^free\b", e.get("c", ""), re.I): errs.append(f"{tag}: price text says free but price is unknown")
    if e.get("s") not in ("curated", "reviewed", "collected", "feed"): errs.append(f"{tag}: unknown origin {e.get('s')}")
    if e.get("a") not in ("core", "hoods", "burbs", "outer", "nky", "ind"): errs.append(f"{tag}: unknown area")
    if ("libnet.info" in e.get("u", "") or "clermontparks" in e.get("u", "")) and e.get("co") == "Hamilton": errs.append(f"{tag}: county label does not match the organizer")
    key = (e.get("d"), e.get("st"), re.sub(r"\W+", "", e.get("n", "").lower())[:24], e.get("w", "")[:12])
    if key in seen: errs.append(f"{tag}: duplicate")
    seen.add(key)
    if e.get("d") and e["d"] < NOW.date().isoformat(): warns.append(f"{tag}: already past (the page hides it)")
for i, p in enumerate(fr.get("places", [])):
    tag = f"place {p.get('n', i)}"
    for k in ("n", "cat", "area", "c", "u", "v", "src", "src_url"):
        if not p.get(k): errs.append(f"{tag}: missing {k}")
    if not url_ok(p.get("u")) or not url_ok(p.get("src_url")): errs.append(f"{tag}: bad link")
    if p.get("img") and p["img"] not in imgs: errs.append(f"{tag}: image key not in registry")
ST = {"announced", "under_construction", "opening_soon", "opened", "closing", "closed", "proposed", "delayed", "cancelled"}
for o in op.get("openings", []):
    tag = f"opening {o.get('name', '?')}"
    if o.get("status") not in ST: errs.append(f"{tag}: unknown status")
    if not url_ok((o.get("source") or {}).get("url")): errs.append(f"{tag}: bad source link")
    if not o.get("verified"): errs.append(f"{tag}: no verified date")
ids = set()
for r in dz.get("discoveries", []):
    tag = f"discovery {r.get('id')}"
    if r.get("id") in ids: errs.append(f"{tag}: duplicate id")
    ids.add(r.get("id"))
    for k in ("id", "title", "description", "when", "category", "sources"):
        if not r.get(k): errs.append(f"{tag}: missing {k}")
    for s in r.get("sources", []):
        if not url_ok(s.get("url")) or not s.get("name"): errs.append(f"{tag}: bad source")
    if r.get("month_day") and not re.match(r"^\d\d-\d\d$", r["month_day"]): errs.append(f"{tag}: bad month_day")
    if r.get("img") and r["img"] not in imgs: errs.append(f"{tag}: image key not in registry")
    if len(r.get("sources", [])) < 2: warns.append(f"{tag}: single source")
for k, m in imgs.items():
    for f in ("url", "alt", "credit", "license", "page", "source", "checked"):
        if not m.get(f): errs.append(f"image {k}: missing {f}")
    if not re.match(r"^https://(upload|thumb)\.wikimedia\.org/", m.get("url", "")): errs.append(f"image {k}: host not allowed")
    if m.get("license") not in ("Public domain", "CC0") and not url_ok(m.get("license_url")): errs.append(f"image {k}: license link missing")
L = hm.get("lead", {})
if L.get("img") and L["img"] not in imgs: errs.append("home lead: image key not in registry")
for s in L.get("sources", []):
    if not url_ok(s[1]): errs.append("home lead: bad source link")
# things that must never be in the public folder
BAD = re.compile(r"(api[_-]?key|secret|password|passwd|BEGIN [A-Z ]*PRIVATE KEY|ghp_[A-Za-z0-9]{20,}|xox[bp]-|AKIA[0-9A-Z]{16}|[A-Za-z0-9._%+-]+@(gmail|yahoo|outlook|hotmail|icloud)\.com)", re.I)
for root, _, files in os.walk(PUB):
    if ".git" in root or os.path.basename(root) == "checks": continue   # checks/ holds this script's own public copy, whose patterns would match themselves
    for f in files:
        if f.endswith((".png", ".jpg")): continue
        t = open(os.path.join(root, f), encoding="utf-8", errors="ignore").read()
        m = BAD.search(t)
        if m: errs.append(f"{os.path.relpath(os.path.join(root, f), PUB)}: forbidden text '{m.group(0)[:20]}'")
counts = {"events": len(ev.get("events", [])), "free_events": sum(1 for e in ev.get("events", []) if e.get("p") == 0), "free_places": len(fr.get("places", [])),
          "openings": len(op.get("openings", [])), "discoveries": len(dz.get("discoveries", [])), "discoveries_two_sources": sum(1 for r in dz.get("discoveries", []) if len(r.get("sources", [])) > 1), "images": len(imgs)}
print("counts", counts); print("errors", len(errs)); [print("  ERROR", e) for e in errs]; print("warnings", len(warns)); [print("  warn", w) for w in warns[:6]]
if WRITE and not errs:
    files = ["data/home.json", "data/events.json", "data/free.json", "data/openings.json", "data/discoveries.json", "data/images.json"]
    sums = {f: hashlib.sha256(open(os.path.join(PUB, f), "rb").read()).hexdigest()[:16] for f in files}
    stamp = NOW.strftime("%Y-%m-%dT%H%M")
    snap = os.path.join(PUB, "data", "snapshots", stamp); os.makedirs(snap, exist_ok=True)
    for f in files: shutil.copy(os.path.join(PUB, f), snap)
    json.dump({"schema": 2, "stage": ev.get("stage"), "generated_at": ev.get("generated_at"), "snapshot": "data/snapshots/" + stamp, "files": files, "sha256_16": sums, "counts": counts,
               "rollback": "Copy the files from an earlier folder under data/snapshots/ back into data/ and commit."},
              open(os.path.join(PUB, "data", "manifest.json"), "w"), indent=1)
    print("manifest written; snapshot", stamp)
sys.exit(1 if errs else 0)
