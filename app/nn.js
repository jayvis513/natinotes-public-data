/* NatiNotes site components. One file, no dependencies.
   Usage inside a Beehiiv HTML block:
     <div class="nn-app" data-view="events"></div>
     <script src=".../app/nn.js"></script>
   Views: home-top, home-more, events, free, soon, rabbit, otd
   Data contract: each file under data/ carries a schema number. This code reads schema 2 files only.
   A breaking change must go to a new path (data/v3/...), never into these files, so older cached copies of this code keep working. */
(function () {
  'use strict';
  var RAW = 'https://raw.githubusercontent.com/jayvis513/natinotes-public-data/main/';
  var CDN = 'https://cdn.jsdelivr.net/gh/jayvis513/natinotes-public-data@main/';
  var SITE = 'https://natinotes.com';
  var MON = ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var now = new Date();

  var CSS = '' +
    '.nn{--paper:#f3f5f2;--ink:#14233b;--mute:#566273;--rule:#c5ccd1;--hot:#d94f00;--hot2:#b33f00;--mark:#ffe45c;--panel:#fff;--good:#0b7a43;' +
    '--display:"Archivo","Arial Narrow",Arial,sans-serif;--body:"Source Serif 4",Georgia,serif;--mono:"IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace;' +
    'box-sizing:border-box;font-family:var(--body);font-size:17px;line-height:1.45;color:var(--ink);background:var(--paper);padding:0 20px;max-width:1140px;margin:0 auto;-webkit-text-size-adjust:100%}' +
    '.nn *{box-sizing:border-box}.nn a{color:inherit;text-decoration:underline;text-decoration-color:var(--hot);text-underline-offset:3px}' +
    '.nn a:focus-visible,.nn button:focus-visible,.nn select:focus-visible{outline:3px solid var(--hot);outline-offset:2px}' +
    '.nn h2{font-family:var(--display);font-stretch:75%;font-weight:800;font-size:27px;line-height:1.05;margin:0;text-transform:uppercase;letter-spacing:.01em}' +
    '.nn .k{font-family:var(--mono);font-size:12px;letter-spacing:.05em;text-transform:uppercase;color:var(--mute)}' +
    '.nn .hl{background:var(--mark);color:#14233b;padding:0 5px}' +
    '.nn .sec{border-top:3px solid var(--ink);padding:14px 0 30px}.nn .head{display:flex;justify-content:space-between;align-items:baseline;gap:8px 16px;flex-wrap:wrap;margin-bottom:10px}' +
    '.nn .more{font-family:var(--display);font-stretch:80%;font-weight:800;text-transform:uppercase;font-size:15px;display:inline-block;padding:12px 0}' +
    '.nn .top{display:flex;justify-content:space-between;gap:6px 18px;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid var(--rule)}' +
    '.nn .flag{padding:16px 0 12px;display:flex;align-items:flex-end;justify-content:space-between;gap:14px 24px;flex-wrap:wrap}' +
    '.nn .flag .name{font-family:var(--display);font-stretch:66%;font-weight:900;font-size:clamp(56px,12vw,120px);line-height:.84;margin:0;letter-spacing:-.01em}.nn .flag .name span{color:var(--hot)}' +
    '.nn .tag{font-family:var(--display);font-stretch:80%;font-weight:700;font-size:clamp(20px,2.6vw,28px);line-height:1.05;margin:0;max-width:300px}' +
    '.nn .tag small{display:block;font-family:var(--body);font-weight:400;font-size:15px;color:var(--mute);margin-top:6px;line-height:1.35}' +
    '.nn .nav{border-top:3px solid var(--ink);border-bottom:1px solid var(--ink);display:flex;gap:2px 20px;flex-wrap:wrap;padding:6px 0}' +
    '.nn .nav a{font-family:var(--display);font-stretch:80%;font-weight:700;font-size:15px;text-transform:uppercase;text-decoration:none;padding:8px 0}' +
    '.nn .lead{display:grid;grid-template-columns:1.65fr 1fr;gap:30px;padding:22px 0 30px}' +
    '.nn .lead h3{font-family:var(--display);font-stretch:72%;font-weight:800;font-size:clamp(32px,5vw,52px);line-height:.98;margin:6px 0 12px}' +
    '.nn .lead p{margin:0 0 11px;max-width:62ch}.nn .lead img{width:100%;height:auto;display:block;margin:0 0 4px}' +
    '.nn .math{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--ink);border-bottom:1px solid var(--ink);margin:14px 0;max-width:62ch}' +
    '.nn .math div{padding:10px 12px 10px 0;border-right:1px solid var(--rule)}.nn .math div+div{padding-left:12px}.nn .math div:last-child{border-right:0}' +
    '.nn .math b{display:block;font-family:var(--display);font-stretch:75%;font-weight:800;font-size:30px;line-height:1}.nn .math span{font-size:13.5px;color:var(--mute);line-height:1.25;display:block;margin-top:3px}' +
    '.nn .rail{border-left:1px solid var(--rule);padding-left:24px}.nn .rail ul,.nn .led,.nn .ev{list-style:none;margin:0;padding:0}' +
    '.nn .rail li{padding:10px 0;border-bottom:1px dotted var(--rule);font-size:15.5px}.nn .rail li b{font-family:var(--display);font-stretch:85%;font-weight:700;font-size:17px;display:block;line-height:1.15;margin-bottom:2px}' +
    '.nn .where{font-family:var(--mono);font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--hot2);display:block}' +
    '.nn .ctl{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:6px}' +
    '.nn .ctl button{font-family:var(--mono);font-size:13px;padding:9px 13px;min-height:44px;border:1.5px solid var(--ink);background:transparent;color:var(--ink);border-radius:999px;cursor:pointer;-webkit-appearance:none;appearance:none}' +
    '.nn .ctl button[aria-pressed="true"]{background:var(--ink);color:var(--paper)}' +
    '.nn .ctl select{font-family:var(--mono);font-size:13px;padding:9px 10px;min-height:44px;border:1.5px solid var(--ink);background:var(--panel);color:var(--ink);border-radius:6px}' +
    '.nn .ev li{display:grid;grid-template-columns:126px 1fr 190px;gap:14px;padding:12px 0;border-bottom:1px solid var(--rule);align-items:baseline}' +
    '.nn .ev li.day{display:block;padding:14px 0 4px;border-bottom:2px solid var(--ink);font-family:var(--display);font-stretch:80%;font-weight:800;text-transform:uppercase;font-size:17px}' +
    '.nn .ev .when{font-family:var(--mono);font-size:13px;font-weight:600}.nn .ev .what b{font-family:var(--display);font-stretch:85%;font-size:19px;font-weight:700;line-height:1.15}' +
    '.nn .ev .what span{display:block;font-size:15px;color:var(--mute)}.nn .ev .cost{font-family:var(--mono);font-size:13px;text-align:right}' +
    '.nn .free{background:var(--mark);padding:1px 6px;color:#14233b;font-weight:600}.nn .empty{padding:18px 0;color:var(--mute);display:block!important}' +
    '.nn .two{display:grid;grid-template-columns:1fr 1fr;gap:36px}' +
    '.nn .led li{padding:10px 0;border-bottom:1px dotted var(--rule);font-size:16px}.nn .led b{font-family:var(--display);font-stretch:85%;font-weight:700}' +
    '.nn .st{font-family:var(--mono);font-size:11px;text-transform:uppercase;letter-spacing:.05em;border:1px solid currentColor;padding:1px 6px;margin-right:7px;white-space:nowrap;color:var(--hot2)}' +
    '.nn .st.opened{color:var(--good)}.nn .st.closing,.nn .st.closed{color:var(--mute)}' +
    '.nn .sub2{font-family:var(--display);font-stretch:80%;font-weight:700;text-transform:uppercase;font-size:14px;margin:16px 0 0;color:var(--mute)}' +
    '.nn .hole{background:#14233b;color:#f3f5f2;padding:26px;display:grid;grid-template-columns:1fr;gap:20px;align-items:center}' +
    '.nn .hole .k{color:#ffe45c}.nn .hole h3{font-family:var(--display);font-stretch:78%;font-weight:800;font-size:clamp(24px,3.4vw,34px);line-height:1.05;margin:8px 0}' +
    '.nn .hole p{font-size:18px;line-height:1.42;margin:0 0 10px;max-width:60ch}.nn .hole a{color:#f3f5f2}.nn .hole a:focus-visible,.nn .hole button:focus-visible,.nn .hole select:focus-visible{outline-color:#ffe45c}' +
    '.nn .hole button{font-family:var(--display);font-stretch:80%;font-weight:800;font-size:17px;text-transform:uppercase;background:#c24400;color:#fff;border:0;border-radius:0;padding:16px 22px;min-height:52px;cursor:pointer;-webkit-appearance:none;appearance:none}' +
    '.nn .otd{display:grid;grid-template-columns:150px 1fr;gap:20px;align-items:start;padding-top:6px}' +
    '.nn .otd .date{font-family:var(--display);font-stretch:70%;font-weight:900;font-size:54px;line-height:.9;color:var(--hot)}.nn .otd h3{font-family:var(--display);font-stretch:80%;font-weight:800;font-size:24px;line-height:1.08;margin:0 0 6px}.nn .otd p{margin:0 0 8px;max-width:64ch}' +
    '.nn .fresh{display:flex;gap:6px 16px;flex-wrap:wrap;margin-top:10px}.nn .warn{background:var(--mark);color:#14233b;padding:8px 10px;font-family:var(--mono);font-size:13px;margin:8px 0}' +
    '.nn figure{margin:0 0 12px}.nn figure img{width:100%;height:auto;display:block;background:var(--rule);object-fit:cover}.nn figcaption{font-family:var(--mono);font-size:11px;line-height:1.35;color:var(--mute);margin-top:4px}.nn figcaption a{text-decoration-color:var(--rule)}' +
    '.nn .lead figure img{aspect-ratio:16/9}.nn .hole figure{margin:0}.nn .hole figure img{aspect-ratio:4/3}.nn .hole figcaption,.nn .hole figcaption a{color:#c5ccd1}' +
    '.nn .hole.pic{grid-template-columns:minmax(220px,360px) 1fr}.nn .hole .acts{display:flex;gap:10px 14px;flex-wrap:wrap;align-items:center;margin-top:14px}.nn .hole select{font-family:var(--mono);font-size:13px;min-height:44px;padding:8px 10px;background:#14233b;color:#f3f5f2;border:1.5px solid #f3f5f2;border-radius:6px}' +
    '.nn .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:26px 24px;list-style:none;margin:8px 0 0;padding:0}.nn .cards li{border-top:2px solid var(--ink);padding-top:10px;font-size:15.5px}.nn .cards figure img{aspect-ratio:3/2}' +
    '.nn .cards b{font-family:var(--display);font-stretch:85%;font-weight:800;font-size:20px;line-height:1.1;display:block;margin:2px 0 4px}.nn .cards p{margin:0 0 6px}.nn .cards .k{display:block;margin-top:4px}' +
    '.nn .feat{display:grid;grid-template-columns:150px 1fr;gap:14px;align-items:start;padding:4px 0 12px;border-bottom:1px dotted var(--rule)}.nn .feat figure{margin:0}.nn .feat figure img{aspect-ratio:1/1}.nn .feat figcaption{display:none}.nn .feat b{font-family:var(--display);font-stretch:85%;font-weight:800;font-size:19px;line-height:1.1;display:block;margin:2px 0 4px}' +
    '.nn .cal{font-family:var(--mono);font-size:12px;display:inline-block;margin-top:4px;padding:6px 0;background:none;border:0;color:var(--ink);text-decoration:underline;text-decoration-color:var(--rule);text-underline-offset:3px;cursor:pointer}.nn .off b,.nn .off .when{text-decoration:line-through}.nn .x{font-family:var(--mono);font-size:11px;text-transform:uppercase;background:var(--ink);color:var(--paper);padding:1px 6px;margin-right:6px}' +
    '.nn .why{margin:2px 0 8px;text-transform:none;letter-spacing:0}.nn .chk,.nn .ev .what .chk,.nn .plan li>.chk{font-family:var(--mono);font-size:12px;color:var(--mute);display:block}.nn .counties{margin:10px 0 0}' +
    '.nn .plan{list-style:none;margin:10px 0 0;padding:0}.nn .plan li{border:1px solid var(--rule);border-left:5px solid var(--ink);background:var(--panel);padding:14px 16px;margin:0 0 12px}.nn .plan li.gap{border-left-color:var(--rule);color:var(--mute)}' +
    '.nn .plan li>span{display:block;font-size:15.5px}.nn .plan li>b{display:block;font-family:var(--display);font-stretch:85%;font-weight:700;font-size:21px;line-height:1.15;margin:3px 0}.nn .plan .cost{font-family:var(--mono);font-size:13px;margin:3px 0}' +
    '.nn .plan .swap{font-family:var(--mono);font-size:13px;padding:9px 13px;min-height:44px;margin-top:8px;border:1.5px solid var(--ink);background:transparent;color:var(--ink);border-radius:999px;cursor:pointer}' +
    '@media(max-width:820px){.nn .cards{grid-template-columns:1fr 1fr}.nn .hole.pic{grid-template-columns:1fr}.nn .lead{grid-template-columns:1fr;gap:18px}.nn .rail{border-left:0;padding-left:0;border-top:1px solid var(--rule);padding-top:14px}.nn .two{grid-template-columns:1fr;gap:0}}' +
    '@media(max-width:560px){.nn .cards{grid-template-columns:1fr}.nn .feat{grid-template-columns:96px 1fr}}' +
    '@media(max-width:680px){.nn .ev li{grid-template-columns:1fr;gap:2px}.nn .ev .cost{text-align:left}.nn .hole{grid-template-columns:1fr;padding:22px 20px}.nn .otd{grid-template-columns:1fr;gap:6px}.nn .nav{flex-wrap:nowrap;overflow-x:auto;gap:18px}.nn .nav a{white-space:nowrap}}' +
    '.nn .note{font-size:13.5px;line-height:1.4;color:var(--mute);margin:2px 0 10px}' +
    '.nn .tag a.sub{display:inline-block;margin-top:9px;font-family:var(--mono);font-size:13px;font-weight:700;color:var(--ink);text-decoration:none;border-bottom:2px solid var(--hot);padding-bottom:1px}' +
    '@media(max-width:680px){.nn .flag .name{display:none}.nn .flag{padding:10px 0 12px;border-bottom:3px solid var(--ink);margin-bottom:12px}.nn .tag{max-width:none;font-size:21px}.nn .tag small{font-size:14.5px;margin-top:4px}.nn .top{padding:6px 0}}' +
    '@media(prefers-reduced-motion:reduce){.nn *{transition:none!important;animation:none!important}}';

  /* ---------- helpers ---------- */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    for (k in attrs || {}) {
      if (k === 'text') n.textContent = attrs[k]; else if (k === 'cls') n.className = attrs[k]; else n.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function link(text, href, cls) {
    var safe = /^https?:\/\//.test(href || '') ? href : SITE;
    var a = el('a', { href: safe, text: text, cls: cls || '' });
    if (safe.indexOf(SITE) === 0) a.setAttribute('target', '_top'); else { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
    return a;
  }
  function pad(n) { return ('0' + n).slice(-2); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  var today = iso(now);
  function dayLabel(d) {
    var dt = new Date(d + 'T12:00'), tm = new Date(now); tm.setDate(tm.getDate() + 1);
    return d === today ? 'Today' : d === iso(tm) ? 'Tomorrow' : DAYS[dt.getDay()] + ', ' + MON[dt.getMonth()] + ' ' + dt.getDate();
  }
  function over(e) { var t = (e.st || '23:00').split(':'), d = new Date(e.d + 'T00:00'); d.setHours(+t[0] + 3, +t[1]); return d < now; }
  function weekend(e, plus) {
    var sat = new Date(now); sat.setDate(sat.getDate() + ((6 - sat.getDay() + 7) % 7) + plus);
    if (now.getDay() === 0 && plus === 0) return e.d === today;
    var fri = new Date(sat), sun = new Date(sat); fri.setDate(fri.getDate() - 1); sun.setDate(sun.getDate() + 1);
    return e.d === iso(fri) || e.d === iso(sat) || e.d === iso(sun);
  }
  function ago(isoTime) {
    var h = Math.round((now - new Date(isoTime)) / 36e5);
    return h < 1 ? 'within the hour' : h < 48 ? h + ' hours ago' : Math.round(h / 24) + ' days ago';
  }

  /* The weather line is shown only while it is still true. It needs an expiry time (weather_expires) or, for
     older data without one, a front page updated within the last 18 hours. Past that the line is left out, so an old
     forecast is never shown as today's. */
  function weatherLine(strip, updated) {
    if (!strip || !strip.weather) return '';
    var exp = strip.weather_expires ? new Date(strip.weather_expires) : (updated ? new Date(new Date(updated).getTime() + 18 * 36e5) : null);
    if (!exp || isNaN(exp) || exp <= now) return '';
    var at = strip.weather_updated ? new Date(strip.weather_updated) : null, stamp = '';
    if (at && !isNaN(at)) stamp = ' Weather Service forecast as of ' + at.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }).replace('AM', 'a.m.').replace('PM', 'p.m.') + (at.toDateString() === now.toDateString() ? '' : ', ' + MON[at.getMonth()] + ' ' + at.getDate() + '.');
    return strip.weather + stamp + (strip.chili ? ' Chili weather: yes.' : '');
  }

  /* ---------- data, with a last-known-good copy kept in the browser ---------- */
  function getJSON(path, need) {
    var key = 'nn:' + path;
    function ok(j) { return j && typeof j === 'object' && (j.schema === undefined || j.schema <= 2) && (!need || Array.isArray(j[need]) || (need === 'images' && j.images && typeof j.images === 'object')); }
    function tryUrl(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (j) { if (!ok(j)) throw new Error('unexpected data'); return j; }); }
    return tryUrl(RAW + path).catch(function () { return tryUrl(CDN + path); }).then(function (j) {
      try { localStorage.setItem(key, JSON.stringify(j)); } catch (e) { /* storage unavailable */ }
      return j;
    }).catch(function (err) {
      var saved = null; try { saved = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { /* ignore */ }
      if (ok(saved)) { saved._fromCache = true; return saved; }
      throw err;
    });
  }
  /* Images come from a registry (data/images.json) that records creator, license and source for each one. */
  var IMG = null;
  function images() { return IMG ? Promise.resolve(IMG) : getJSON('data/images.json', 'images').then(function (j) { IMG = j.images; return IMG; }).catch(function () { IMG = {}; return IMG; }); }
  function figure(key) {
    var m = key && IMG && IMG[key]; if (!m || !/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(m.url || '')) return null;
    var img = el('img', { src: m.url, alt: m.alt || '', loading: 'lazy', decoding: 'async' });
    if (m.w && m.h) { img.setAttribute('width', m.w); img.setAttribute('height', m.h); }
    var cap = el('figcaption', {}, ['Photo: ' + (m.credit || 'see source') + ' · ']);
    if (/^https:\/\//.test(m.license_url || '')) cap.appendChild(link(m.license, m.license_url)); else cap.appendChild(document.createTextNode(m.license || ''));
    cap.appendChild(document.createTextNode(' · ')); cap.appendChild(link('Wikimedia Commons', m.page));
    var f = el('figure', {}, [img, cap]);
    img.addEventListener('error', function () { if (f.parentNode) f.parentNode.removeChild(f); nudge(); });
    img.addEventListener('load', function () { nudge(); });
    return f;
  }
  function dayIndex() { return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5); }
  function topParam(name) { try { var m = new RegExp('[?&]' + name + '=([^&#]+)').exec(window.top.location.search); return m ? decodeURIComponent(m[1]) : ''; } catch (e) { return ''; } }
  function shortDate(s) { var d = new Date(s + 'T12:00'); return isNaN(d) ? '' : MON[d.getMonth()] + ' ' + d.getDate() + (d.getFullYear() !== now.getFullYear() ? ', ' + d.getFullYear() : ''); }
  function ics(e) {
    function esc(x) { return String(x || '').replace(/([,;\\])/g, '\\$1').replace(/\r?\n/g, '\\n'); }
    var d = e.d.replace(/-/g, ''), z = now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NatiNotes//Events//EN', 'BEGIN:VEVENT', 'UID:' + d + '-' + e.n.replace(/\W+/g, '').slice(0, 30) + '@natinotes.com', 'DTSTAMP:' + z];
    if (/^\d\d:\d\d$/.test(e.st || '')) { L.push('DTSTART;TZID=America/New_York:' + d + 'T' + e.st.replace(':', '') + '00'); if (/^\d\d:\d\d$/.test(e.en || '')) L.push('DTEND;TZID=America/New_York:' + d + 'T' + e.en.replace(':', '') + '00'); }
    else L.push('DTSTART;VALUE=DATE:' + d);
    L.push('SUMMARY:' + esc(e.n), 'LOCATION:' + esc(e.w + (e.ad ? ', ' + e.ad : '')), 'DESCRIPTION:' + esc('Price: ' + e.c + '. Details can change. Check with the organizer: ' + e.u + ' (listed by NatiNotes)'), 'URL:' + e.u, 'END:VEVENT', 'END:VCALENDAR');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(L.join('\r\n'));
  }
  /* Freshness is judged per source, from each listing's own checked date. A feed paused on purpose (data.feeds,
     state "paused") gets a plain note only where its listings are shown; it never marks hand-checked listings as old.
     The yellow warning is kept for real trouble: a feed that should be refreshing and is not, hand-checked listings
     nobody has re-read for more than 10 days, or data served from this browser's saved copy. */
  function vRange(rows) {
    var v = rows.map(function (e) { return e.v; }).filter(Boolean).sort(); if (!v.length) return '';
    var a = shortDate(v[0]), b = shortDate(v[v.length - 1]); return a === b ? a : a + ' to ' + b;
  }
  function status(root, data, rows) {
    var bits = [];
    function warn(t) { bits.push(el('div', { cls: 'warn', role: 'status', text: t })); }
    if (data._fromCache) warn('We could not reach our data just now. Showing the last copy this browser saved.');
    if (Array.isArray(data.events)) {
      rows = (rows || data.events).filter(function (e) { return !over(e); });
      var paused = {}, seen = {}; (data.feeds || []).forEach(function (f) { if (f.state === 'paused') paused[f.org] = f; });
      var feed = rows.filter(function (e) { return e.s === 'feed'; }), hand = rows.filter(function (e) { return e.s !== 'feed'; });
      if (feed.some(function (e) { return !paused[e.org]; }) && data.stale_after && new Date(data.stale_after) < now)
        warn('Listings collected from organizers’ calendars were last refreshed ' + ago(data.generated_at) + ' and may be out of date. Every listing shows the date we last checked it.');
      feed.forEach(function (e) {
        var f = paused[e.org]; if (!f || seen[e.org]) return; seen[e.org] = 1;
        bits.push(el('div', { cls: 'note', role: 'note', text: e.org + ' listings were last collected ' + shortDate(String(f.last_collected).slice(0, 10)) + '. Automatic collection is paused, so they stay as they were until they finish. Each one shows the date we checked it.' }));
      });
      var hv = hand.map(function (e) { return e.v; }).filter(Boolean).sort(), newest = hv[hv.length - 1];
      if (newest && (now - new Date(newest + 'T12:00')) / 864e5 > 10) warn('These listings were last checked ' + shortDate(newest) + ' and may be out of date. Check the source before you go.');
    } else if (data.stale_after && new Date(data.stale_after) < now) warn('This list was last checked ' + ago(data.generated_at) + ' and may be out of date.');
    bits.forEach(function (b) { root.appendChild(b); });
  }

  /* ---------- pieces ---------- */
  function eventRow(e, cal) {
    var cost = el('span', { cls: 'cost' });
    if (e.p === 0) { cost.appendChild(el('span', { cls: 'free', text: 'FREE' })); cost.appendChild(document.createTextNode(' ' + e.c.replace(/^Free( admission| to enter)?;?\s*/i, ''))); }
    else cost.textContent = e.c;
    var what = el('span', { cls: 'what' }, [e.x ? el('span', { cls: 'x', text: e.x === 'postponed' ? 'Postponed' : 'Cancelled' }) : null, el('b', {}, [link(e.n, e.u)]), el('span', { text: e.w + (e.more ? ' · ' + e.more : '') })]);
    if (cal && e.v && shortDate(e.v)) what.appendChild(el('span', { cls: 'chk', text: 'Checked ' + shortDate(e.v) }));
    if (cal && !e.x) { var a = el('a', { cls: 'cal', href: ics(e), download: e.n.replace(/[^A-Za-z0-9]+/g, '-').slice(0, 40) + '.ics', text: 'Add to calendar' }); a.setAttribute('aria-label', 'Add to calendar: ' + e.n); what.appendChild(a); }
    return el('li', e.x ? { cls: 'off' } : {}, [el('span', { cls: 'when', text: e.t }), what, cost]);
  }
  function okey(e) { return (e.org || ((e.u || '').match(/\/\/(?:www\.)?([^\/]+)/) || [])[1] || '').toLowerCase(); }
  function feature(rows, n) {
    var pool = rows.filter(function (e) { return !e.x; }).sort(function (a, b) { return ((b.k || 50) - (a.k || 50)) || (a.d < b.d ? -1 : a.d > b.d ? 1 : 0); }), chosen = [];
    for (var relax = 0; relax < 4 && chosen.length < n; relax++) {
      var O = {}, G = {}, A = {};
      chosen.forEach(function (e) { O[okey(e)] = (O[okey(e)] || 0) + 1; G[e.g] = (G[e.g] || 0) + 1; A[e.a] = (A[e.a] || 0) + 1; });
      pool.forEach(function (e) {
        if (chosen.length >= n || chosen.indexOf(e) > -1) return;
        var o = okey(e);
        if ((O[o] || 0) >= 1 + relax || (e.g && (G[e.g] || 0) >= 2 + relax) || (A[e.a] || 0) >= 3 + relax) return;
        chosen.push(e); O[o] = (O[o] || 0) + 1; G[e.g] = (G[e.g] || 0) + 1; A[e.a] = (A[e.a] || 0) + 1;
      });
    }
    return chosen.sort(function (a, b) { var x = a.d + (a.st || '99:99'), y = b.d + (b.st || '99:99'); return x < y ? -1 : x > y ? 1 : 0; });
  }
  function eventList(ul, rows, emptyText, cal) {
    ul.innerHTML = ''; var last = '';
    rows.forEach(function (e) { if (e.d !== last) { ul.appendChild(el('li', { cls: 'day', text: dayLabel(e.d) })); last = e.d; } ul.appendChild(eventRow(e, cal)); });
    if (!rows.length) ul.appendChild(el('li', { cls: 'empty', text: emptyText }));
  }
  function freshLine(data, extra) {
    var live = Array.isArray(data.events) ? data.events.filter(function (e) { return !over(e); }) : [], r = vRange(live);
    return el('div', { cls: 'fresh k' }, [el('span', { text: (r ? 'Listings checked ' + r : 'Checked ' + ago(data.generated_at)) + (extra ? ' · ' + extra : '') }), el('span', { text: 'Unknown times and prices are marked, never guessed. Check the source before you go.' })]);
  }
  function freeItems(data, max) {
    var ul = el('ul', { cls: 'led' });
    var rows = data.events.filter(function (e) { return e.p === 0 && !over(e); }).slice(0, max);
    rows.forEach(function (e) { ul.appendChild(el('li', {}, [el('b', { text: e.n + '. ' }), dayLabel(e.d) + ', ' + e.t.replace(/\.$/, '') + '. ' + e.w + '. ', link('Source', e.u, 'k')])); });
    if (!rows.length) ul.appendChild(el('li', { text: 'No free events on the calendar right now. The places below are free every day.' }));
    return ul;
  }
  function placeMeta(p) { return [p.hours, p.park, p.note].filter(Boolean).join(' '); }
  function freeCards(places, kind) {
    var ul = el('ul', { cls: 'cards' });
    places.filter(function (p) { return !kind || p.cat === kind; }).forEach(function (p) {
      ul.appendChild(el('li', {}, [figure(p.img), el('span', { cls: 'where', text: p.cat + ' · ' + p.area }), el('b', {}, [link(p.n, p.u)]), el('p', { text: p.c }), el('p', { cls: 'k', style: 'text-transform:none;letter-spacing:0;font-size:12.5px', text: placeMeta(p) }), el('span', { cls: 'k', text: 'Checked ' + shortDate(p.v) })]));
    });
    return ul;
  }
  function freeFeature(places) {
    var withPic = places.filter(function (p) { return p.img && IMG && IMG[p.img]; }), pool = withPic.length ? withPic : places;
    if (!pool.length) return null;
    var p = pool[dayIndex() % pool.length];
    return el('div', { cls: 'feat' }, [figure(p.img), el('div', {}, [el('span', { cls: 'where', text: 'Free any day · ' + p.area }), el('b', {}, [link(p.n, p.u)]), p.c])]);
  }
  var ST = { announced: 'Announced', under_construction: 'Under construction', opening_soon: 'Opening soon', opened: 'Now open', closing: 'Closing', closed: 'Closed', proposed: 'Proposed', delayed: 'Delayed', cancelled: 'Cancelled' };
  function openingRows(data) {
    var order = ['opening_soon', 'under_construction', 'announced', 'proposed', 'delayed', 'opened', 'closing', 'closed', 'cancelled'];
    function age(s) { return s ? (now - new Date(s + 'T12:00')) / 864e5 : 0; }
    return data.openings.filter(function (o) { return !((o.status === 'opened' && age(o.opened_on) > 60) || ((o.status === 'closed' || o.status === 'cancelled') && age(o.verified) > 45)); })
      .sort(function (a, b) { return order.indexOf(a.status) - order.indexOf(b.status); });
  }
  function openingItem(o) {
    var when = o.status === 'opened' ? (o.opened_on ? 'Opened ' + shortDate(o.opened_on) + '. ' : '') : o.expected_opening ? 'Expected: ' + o.expected_opening + '. ' : (/announced|opening_soon|under_construction/.test(o.status) ? 'No date yet. ' : '');
    return el('li', {}, [el('span', { cls: 'st ' + o.status, text: ST[o.status] || o.status }), el('b', { text: o.name }), ', ' + o.place + '. ' + (o.what ? o.what + ' ' : '') + when, link(o.source.name, o.source.url, 'k'), o.verified ? el('span', { cls: 'k', text: ' · checked ' + shortDate(o.verified) }) : null]);
  }
  function openingList(data, max, pick) {
    var rows = openingRows(data); if (pick) rows = rows.filter(pick); if (max) rows = rows.slice(0, max);
    var ul = el('ul', { cls: 'led' }); rows.forEach(function (o) { ul.appendChild(openingItem(o)); });
    if (!rows.length) ul.appendChild(el('li', { text: 'Nothing here right now.' }));
    return ul;
  }
  function rabbit(root, data, opts) {
    opts = opts || {};
    var ALL = data.discoveries.filter(function (d) { return (d.uses || []).indexOf('rabbit-hole') > -1; }), R = ALL;
    var KEY = 'nn-rh-seen', seen = [];
    try { seen = JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch (e) { /* ignore */ }
    var k = el('span', { cls: 'k', text: 'Cincinnati Rabbit Hole' }), t = el('h3', { text: '' }), d = el('p', {}), s = el('span', { cls: 'k' }), fig = el('div', {}), share = el('span', { cls: 'k' });
    var btn = el('button', { type: 'button', text: 'Show me another' }), box = el('div', { cls: 'hole' });
    function pick() {
      var left = R.filter(function (r) { return seen.indexOf(r.id) < 0; });
      if (!left.length) { var last = seen[seen.length - 1]; seen = []; left = R.filter(function (r) { return r.id !== last; }); if (!left.length) left = R; }
      return left[Math.floor(Math.random() * left.length)];
    }
    function show(r, label) {
      r = r || pick(); if (seen.indexOf(r.id) < 0) seen.push(r.id);
      try { sessionStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) { /* ignore */ }
      k.textContent = (label || 'Cincinnati Rabbit Hole') + ' · ' + r.category + ' · ' + (r.when_display || r.when);
      t.textContent = r.title; d.textContent = r.description; s.innerHTML = ''; s.appendChild(document.createTextNode(r.sources.length > 1 ? 'Sources: ' : 'Source: '));
      r.sources.forEach(function (x, i) { if (i) s.appendChild(document.createTextNode(' · ')); var a = link(x.name || 'Read the source', x.url); a.setAttribute('aria-label', (x.name || 'Source') + ', source for: ' + r.title); s.appendChild(a); });
      if (/folklore|alleged/.test(r.claim_type || '')) s.appendChild(document.createTextNode(' · includes a story told, not proven'));
      fig.innerHTML = ''; var f = figure(r.img); if (f) fig.appendChild(f); fig.style.display = f ? '' : 'none'; box.className = 'hole' + (f ? ' pic' : '');
      share.innerHTML = ''; share.appendChild(link('Link to this story', SITE + '/rabbit-hole?d=' + encodeURIComponent(r.id)));
      nudge();
    }
    btn.addEventListener('click', function () { show(); });
    var acts = el('div', { cls: 'acts' }, [btn]);
    if (opts.filters) {
      var cats = []; ALL.forEach(function (r) { if (cats.indexOf(r.category) < 0) cats.push(r.category); }); cats.sort();
      var sel = el('select', { 'aria-label': 'Topic' }, [el('option', { value: '', text: 'Every topic' })].concat(cats.map(function (c) { return el('option', { value: c, text: c.charAt(0).toUpperCase() + c.slice(1) }); })));
      sel.addEventListener('change', function () { R = sel.value ? ALL.filter(function (r) { return r.category === sel.value; }) : ALL; seen = []; show(); });
      acts.appendChild(sel);
    }
    acts.appendChild(share);
    box.appendChild(fig); box.appendChild(el('div', {}, [k, el('div', { 'aria-live': 'polite' }, [t, d]), s, acts])); root.appendChild(box);
    if (!ALL.length) { t.textContent = 'The Rabbit Hole is empty for the moment.'; return; }
    var want = opts.id && ALL.filter(function (r) { return r.id === opts.id; })[0];
    if (want) show(want); else if (opts.daily) { var pics = ALL.filter(function (r) { return r.img && IMG && IMG[r.img]; }), pool = pics.length ? pics : ALL; show(pool[dayIndex() % pool.length], 'Today’s discovery'); } else show();
  }
  function onThisDay(root, data, opts) {
    opts = opts || {};
    var md = pad(now.getMonth() + 1) + '-' + pad(now.getDate()), nice = MON[now.getMonth()] + ' ' + now.getDate();
    var hit = data.discoveries.filter(function (r) { return r.month_day === md; })[0];
    if (!hit && opts.home) return false;
    if (hit) {
      root.appendChild(el('div', { cls: 'head' }, [el('h2', { text: 'On this day' }), el('span', { cls: 'k', text: 'It happened on ' + nice })]));
      root.appendChild(el('div', { cls: 'otd' }, [el('div', { cls: 'date', text: nice }), el('div', {}, [el('h3', { text: hit.title }), el('p', { text: hit.description }), el('span', { cls: 'k' }, [link(hit.sources[0].name || 'Source', hit.sources[0].url), ' · ' + (hit.when_display || hit.when)])])]));
      return true;
    }
    root.appendChild(el('div', { cls: 'head' }, [el('h2', { text: 'On this day' }), el('span', { cls: 'k', text: 'No verified entry for ' + nice + ' yet' })]));
    root.appendChild(el('p', { text: 'We only print dates we can source, and our calendar is still filling in. Nothing in the files happened on ' + nice + ', so here is a story from another day instead.' }));
    var o = data.discoveries[dayIndex() % data.discoveries.length];
    if (o) root.appendChild(el('div', { cls: 'otd' }, [el('div', { cls: 'k', text: 'From the files · not today’s date' }), el('div', {}, [el('h3', { text: o.title }), el('p', { text: o.description }), el('span', { cls: 'k' }, [link(o.sources[0].name || 'Source', o.sources[0].url), ' · ' + (o.when_display || o.when)])])]));
    return true;
  }
  function section(id, kids) { return el('section', { cls: 'sec', id: id }, kids); }

  /* ---------- views ---------- */
  var VIEWS = {
    'home-top': function (root) {
      return Promise.all([getJSON('data/home.json'), getJSON('data/events.json', 'events'), images()]).then(function (r) {
        var h = r[0], ev = r[1], strip = h.strip || {};
        var left = Math.ceil((new Date((strip.lights_until || '2000-01-01') + 'T23:59') - now) / 864e5);
        root.appendChild(el('div', { cls: 'top k' }, [el('span', { text: now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) }),
          el('span', { text: weatherLine(strip, h.updated) }), el('span', { text: left > 0 ? left + ' nights of zoo lights left' : '' })]));
        root.appendChild(el('div', { cls: 'flag' }, [el('p', { cls: 'name' }, ['Nati', el('span', { text: 'Notes' })]),
          el('p', { cls: 'tag' }, ['There’s more to the Nati.', el('small', { text: 'News, things to do and local curiosities from across Greater Cincinnati. Updated through the week, with one good email on Thursdays.' }), link('Get the Thursday email, free →', SITE + '/subscribe', 'sub')])]));
        var L = h.lead, body = el('div', {}, [el('span', { cls: 'k' }, [el('span', { cls: 'hl', text: L.kicker }), ' · ' + L.where + ' · ' + L.date]), el('h3', { text: L.title })]);
        var lf = figure(L.img); if (lf) body.appendChild(lf);
        body.appendChild(el('p', { text: L.body[0] }));
        if (L.numbers) body.appendChild(el('div', { cls: 'math', 'aria-label': 'The numbers' }, L.numbers.map(function (n) { return el('div', {}, [el('b', { text: n[0] }), el('span', { text: n[1] })]); })));
        L.body.slice(1).forEach(function (p) { body.appendChild(el('p', { text: p })); });
        var src = el('p', { cls: 'k' }, ['Sources: ']); L.sources.forEach(function (s, i) { if (i) src.appendChild(document.createTextNode(' · ')); src.appendChild(link(s[0], s[1])); }); body.appendChild(src);
        var rail = el('ul', {}); h.rail.forEach(function (x) { rail.appendChild(el('li', {}, [el('span', { cls: 'where', text: x[0] }), el('b', { text: x[1] }), x[2] ? x[2] + ' ' : '', link(x[3], x[4], 'k')])); });
        root.appendChild(el('section', { cls: 'lead', 'aria-label': 'Around the Nati' }, [body, el('aside', { cls: 'rail', 'aria-label': 'Also this week' }, [el('span', { cls: 'k', text: 'Also this week' }), rail])]));
        if (h.updated) root.insertBefore(el('p', { cls: 'k', style: 'margin:-18px 0 22px', text: 'Front page updated ' + ago(h.updated) }), null);
        var live = ev.events.filter(function (e) { return !over(e); }), pickRows = live.filter(function (e) { return weekend(e, 0); });
        if (pickRows.length < 3) { var horizon = iso(new Date(now.getTime() + 8 * 864e5)); pickRows = live.filter(function (e) { return e.d <= horizon; }); if (pickRows.length < 3) pickRows = live; }
        var picks = feature(pickRows, 6), ul = el('ul', { cls: 'ev' }); eventList(ul, picks, 'Nothing on the calendar right now. New listings arrive through the week.');
        var sec = section('events', [el('div', { cls: 'head' }, [el('h2', { text: 'What’s on' }), el('span', { cls: 'k', text: picks.length ? 'Our picks · checked ' + vRange(picks) : '' })])]);
        status(sec, ev, picks); sec.appendChild(ul); sec.appendChild(link('All ' + live.length + ' events, with filters →', SITE + '/events', 'more')); root.appendChild(sec);
      });
    },
    'home-more': function (root) {
      return Promise.all([getJSON('data/events.json', 'events'), getJSON('data/openings.json', 'openings'), getJSON('data/discoveries.json', 'discoveries'), getJSON('data/free.json', 'places').catch(function () { return { places: [] }; }), images()]).then(function (r) {
        var free = section('free', [el('div', { cls: 'head' }, [el('h2', { text: 'Cincy for $0' }), el('span', { cls: 'k', text: 'No ticket, no catch' })]), freeFeature(r[3].places), freeItems(r[0], 3), link('Everything free →', SITE + '/cincy-for-0', 'more')]);
        var soon = section('soon', [el('div', { cls: 'head' }, [el('h2', { text: 'Coming soon' }), el('span', { cls: 'k', text: 'Checked ' + ago(r[1].generated_at) })]), openingList(r[1], 6), link('The full tracker →', SITE + '/coming-soon', 'more')]);
        root.appendChild(el('div', { cls: 'two' }, [free, soon]));
        var rh = el('section', { cls: 'sec', id: 'rabbit', style: 'border-top:0;padding-top:0' }); rabbit(rh, r[2], { daily: true }); rh.appendChild(link('Into the Rabbit Hole →', SITE + '/rabbit-hole', 'more')); root.appendChild(rh);
        var otd = section('otd', []); if (onThisDay(otd, r[2], { home: true })) root.appendChild(otd);
      });
    },
    events: function (root) {
      return getJSON('data/events.json', 'events').then(function (data) {
        var live = data.events.filter(function (e) { return !over(e); }), area = '';
        var f = live.some(function (e) { return (e.k || 50) >= 60 && !e.x; }) ? 'top' : 'all';
        var ul = el('ul', { cls: 'ev', 'aria-live': 'polite' }), count = el('span', {}), why = el('p', { cls: 'k why' });
        var filters = [['top', 'Top picks'], ['all', 'Everything'], ['today', 'Today'], ['wknd', 'This weekend'], ['next', 'Next weekend'], ['free', 'Free'], ['kids', 'Bring the kids']];
        var ctl = el('div', { cls: 'ctl', role: 'group', 'aria-label': 'Filter events' });
        function draw() {
          var rows = live.filter(function (e) { return (!area || e.a === area) && (f === 'all' || (f === 'top' && (e.k || 50) >= 60 && !e.x) || (f === 'today' && e.d === today) || (f === 'wknd' && weekend(e, 0)) || (f === 'next' && weekend(e, 7)) || (f === 'free' && e.p === 0) || (f === 'kids' && e.f)); });
          eventList(ul, rows, 'Nothing matches right now. Try another day or area.', true);
          count.textContent = rows.length + ' of ' + live.length + ' events';
          why.textContent = f === 'top' ? 'Our favorite things happening around the Nati. Explore Everything for the full calendar. No paid listings.' : f === 'all' ? 'Everything: every listing we have checked, in date order.' : '';
        }
        filters.forEach(function (x) {
          var b = el('button', { type: 'button', 'aria-pressed': x[0] === f ? 'true' : 'false', text: x[1] });
          b.addEventListener('click', function () { f = x[0]; Array.prototype.forEach.call(ctl.querySelectorAll('button'), function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); draw(); });
          ctl.appendChild(b);
        });
        var sel = el('select', { id: 'nn-area', 'aria-label': 'Area' }, [['', 'Everywhere'], ['core', 'Downtown and OTR'], ['hoods', 'City neighborhoods'], ['burbs', 'Hamilton County suburbs'], ['outer', 'Butler, Warren and Clermont'], ['nky', 'Northern Kentucky'], ['ind', 'Southeast Indiana']].filter(function (o) { return !o[0] || live.some(function (e) { return e.a === o[0]; }); }).map(function (o) { return el('option', { value: o[0], text: o[1] + ' (' + (o[0] ? live.filter(function (e) { return e.a === o[0]; }).length : live.length) + ')' }); }));
        sel.addEventListener('change', function () { area = sel.value; draw(); }); ctl.appendChild(sel);
        var sec = section('events', [el('div', { cls: 'head' }, [el('h2', { text: 'What’s on' }), el('span', { cls: 'k' }, [count])])]);
        status(sec, data, live); sec.appendChild(ctl); sec.appendChild(why); sec.appendChild(ul);
        (data.also || []).forEach(function (x) { if (!x.count) return; sec.appendChild(el('p', { cls: 'k' }, ['Plus ' + x.count + ' more programs at ' + x.name + '. ', x.url ? link('See its full calendar', x.url) : null])); });
        var byCo = {}; live.forEach(function (e) { if (e.co) byCo[e.co] = (byCo[e.co] || 0) + 1; });
        var coLine = Object.keys(byCo).sort(function (a, b) { return byCo[b] - byCo[a] || (a < b ? -1 : 1); }).map(function (c) { return c + ' ' + byCo[c]; }).join(' · ');
        if (coLine) sec.appendChild(el('p', { cls: 'k counties', text: 'By county: ' + coLine }));
        sec.appendChild(freshLine(data)); root.appendChild(sec); draw();
        if ((data.ongoing || []).length) {
          var og = el('ul', { cls: 'led' });
          data.ongoing.forEach(function (o) { if (o.until && new Date(o.until + 'T23:59') < now) return; var u = o.until ? new Date(o.until + 'T12:00') : null; og.appendChild(el('li', {}, [el('b', {}, [link(o.n, o.u)]), '. ' + o.w + '. ' + (u ? 'Through ' + MON[u.getMonth()] + ' ' + u.getDate() + '. ' : '') + o.c + '.'])); });
          root.appendChild(section('season', [el('div', { cls: 'head' }, [el('h2', { text: 'All season' }), el('span', { cls: 'k', text: 'Lights and markets' })]), og]));
        }
      });
    },
    free: function (root) {
      return Promise.all([getJSON('data/events.json', 'events'), getJSON('data/free.json', 'places'), images()]).then(function (r) {
        var data = r[0], places = r[1].places;
        var sec = section('free', [el('div', { cls: 'head' }, [el('h2', { text: 'Free on the calendar' }), el('span', { cls: 'k', text: 'No ticket, no catch' })])]);
        status(sec, data, data.events.filter(function (e) { return e.p === 0; })); sec.appendChild(freeItems(data, 50)); sec.appendChild(freshLine(data, '"Free" means no purchase, membership or admission required')); root.appendChild(sec);
        var kinds = []; places.forEach(function (p) { if (kinds.indexOf(p.cat) < 0) kinds.push(p.cat); }); kinds.sort();
        var holder = el('div', { 'aria-live': 'polite' }), count = el('span', { cls: 'k' }), ctl = el('div', { cls: 'ctl', role: 'group', 'aria-label': 'Filter free places' });
        function draw(kind) { holder.innerHTML = ''; holder.appendChild(freeCards(places, kind)); count.textContent = places.filter(function (p) { return !kind || p.cat === kind; }).length + ' places'; nudge(); }
        [''].concat(kinds).forEach(function (kd) {
          var b = el('button', { type: 'button', 'aria-pressed': kd === '' ? 'true' : 'false', text: kd || 'Everything' });
          b.addEventListener('click', function () { Array.prototype.forEach.call(ctl.querySelectorAll('button'), function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); draw(kd); });
          ctl.appendChild(b);
        });
        var sec2 = section('free-always', [el('div', { cls: 'head' }, [el('h2', { text: 'Free any day' }), count]), ctl, holder, el('p', { cls: 'k', style: 'margin-top:14px;text-transform:none;letter-spacing:0', text: 'Hours and parking rules change. Each place links to its own page; check it before you go. Checked ' + shortDate(r[1].updated) + '.' })]);
        root.appendChild(sec2); draw('');
      });
    },
    soon: function (root) {
      return getJSON('data/openings.json', 'openings').then(function (data) {
        var sec = section('soon', [el('div', { cls: 'head' }, [el('h2', { text: 'On the way' }), el('span', { cls: 'k', text: 'Checked ' + ago(data.generated_at) })])]);
        status(sec, data); sec.appendChild(openingList(data, 0, function (o) { return /opening_soon|under_construction|announced|proposed|delayed/.test(o.status); }));
        sec.appendChild(el('p', { cls: 'k', style: 'margin-top:10px', text: '"Announced" means the business or owner said so publicly. Permits and rumors are not listed.' })); root.appendChild(sec);
        root.appendChild(section('opened', [el('div', { cls: 'head' }, [el('h2', { text: 'Now open' }), el('span', { cls: 'k', text: 'Kept here for 60 days' })]), openingList(data, 0, function (o) { return o.status === 'opened'; })]));
        var bye = openingRows(data).filter(function (o) { return /closing|closed|cancelled/.test(o.status); });
        if (bye.length) root.appendChild(section('closing', [el('div', { cls: 'head' }, [el('h2', { text: 'Saying goodbye' }), el('span', { cls: 'k', text: 'Closings and cancellations' })]), openingList(data, 0, function (o) { return /closing|closed|cancelled/.test(o.status); })]));
      });
    },
    /* Plan My Saturday: a morning, an afternoon and an evening from checked listings. Nothing is invented: every stop is a
       record in events.json or free.json with its source link, and a slot with nothing suitable says so. */
    saturday: function (root) {
      return Promise.all([getJSON('data/events.json', 'events'), getJSON('data/free.json', 'places').catch(function () { return { places: [] }; })]).then(function (r) {
        var data = r[0], places = r[1].places || [];
        var AREAS = [['', 'Anywhere'], ['core', 'Downtown and OTR'], ['hoods', 'City neighborhoods'], ['burbs', 'Hamilton County suburbs'], ['outer', 'Butler, Warren and Clermont'], ['nky', 'Northern Kentucky'], ['ind', 'Southeast Indiana']];
        var SLOTS = [['Morning', '00:00', '12:00'], ['Afternoon', '12:00', '17:00'], ['Evening', '17:00', '24:00']];
        function zone(e) { return /core|hoods|burbs/.test(e.a) ? 'cin' : e.a === 'outer' ? 'co:' + e.co : e.a; }
        /* Only listings with a stated start time and a checked date, not finished, not cancelled. */
        var ok = data.events.filter(function (e) { return !over(e) && !e.x && e.st && e.v; });
        var sats = [], d = new Date(now.getTime()); d.setHours(12, 0, 0, 0); while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
        for (var i = 0; i < 4; i++) { var s = iso(d); if (ok.some(function (e) { return e.d === s; })) sats.push(s); d.setDate(d.getDate() + 7); }
        var st = { day: sats[0] || '', area: '', free: false, skip: [0, 0, 0] };
        var sec = section('saturday', [el('div', { cls: 'head' }, [el('h2', { text: 'Plan My Saturday' }), el('span', { cls: 'k', text: 'Three stops · swap any of them' })])]);
        status(sec, data);
        if (!sats.length) { sec.appendChild(el('p', { cls: 'empty', text: 'No Saturday listings are checked yet. New ones arrive through the week.' })); sec.appendChild(link('See all events →', SITE + '/events', 'more')); root.appendChild(sec); return; }
        var days = el('div', { cls: 'ctl', role: 'group', 'aria-label': 'Which Saturday' }), ctl = el('div', { cls: 'ctl' }), plan = el('ol', { cls: 'plan', 'aria-live': 'polite' }), msg = el('p', { cls: 'k' });
        function ends(e) { if (e.en) return e.en; var t = e.st.split(':'), m = +t[0] * 60 + +t[1] + 90; return pad(Math.min(23, Math.floor(m / 60))) + ':' + pad(m % 60); } /* no end time given: allow 90 minutes */
        function key(n) { return n.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
        function pool(i, anchor, after, used) {
          var sl = SLOTS[i]; used = used || {};
          var evs = ok.filter(function (e) { return e.d === st.day && e.st >= sl[1] && e.st < sl[2] && (!after || e.st >= after) && !used[key(e.n)] && (!st.area || e.a === st.area) && (!st.free || e.p === 0); })
            .sort(function (a, b) { return (anchor ? (zone(b) === anchor) - (zone(a) === anchor) : 0) || (b.k || 0) - (a.k || 0); }).map(function (e) { return { e: e }; });
          /* Free places fill daytime gaps in the city only; ones tied to other weekdays are left out. */
          var pl = i < 2 && (!st.area || st.area === 'core' || st.area === 'hoods') && (!anchor || anchor === 'cin') ? places.filter(function (p) { return /Saturday|daily|seven days/i.test(p.hours || '') && !/Final Friday|Sundays and Mondays|Monday through Friday/.test(p.c + ' ' + p.hours) && !/Covington|Newport|Citywide/.test(p.area) && !Object.keys(used).some(function (u) { return u.indexOf(key(p.n)) === 0; }); }).map(function (p) { return { p: p }; }) : [];
          if (i === 1) pl.reverse();
          return evs.concat(pl);
        }
        function draw(focusSlot) {
          plan.innerHTML = ''; var anchor = '', shown = 0, after = '', used = {}, md = st.day.slice(5), holiday = md >= '12-24' || md <= '01-02', pools = [0, 1, 2].map(function (i) { return pool(i, ''); });
          /* The best-scored stop of the day sets the part of town; the other slots prefer the same one. */
          var best = null; pools.forEach(function (pl, i) { var o = pl.length ? pl[st.skip[i] % pl.length] : null; if (o && o.e && (!best || (o.e.k || 0) > (best.k || 0))) best = o.e; });
          if (best && !st.area) anchor = zone(best);
          [0, 1, 2].forEach(function (i) {
            var opts = pool(i, anchor, after, used), name = SLOTS[i][0], li = el('li', {}); li.setAttribute('data-slot', i);
            if (!opts.length) { li.className = 'gap'; li.appendChild(el('span', { cls: 'k', text: name })); li.appendChild(el('span', { text: 'Nothing checked for this part of the day yet. We would rather leave a gap than guess.' })); plan.appendChild(li); return; }
            var o = opts[st.skip[i] % opts.length]; shown++;
            if (o.e) {
              var e = o.e, far = anchor && zone(e) !== anchor; after = ends(e); used[key(e.n)] = 1; used[key(e.w)] = 1;
              li.appendChild(el('span', { cls: 'k', text: name + ' · ' + e.t })); li.appendChild(el('b', {}, [link(e.n, e.u)]));
              li.appendChild(el('span', { text: e.w + (e.co ? ' (' + e.co + ' County)' : '') }));
              var cost = el('span', { cls: 'cost' }); if (e.p === 0) { cost.appendChild(el('span', { cls: 'free', text: 'FREE' })); cost.appendChild(document.createTextNode(' ' + e.c.replace(/^Free( admission| to enter)?;?\s*/i, ''))); } else cost.textContent = e.c; li.appendChild(cost);
              li.appendChild(el('span', { cls: 'chk', text: 'Checked ' + shortDate(e.v) + (far ? ' · In a different part of town from your other stops' : '') }));
            } else {
              var p = o.p; used[key(p.n)] = 1; li.appendChild(el('span', { cls: 'k', text: name + ' · free place, go when you like' })); li.appendChild(el('b', {}, [link(p.n, p.u)]));
              li.appendChild(el('span', { text: p.area })); li.appendChild(el('span', { text: p.c + ' ' + p.hours + (p.note ? ' ' + p.note : '') + (holiday ? ' Holiday week: hours may differ, so check before you go.' : '') }));
              li.appendChild(el('span', { cls: 'chk', text: 'Checked ' + shortDate(p.v) }));
            }
            if (opts.length > 1) { var b = el('button', { type: 'button', cls: 'swap', text: 'Swap this stop' }); b.setAttribute('aria-label', 'Swap the ' + name.toLowerCase() + ' stop'); b.addEventListener('click', function () { st.skip[i]++; draw(i); }); li.appendChild(b); }
            plan.appendChild(li);
          });
          msg.textContent = shown < 2 ? 'Not enough checked listings fit that choice for a full day. Try Anywhere, or another Saturday.' : '';
          if (focusSlot != null) { var fl = plan.querySelector('li[data-slot="' + focusSlot + '"]'), ft = fl && (fl.querySelector('.swap') || fl.querySelector('a')); if (ft) ft.focus(); }
          nudge();
        }
        sats.forEach(function (s) {
          var b = el('button', { type: 'button', 'aria-pressed': s === st.day ? 'true' : 'false', text: 'Sat., ' + shortDate(s) });
          b.addEventListener('click', function () { st.day = s; st.skip = [0, 0, 0]; Array.prototype.forEach.call(days.querySelectorAll('button'), function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); draw(); }); days.appendChild(b);
        });
        var sel = el('select', { id: 'nn-sat-area', 'aria-label': 'Part of town' }, AREAS.filter(function (a) { return !a[0] || ok.some(function (e) { return e.a === a[0] && sats.indexOf(e.d) > -1; }); }).map(function (a) { return el('option', { value: a[0], text: a[1] }); }));
        sel.addEventListener('change', function () { st.area = sel.value; st.skip = [0, 0, 0]; draw(); }); ctl.appendChild(sel);
        var fb = el('button', { type: 'button', 'aria-pressed': 'false', text: 'Free stops only' }); fb.addEventListener('click', function () { st.free = !st.free; fb.setAttribute('aria-pressed', st.free ? 'true' : 'false'); st.skip = [0, 0, 0]; draw(); }); ctl.appendChild(fb);
        sec.appendChild(days); sec.appendChild(ctl); sec.appendChild(plan); sec.appendChild(msg);
        sec.appendChild(freshLine(data, 'Only listings with a stated time are used')); sec.appendChild(link('All events, with filters →', SITE + '/events', 'more')); root.appendChild(sec); draw();
      });
    },
    rabbit: function (root) { return Promise.all([getJSON('data/discoveries.json', 'discoveries'), images()]).then(function (r) { var data = r[0], s = el('section', { id: 'rabbit' }); status(s, data); rabbit(s, data, { filters: true, id: topParam('d') }); s.appendChild(el('p', { cls: 'k', style: 'margin-top:10px', text: data.discoveries.length + ' stories in the files. Each one is checked against the sources shown.' })); root.appendChild(s); }); },
    otd: function (root) { return getJSON('data/discoveries.json', 'discoveries').then(function (data) { var s = section('otd', []); status(s, data); onThisDay(s, data); root.appendChild(s); }); }
  };

  /* The host page sizes this frame to its content. Web fonts arrive late and change the height, so ask it to measure again. */
  function nudge() {
    function fire() { try { window.dispatchEvent(new Event('resize')); } catch (e) { /* ignore */ } }
    fire(); setTimeout(fire, 600); setTimeout(fire, 2000);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fire);
  }

  /* ---------- boot ---------- */
  function boot() {
    if (!document.getElementById('nn-css')) {
      document.head.appendChild(el('style', { id: 'nn-css', text: CSS }));
      document.head.appendChild(el('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=IBM+Plex+Mono:wght@400;600&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&display=swap' }));
    }
    Array.prototype.forEach.call(document.querySelectorAll('.nn-app:not([data-nn-ready])'), function (root) {
      root.setAttribute('data-nn-ready', '1'); root.classList.add('nn');
      var view = VIEWS[root.getAttribute('data-view')];
      var loading = el('p', { cls: 'empty', role: 'status', text: 'Loading…' }); root.appendChild(loading);
      if (!view) { loading.textContent = 'This section is not available.'; return; }
      view(root).then(function () { if (loading.parentNode) loading.parentNode.removeChild(loading); nudge(); }).catch(function () {
        loading.textContent = ''; loading.appendChild(document.createTextNode('We could not load this section. Please try again in a few minutes, or '));
        loading.appendChild(link('read the latest issue', SITE + '/archive')); loading.appendChild(document.createTextNode('.'));
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
