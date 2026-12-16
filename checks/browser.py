# PUBLIC COPY of tests_browser/run.py from the private NatiNotes repository, kept here so pull requests to this
# repository can be checked without any access to private code. Change the original, then copy it again.
"""Browser checks for the site components, run locally with Playwright against the public data folder.
Network is replaced by local files, so this tests the code and data together, not the hosts."""
import asyncio, json, sys, os
from playwright.async_api import async_playwright
PUB = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "../natinotes-public-data")
PAGE = "<!doctype html><html><head><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'></head><body style='margin:0'><div class='nn-app' data-view='%s'></div><script src='https://cdn.jsdelivr.net/gh/jayvis513/natinotes-public-data@main/app/nn.js'></script></body></html>"
PIX = bytes.fromhex("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360f8cfc00000030101009a6f3c710000000049454e44ae426082")

def router(mode):
    async def h(route):
        u = route.request.url
        if "wikimedia.org" in u:
            return await (route.abort() if mode == "noimg" else route.fulfill(body=PIX, content_type="image/png"))
        if "natinotes-public-data" in u:
            rel = u.split("/main/")[-1].split("@main/")[-1].split("?")[0]
            if rel.startswith("data/"):
                if mode == "down": return await route.abort()
                if mode == "bad": return await route.fulfill(body="{not json", content_type="application/json")
                if mode == "schema3": 
                    d = json.load(open(os.path.join(PUB, rel))); d["schema"] = 3
                    return await route.fulfill(body=json.dumps(d), content_type="application/json")
                if mode.startswith("weather") and rel.endswith("home.json"):
                    import datetime
                    d = json.load(open(os.path.join(PUB, rel))); now = datetime.datetime.now(datetime.timezone.utc); st = d["strip"]
                    st["weather"] = "TESTLINE high near 38."
                    if mode == "weather-fresh": st["weather_updated"] = now.isoformat(); st["weather_expires"] = (now + datetime.timedelta(hours=6)).isoformat()
                    if mode == "weather-stale": st["weather_updated"] = (now - datetime.timedelta(hours=30)).isoformat(); st["weather_expires"] = (now - datetime.timedelta(hours=6)).isoformat()
                    if mode == "weather-undated": st.pop("weather_updated", None); st.pop("weather_expires", None); d["updated"] = (now - datetime.timedelta(days=3)).isoformat()
                    return await route.fulfill(body=json.dumps(d), content_type="application/json")
                if mode == "noimages" and rel.endswith("images.json"): return await route.fulfill(status=404, body="")
                if mode == "nofree" and rel.endswith("free.json"): return await route.fulfill(status=404, body="")
            path = os.path.join(PUB, rel)
            if os.path.exists(path): return await route.fulfill(path=path, headers={"access-control-allow-origin": "*"})
            return await route.fulfill(status=404, body="")
        if u.startswith("http://test.local"): return await route.continue_()
        await route.abort()
    return h

async def view(b, v, width, mode="ok", storage=None):
    ctx = await b.new_context(viewport={"width": width, "height": 900}); pg = await ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:120]))
    await pg.route("**/*", router(mode))
    await pg.route("http://test.local/**", lambda r: r.fulfill(body=PAGE % v, content_type="text/html"))
    await pg.goto("http://test.local/" + v)
    if storage: 
        await pg.evaluate("(s)=>{for(const k in s) localStorage.setItem(k,s[k])}", storage); await pg.reload()
    await pg.wait_for_timeout(900)
    return ctx, pg, errs

async def main():
    out = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for v in ["home-top", "home-more", "events", "free", "soon", "rabbit", "otd", "saturday"]:
            for w in (1280, 390):
                ctx, pg, errs = await view(b, v, w)
                r = await pg.evaluate("""() => { const a=document.querySelector('.nn-app'); return {len:a.innerText.length, over:document.documentElement.scrollWidth>document.documentElement.clientWidth+1,
                  figs:a.querySelectorAll('figure').length, noalt:[...a.querySelectorAll('img')].filter(i=>!i.alt).length, cal:a.querySelectorAll('a.cal').length,
                  ev:a.querySelectorAll('.ev li:not(.day)').length, cards:a.querySelectorAll('.cards li').length, led:a.querySelectorAll('.led li').length, loading:!!a.querySelector('[role=status]'),
                  h:[...a.querySelectorAll('h2,h3')].map(x=>x.tagName+':'+x.innerText.slice(0,28)).slice(0,6)} }""")
                out.append((v, w, r, errs)); await ctx.close()
        # interactions
        ctx, pg, errs = await view(b, "events", 1280)
        inter = await pg.evaluate("""() => { const a=document.querySelector('.nn-app'), bt=[...a.querySelectorAll('.ctl button')], n=()=>a.querySelectorAll('.ev li:not(.day)').length, o={open:n(), opensOn:(bt.find(x=>x.getAttribute('aria-pressed')==='true')||{}).textContent, why:(a.querySelector('.why')||{}).textContent||''};
          const press=(label)=>{const b=bt.find(x=>x.textContent.trim()===label); if(!b) throw new Error('no filter button: '+label); b.click(); return n();}; o.all=press('Everything'); o.top=press('Top picks'); if(o.opensOn!=='Top picks'||o.open!==o.top||!/point a friend to/.test(o.why)) throw new Error('events should open on Top picks with its explanation'); o.today=press('Today'); o.free=press('Free'); o.kids=press('Bring the kids'); o.wknd=press('This weekend'); o.next=press('Next weekend'); press('Everything'); const s=a.querySelector('select');
          for (const v of ['core','hoods','burbs','outer','nky','ind']) { s.value=v; s.dispatchEvent(new Event('change')); o[v]=n(); } s.value=''; s.dispatchEvent(new Event('change'));
          const c=a.querySelector('a.cal'); o.ics=decodeURIComponent(c.href).split('\\r\\n').filter(l=>/^(DTSTART|DTEND|SUMMARY|LOCATION)/.test(l)); o.dl=c.getAttribute('download'); return o }""")
        out.append(("events-interaction", 1280, inter, errs)); await ctx.close()
        ctx, pg, errs = await view(b, "rabbit", 1280)
        rab = await pg.evaluate("""() => { const a=document.querySelector('.nn-app'), seen=new Set(), t=()=>a.querySelector('.hole h3').innerText; let rep=0, prev=t(); seen.add(prev);
          for (let i=0;i<27;i++){ a.querySelector('.hole button').click(); const x=t(); if (x===prev) rep++; if(seen.has(x)) rep+=0; seen.add(x); prev=x; }
          const s=a.querySelector('.hole select'); s.value='sports'; s.dispatchEvent(new Event('change')); const sp=new Set(); for(let i=0;i<6;i++){ sp.add(a.querySelector('.hole .k').innerText.split('·')[1].trim()); a.querySelector('.hole button').click(); }
          return {unique:seen.size, immediateRepeats:rep, sportsOnly:[...sp], share:a.querySelector('.acts a').href, srcs:a.querySelectorAll('.hole .k a').length} }""")
        out.append(("rabbit-interaction", 1280, rab, errs)); await ctx.close()
        # Plan My Saturday: every stop is a real record, timed, checked and not past; swap, area and free-only behave
        evs = json.load(open(os.path.join(PUB, "data", "events.json")))["events"]; frp = json.load(open(os.path.join(PUB, "data", "free.json")))["places"]
        for w in (1280, 390):
            ctx, pg, errs = await view(b, "saturday", w)
            sat = await pg.evaluate("""async (D) => { const a=document.querySelector('.nn-app'), o={bad:[]}, names=()=>[...a.querySelectorAll('.plan li:not(.gap) b')].map(x=>x.innerText);
              const ev=Object.fromEntries(D.ev.map(e=>[e.n,e])), pl=new Set(D.pl);
              const check=(tag)=>{ for (const n of names()) { const e=ev[n]; if(!e && !pl.has(n)) o.bad.push(tag+': not in data: '+n); if(e && (!e.st||!e.v||e.x)) o.bad.push(tag+': untimed, unchecked or cancelled: '+n); }
                for (const li of a.querySelectorAll('.plan li:not(.gap)')) { if(!li.querySelector('a[href^="http"]')) o.bad.push(tag+': stop without source link'); if(!/Checked /.test(li.innerText)) o.bad.push(tag+': no checked date'); } };
              o.days=[...a.querySelectorAll('.ctl')[0].querySelectorAll('button')].map(x=>x.innerText); o.first=names(); o.slots=a.querySelectorAll('.plan li').length; check('default');
              const mins=t=>{const p=t.split(':');return +p[0]*60+ +p[1]}, plan=()=>{ const ns=names(); if(new Set(ns).size!==ns.length) o.bad.push('same stop twice: '+ns.join(' | ')); let last=0; for(const n of ns){ const e=ev[n]; if(!e) continue; if(mins(e.st)<last) o.bad.push('overlap: '+n+' starts before the previous stop ends'); last=e.en?mins(e.en):mins(e.st)+90; } for (const n of ns) if(pl.has(n) && !/Saturday|daily|seven days/i.test(D.hours[n]||'')) o.bad.push('free place without stated Saturday hours: '+n); };
              plan(); for (let i=0;i<40;i++){ const bs=[...a.querySelectorAll('.plan .swap')]; if(!bs.length) break; const b=bs[i%bs.length], slot=b.closest('li').getAttribute('data-slot'); b.click(); plan(); const f=document.activeElement, fl=f&&f.closest?f.closest('li'):null; if(!fl||fl.getAttribute('data-slot')!==slot) o.bad.push('focus lost after swap in slot '+slot); }
              for (const d of [...a.querySelectorAll('.ctl')[0].querySelectorAll('button')]) { d.click(); plan(); if(/Dec\. 26|Jan\. 2/.test(d.innerText)) for (const li of a.querySelectorAll('.plan li:not(.gap)')) if(/free place/.test(li.innerText) && !/Holiday week/.test(li.innerText)) o.bad.push('holiday week without caution'); }
              a.querySelectorAll('.ctl')[0].querySelector('button').click();
              const sw=a.querySelector('.plan .swap'); if (sw) { const before=names().join('|'); sw.click(); o.swapChanged=names().join('|')!==before; check('swap'); }
              const s=a.querySelector('#nn-sat-area'); o.areas={};
              for (const op of [...s.options].map(x=>x.value).filter(Boolean)) { s.value=op; s.dispatchEvent(new Event('change')); o.areas[op]=names(); check('area '+op); for (const n of names()) if (ev[n] && ev[n].a!==op) o.bad.push('area '+op+': wrong area: '+n); }
              s.value=''; s.dispatchEvent(new Event('change'));
              const fb=[...a.querySelectorAll('.ctl button')].find(x=>x.innerText==='Free stops only'); fb.click(); o.free=names(); for (const n of names()) if (ev[n] && ev[n].p!==0) o.bad.push('free-only shows a priced or unknown-price event: '+n); fb.click();
              for (const d of [...a.querySelectorAll('.ctl')[0].querySelectorAll('button')]) { d.click(); check('day '+d.innerText); }
              o.over=document.documentElement.scrollWidth>document.documentElement.clientWidth+1; o.small=[...a.querySelectorAll('button,select')].filter(x=>x.getBoundingClientRect().height<44).length; return o }""",
              {"ev": [{"n": e["n"], "st": e.get("st", ""), "v": e.get("v", ""), "x": e.get("x", ""), "a": e["a"], "p": e.get("p")} for e in evs], "pl": [x["n"] for x in frp], "hours": {x["n"]: x.get("hours", "") for x in frp}})
            if sat["bad"] or sat["over"] or sat["small"] or sat["slots"] != 3: errs.append("saturday checks failed")
            out.append(("saturday-interaction", w, sat, errs)); await ctx.close()
        ctx, pg, errs = await view(b, "saturday", 390, "down")
        out.append(("fail:down:saturday", 390, await pg.evaluate("() => ({text:document.querySelector('.nn-app').innerText.slice(0,110), stops:document.querySelectorAll('.plan li').length})"), errs)); await ctx.close()
        # failures
        for mode, v in [("down", "events"), ("bad", "events"), ("schema3", "events"), ("noimages", "home-top"), ("noimg", "rabbit"), ("nofree", "home-more"), ("nofree", "free")]:
            ctx, pg, errs = await view(b, v, 390, mode)
            r = await pg.evaluate("() => { const a=document.querySelector('.nn-app'); return {text:a.innerText.slice(0,110).replace(/\\n/g,' / '), figs:a.querySelectorAll('figure').length, ev:a.querySelectorAll('.ev li:not(.day)').length} }")
            out.append(("fail:" + mode + ":" + v, 390, r, errs)); await ctx.close()
        # weather line: shown with its time while current, left out once stale or undated (chili line goes with it)
        for mode, want, never in [("weather-fresh", "TESTLINE", "zzz"), ("weather-stale", "zoo lights", "TESTLINE"), ("weather-undated", "zoo lights", "TESTLINE")]:
            ctx, pg, errs = await view(b, "home-top", 390, mode)
            t = await pg.evaluate("() => document.querySelector('.nn-app .top').innerText.replace(/\\n/g,' / ')")
            t = t.lower(); want = want.lower(); never = never.lower()
            if want not in t or never in t: errs.append("weather line wrong for " + mode)
            if mode != "weather-fresh" and ("chili" in t or "forecast" in t): errs.append("stale weather text still shown for " + mode)
            if mode == "weather-fresh" and "forecast as of" not in t: errs.append("weather line has no time")
            out.append(("weather:" + mode, 390, t[:200], errs)); await ctx.close()
        saved = {"nn:data/events.json": open(os.path.join(PUB, "data/events.json")).read()}
        ctx, pg, errs = await view(b, "events", 390, "down", saved)
        r = await pg.evaluate("() => { const a=document.querySelector('.nn-app'); return {warn:(a.querySelector('.warn')||{}).innerText, ev:a.querySelectorAll('.ev li:not(.day)').length} }")
        out.append(("fail:down-with-saved-copy", 390, r, errs)); await ctx.close()
        # keyboard and focus
        ctx, pg, errs = await view(b, "events", 1280)
        seq = []
        for i in range(12):
            await pg.keyboard.press("Tab")
            seq.append(await pg.evaluate("() => { const e=document.activeElement, s=getComputedStyle(e); return (e.tagName+':'+(e.innerText||e.getAttribute('aria-label')||'').slice(0,18)+'|outline='+s.outlineStyle+' '+s.outlineWidth) }"))
        await pg.keyboard.press("Shift+Tab")
        out.append(("keyboard:events", 1280, seq, errs)); await ctx.close()
        await b.close()
    for o in out: print(json.dumps(o, ensure_ascii=False)[:520])
    bad = [o[0] for o in out if o[-1]]
    if bad: print("FAILED:", bad); sys.exit(1)

asyncio.run(main())
