# PUBLIC COPY of tools/pr_checks.py from the private NatiNotes repository, kept here so pull requests to this
# repository can be checked without any access to private code. Change the original, then copy it again.
"""Stricter checks for pull requests, on top of tools/validate_public.py. Standard library only. Read-only.
  python tools/pr_checks.py <public data folder>
Exit 1 if any check fails. Each check prints one line so the Actions log reads as a list.
Not covered here (needs a person or a browser): whether a linked page still says what we say, the Beehiiv frame, a real phone."""
import json, os, re, sys, datetime
PUB = sys.argv[1]
TZ = datetime.timezone(datetime.timedelta(hours=-5)); NOW = datetime.datetime.now(TZ); TODAY = NOW.date().isoformat()
def load(n): return json.load(open(os.path.join(PUB, "data", n), encoding="utf-8"))
ok_url = lambda u: isinstance(u, str) and re.match(r"^https?://[^\s]+$", u) is not None
fails = []
def check(name, problems):
    print(("ok    " if not problems else "FAIL  ") + name + ("" if not problems else ": " + "; ".join(problems[:5]) + (f" (+{len(problems) - 5} more)" if len(problems) > 5 else "")))
    if problems: fails.append(name)
ev, fr, op, dz, hm = [load(n) for n in ("events.json", "free.json", "openings.json", "discoveries.json", "home.json")]
E_ = ev.get("events", [])
check("schema: every data file is schema 2", [n for n, d in (("events", ev), ("free", fr), ("openings", op), ("discoveries", dz), ("home", hm)) if d.get("schema") != 2])
check("expired: no event dated before today", [f"{e['d']} {e['n'][:30]}" for e in E_ if e.get("d", "9") < TODAY])
check("expired: no season listing past its end date", [o["n"] for o in ev.get("ongoing", []) if o.get("until") and o["until"] < TODAY])
seen, dup = set(), []
for e in E_:
    k = (e.get("d"), e.get("st"), re.sub(r"\W+", "", e.get("n", "").lower())[:24], e.get("w", "")[:12])
    if k in seen: dup.append(f"{e['d']} {e['n'][:30]}")
    seen.add(k)
check("duplicates: no event listed twice", dup)
check("attribution: every event links to a source", [e.get("n", "?")[:30] for e in E_ if not ok_url(e.get("u"))])
check("attribution: every event has a checked date", [e.get("n", "?")[:30] for e in E_ if not re.match(r"^\d{4}-\d\d-\d\d$", e.get("v", ""))])
check("attribution: every free place, tracker entry and history record has a source",
      [p.get("n", "?") for p in fr.get("places", []) if not ok_url(p.get("src_url"))] + [o.get("name", "?") for o in op.get("openings", []) if not ok_url((o.get("source") or {}).get("url"))]
      + [r.get("id", "?") for r in dz.get("discoveries", []) if len([s for s in r.get("sources", []) if ok_url(s.get("url"))]) < 2])
check("attribution: front page lead and rail items link to sources", (["lead"] if not all(ok_url(s[1]) for s in hm.get("lead", {}).get("sources", [[0, ""]])) else []) + [x[1][:30] for x in hm.get("rail", []) if not ok_url(x[4])])
check("prices: 'free' only where the price text says so", [e["n"][:30] for e in E_ if (e.get("p") == 0) != bool(re.match(r"^free\b", e.get("c", ""), re.I)) and e.get("p") == 0 and not re.search(r"\bfree\b", e.get("c", ""), re.I)])
# Source-aware (2026-12-19): a feed that is approved for publishing must be inside its stale time; a feed paused on
# purpose is not a failure, provided the file says so in 'feeds' so the page can tell readers. Nothing is refreshed here.
try: stale = datetime.datetime.fromisoformat(ev.get("stale_after"))
except Exception: stale = None
paused = {f.get("org") for f in ev.get("feeds", []) if f.get("state") == "paused"}
late = sorted({e.get("org") or "?" for e in E_ if e.get("s") == "feed" and e.get("org") not in paused}) if not (stale and stale > NOW) else []
check("freshness: collected listings are inside their stale time, or their source is marked paused", [f"{o}: stale_after {ev.get('stale_after')}" for o in late])
old = [e["n"][:30] for e in E_ if e.get("s") != "feed" and e.get("v") and (NOW.date() - datetime.date.fromisoformat(e["v"])).days > 10]
check("freshness: hand-entered events re-checked within 10 days", old)
check("freshness: tracker entries checked within 30 days", [o["name"] for o in op.get("openings", []) if (NOW.date() - datetime.date.fromisoformat(o["verified"])).days > 30])
top = {}
for e in E_: top[e.get("org") or "(none)"] = top.get(e.get("org") or "(none)", 0) + 1
big = max(top.items(), key=lambda x: x[1]) if top else ("", 0)
print(f"note  largest single organizer: {big[0]} with {big[1]} of {len(E_)} listings ({round(100 * big[1] / max(1, len(E_)))}%). Reported, not a failure.")
sys.exit(1 if fails else 0)
