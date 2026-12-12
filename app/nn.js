/* NatiNotes site components. One file, no dependencies.
   Usage inside a Beehiiv HTML block:
     <div class="nn-app" data-view="events"></div>
     <script src=".../app/nn.js"></script>
   Views: home-top, home-more, events, free, soon, rabbit, otd */
(function () {
  'use strict';
  var RAW = 'https://raw.githubusercontent.com/jayvis513/natinotes-public-data/main/';
  var CDN = 'https://cdn.jsdelivr.net/gh/jayvis513/natinotes-public-data@main/';
  var SITE = 'https://natinotes.com';
  var MON = ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var now = new Date();

  var CSS = '' +
    '.nn{--paper:#f3f5f2;--ink:#14233b;--mute:#566273;--rule:#c5ccd1;--hot:#d94f00;--mark:#ffe45c;--panel:#fff;--good:#0b7a43;' +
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
    '.nn .where{font-family:var(--mono);font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--hot);display:block}' +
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
    '.nn .st{font-family:var(--mono);font-size:11px;text-transform:uppercase;letter-spacing:.05em;border:1px solid currentColor;padding:1px 6px;margin-right:7px;white-space:nowrap;color:var(--hot)}' +
    '.nn .st.opened{color:var(--good)}.nn .st.closing,.nn .st.closed{color:var(--mute)}' +
    '.nn .sub2{font-family:var(--display);font-stretch:80%;font-weight:700;text-transform:uppercase;font-size:14px;margin:16px 0 0;color:var(--mute)}' +
    '.nn .hole{background:#14233b;color:#f3f5f2;padding:26px;display:grid;grid-template-columns:1fr auto;gap:20px;align-items:center}' +
    '.nn .hole .k{color:#ffe45c}.nn .hole h3{font-family:var(--display);font-stretch:78%;font-weight:800;font-size:clamp(24px,3.4vw,34px);line-height:1.05;margin:8px 0}' +
    '.nn .hole p{font-size:18px;line-height:1.42;margin:0 0 10px;max-width:60ch}.nn .hole a{color:#f3f5f2}' +
    '.nn .hole button{font-family:var(--display);font-stretch:80%;font-weight:800;font-size:17px;text-transform:uppercase;background:#d94f00;color:#fff;border:0;border-radius:0;padding:16px 22px;min-height:52px;cursor:pointer;-webkit-appearance:none;appearance:none}' +
    '.nn .otd{display:grid;grid-template-columns:150px 1fr;gap:20px;align-items:start;padding-top:6px}' +
    '.nn .otd .date{font-family:var(--display);font-stretch:70%;font-weight:900;font-size:54px;line-height:.9;color:var(--hot)}.nn .otd h3{font-family:var(--display);font-stretch:80%;font-weight:800;font-size:24px;line-height:1.08;margin:0 0 6px}.nn .otd p{margin:0 0 8px;max-width:64ch}' +
    '.nn .fresh{display:flex;gap:6px 16px;flex-wrap:wrap;margin-top:10px}.nn .warn{background:var(--mark);color:#14233b;padding:8px 10px;font-family:var(--mono);font-size:13px;margin:8px 0}' +
    '@media(max-width:820px){.nn .lead{grid-template-columns:1fr;gap:18px}.nn .rail{border-left:0;padding-left:0;border-top:1px solid var(--rule);padding-top:14px}.nn .two{grid-template-columns:1fr;gap:0}}' +
    '@media(max-width:680px){.nn .ev li{grid-template-columns:1fr;gap:2px}.nn .ev .cost{text-align:left}.nn .hole{grid-template-columns:1fr;padding:22px 20px}.nn .otd{grid-template-columns:1fr;gap:6px}.nn .nav{flex-wrap:nowrap;overflow-x:auto;gap:18px}.nn .nav a{white-space:nowrap}}' +
    '@media(min-width:900px){.nn .nav{display:none}}' +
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

  /* ---------- data, with a last-known-good copy kept in the browser ---------- */
  function getJSON(path) {
    var key = 'nn:' + path;
    function tryUrl(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }); }
    return tryUrl(RAW + path).catch(function () { return tryUrl(CDN + path); }).then(function (j) {
      try { localStorage.setItem(key, JSON.stringify(j)); } catch (e) { /* storage unavailable */ }
      return j;
    }).catch(function (err) {
      var saved = null; try { saved = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { /* ignore */ }
      if (saved) { saved._fromCache = true; return saved; }
      throw err;
    });
  }
  function status(root, data) {
    var bits = [];
    if (data._fromCache) bits.push(el('div', { cls: 'warn', role: 'status', text: 'We could not reach our data just now. Showing the last copy this browser saved.' }));
    if (data.stale_after && new Date(data.stale_after) < now) bits.push(el('div', { cls: 'warn', role: 'status', text: 'This list was last checked ' + ago(data.generated_at) + ' and may be out of date.' }));
    bits.forEach(function (b) { root.appendChild(b); });
  }

  /* ---------- pieces ---------- */
  function eventRow(e) {
    var cost = el('span', { cls: 'cost' });
    if (e.p === 0) { cost.appendChild(el('span', { cls: 'free', text: 'FREE' })); cost.appendChild(document.createTextNode(' ' + e.c.replace(/^Free( admission| to enter)?;?\s*/i, ''))); }
    else cost.textContent = e.c;
    return el('li', {}, [el('span', { cls: 'when', text: e.t }), el('span', { cls: 'what' }, [el('b', {}, [link(e.n, e.u)]), el('span', { text: e.w })]), cost]);
  }
  function eventList(ul, rows, emptyText) {
    ul.innerHTML = ''; var last = '';
    rows.forEach(function (e) { if (e.d !== last) { ul.appendChild(el('li', { cls: 'day', text: dayLabel(e.d) })); last = e.d; } ul.appendChild(eventRow(e)); });
    if (!rows.length) ul.appendChild(el('li', { cls: 'empty', text: emptyText }));
  }
  function freshLine(data, extra) {
    return el('div', { cls: 'fresh k' }, [el('span', { text: 'Checked ' + ago(data.generated_at) + (extra ? ' · ' + extra : '') }), el('span', { text: 'Unknown times and prices are marked, never guessed. Check the source before you go.' })]);
  }
  function freeItems(data, max) {
    var ul = el('ul', { cls: 'led' });
    var rows = data.events.filter(function (e) { return e.p === 0 && !over(e); }).slice(0, max);
    rows.forEach(function (e) { ul.appendChild(el('li', {}, [el('b', { text: e.n + '. ' }), dayLabel(e.d) + ', ' + e.t + '. ' + e.w + '. ', link('Source', e.u, 'k')])); });
    if (!rows.length) ul.appendChild(el('li', { text: 'No free events on the calendar right now. The places below are free every day.' }));
    return ul;
  }
  function freeAlways(data) {
    var ul = el('ul', { cls: 'led' });
    (data.free_always || []).forEach(function (p) { ul.appendChild(el('li', {}, [el('b', { text: p.n + '. ' }), p.c + ' ' + p.w + '. ', link('Source', p.u, 'k')])); });
    return ul;
  }
  var ST = { announced: 'Announced', opening_soon: 'Opening soon', opened: 'Just opened', closing: 'Closing', closed: 'Closed', proposed: 'Proposed', delayed: 'Delayed', cancelled: 'Cancelled' };
  function openingList(data, max) {
    var order = ['opening_soon', 'announced', 'proposed', 'delayed', 'opened', 'closing', 'closed', 'cancelled'];
    var rows = data.openings.slice().sort(function (a, b) { return order.indexOf(a.status) - order.indexOf(b.status); });
    if (max) rows = rows.slice(0, max);
    var ul = el('ul', { cls: 'led' });
    rows.forEach(function (o) {
      ul.appendChild(el('li', {}, [el('span', { cls: 'st ' + o.status, text: ST[o.status] || o.status }), el('b', { text: o.name }), ', ' + o.place + '. ' + (o.expected_opening ? 'Expected: ' + o.expected_opening + '. ' : (o.status === 'announced' || o.status === 'opening_soon' ? 'No date yet. ' : '')), link(o.source.name, o.source.url, 'k')]));
    });
    if (!rows.length) ul.appendChild(el('li', { text: 'Nothing on the tracker right now.' }));
    return ul;
  }
  function rabbit(root, data) {
    var R = data.discoveries.filter(function (d) { return d.uses.indexOf('rabbit-hole') > -1; });
    var KEY = 'nn-rh-seen', seen = [];
    try { seen = JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch (e) { /* ignore */ }
    var k = el('span', { cls: 'k', text: 'Cincinnati Rabbit Hole' }), t = el('h3', { text: '' }), d = el('p', {}), s = el('span', { cls: 'k' });
    var btn = el('button', { type: 'button', text: 'Show me another' });
    function pick() {
      var left = R.filter(function (r) { return seen.indexOf(r.id) < 0; });
      if (!left.length) { var last = seen[seen.length - 1]; seen = []; left = R.filter(function (r) { return r.id !== last; }); }
      var r = left[Math.floor(Math.random() * left.length)]; seen.push(r.id);
      try { sessionStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) { /* ignore */ }
      return r;
    }
    function show() {
      var r = pick(); k.textContent = 'Cincinnati Rabbit Hole · ' + r.category + ' · ' + r.when;
      t.textContent = r.title; d.textContent = r.description; s.innerHTML = '';
      var a = link('Read the source', r.sources[0].url); a.setAttribute('aria-label', 'Read the source for: ' + r.title); s.appendChild(a);
      if (/folklore|alleged/.test(r.claim_type)) s.appendChild(document.createTextNode(' · includes a story told, not proven'));
    }
    btn.addEventListener('click', show);
    root.appendChild(el('div', { cls: 'hole' }, [el('div', {}, [k, el('div', { 'aria-live': 'polite' }, [t, d]), s]), btn]));
    if (R.length) show(); else t.textContent = 'The Rabbit Hole is empty for the moment.';
  }
  function onThisDay(root, data) {
    var md = pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    var dated = data.discoveries.filter(function (r) { return r.month_day; });
    var hit = dated.filter(function (r) { return r.month_day === md; })[0], o = hit;
    function doy(s) { return (+s.slice(0, 2) - 1) * 31 + (+s.slice(3)); }
    if (!o) { var t0 = doy(md); dated.sort(function (a, b) { return ((doy(a.month_day) - t0 + 372) % 372) - ((doy(b.month_day) - t0 + 372) % 372); }); o = dated[0]; }
    if (!o) { root.appendChild(el('p', { cls: 'empty', text: 'Nothing in the files yet.' })); return; }
    var label = hit ? 'It happened today' : 'Nothing verified for ' + MON[now.getMonth()] + ' ' + now.getDate() + ' yet. Next date in the files:';
    root.appendChild(el('div', { cls: 'head' }, [el('h2', { text: 'On this day' }), el('span', { cls: 'k', text: label })]));
    root.appendChild(el('div', { cls: 'otd' }, [el('div', { cls: 'date', text: MON[+o.month_day.slice(0, 2) - 1] + ' ' + (+o.month_day.slice(3)) }),
      el('div', {}, [el('h3', { text: o.title }), el('p', { text: o.description }), el('span', { cls: 'k' }, [link('Source', o.sources[0].url), ' · ' + o.when])])]));
  }
  function section(id, kids) { return el('section', { cls: 'sec', id: id }, kids); }

  /* ---------- views ---------- */
  var VIEWS = {
    'home-top': function (root) {
      return Promise.all([getJSON('data/home.json'), getJSON('data/events.json')]).then(function (r) {
        var h = r[0], ev = r[1], strip = h.strip || {};
        var left = Math.ceil((new Date((strip.lights_until || '2000-01-01') + 'T23:59') - now) / 864e5);
        root.appendChild(el('div', { cls: 'top k' }, [el('span', { text: now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) }),
          el('span', { text: (strip.weather || '') + (strip.chili ? ' Chili weather: yes.' : '') }), el('span', { text: left > 0 ? left + ' nights of zoo lights left' : '' })]));
        root.appendChild(el('div', { cls: 'flag' }, [el('p', { cls: 'name' }, ['Nati', el('span', { text: 'Notes' })]),
          el('p', { cls: 'tag' }, ['There’s more to the Nati.', el('small', { text: 'News, things to do and local curiosities from across Greater Cincinnati. Updated through the week, with one good email on Thursdays.' })])]));
        root.appendChild(el('nav', { cls: 'nav', 'aria-label': 'Sections' }, [link('Events', SITE + '/events'), link('Cincy for $0', SITE + '/cincy-for-0'), link('Coming Soon', SITE + '/coming-soon'), link('Rabbit Hole', SITE + '/rabbit-hole'), link('On This Day', SITE + '/on-this-day'), link('Newsletter', SITE + '/archive')]));
        var L = h.lead, body = el('div', {}, [el('span', { cls: 'k' }, [el('span', { cls: 'hl', text: L.kicker }), ' · ' + L.where + ' · ' + L.date]), el('h3', { text: L.title })]);
        if (L.image && /^https:\/\//.test(L.image.url)) { body.appendChild(el('img', { src: L.image.url, alt: L.image.alt || '', loading: 'lazy' })); body.appendChild(el('p', { cls: 'k', text: L.image.credit || '' })); }
        body.appendChild(el('p', { text: L.body[0] }));
        if (L.numbers) body.appendChild(el('div', { cls: 'math', 'aria-label': 'The numbers' }, L.numbers.map(function (n) { return el('div', {}, [el('b', { text: n[0] }), el('span', { text: n[1] })]); })));
        L.body.slice(1).forEach(function (p) { body.appendChild(el('p', { text: p })); });
        var src = el('p', { cls: 'k' }, ['Sources: ']); L.sources.forEach(function (s, i) { if (i) src.appendChild(document.createTextNode(' · ')); src.appendChild(link(s[0], s[1])); }); body.appendChild(src);
        var rail = el('ul', {}); h.rail.forEach(function (x) { rail.appendChild(el('li', {}, [el('span', { cls: 'where', text: x[0] }), el('b', { text: x[1] }), x[2] ? x[2] + ' ' : '', link(x[3], x[4], 'k')])); });
        root.appendChild(el('section', { cls: 'lead', 'aria-label': 'Around the Nati' }, [body, el('aside', { cls: 'rail', 'aria-label': 'Also this week' }, [el('span', { cls: 'k', text: 'Also this week' }), rail])]));
        var live = ev.events.filter(function (e) { return !over(e); }), pickRows = live.filter(function (e) { return weekend(e, 0); });
        if (pickRows.length < 3) pickRows = live;
        var ul = el('ul', { cls: 'ev' }); eventList(ul, pickRows.slice(0, 6), 'Nothing on the calendar right now. New listings arrive through the week.');
        var sec = section('events', [el('div', { cls: 'head' }, [el('h2', { text: 'What’s on' }), el('span', { cls: 'k', text: 'Six picks · checked ' + ago(ev.generated_at) })])]);
        status(sec, ev); sec.appendChild(ul); sec.appendChild(link('All ' + live.length + ' events, with filters →', SITE + '/events', 'more')); root.appendChild(sec);
      });
    },
    'home-more': function (root) {
      return Promise.all([getJSON('data/events.json'), getJSON('data/openings.json'), getJSON('data/discoveries.json')]).then(function (r) {
        var free = section('free', [el('div', { cls: 'head' }, [el('h2', { text: 'Cincy for $0' }), el('span', { cls: 'k', text: 'No ticket, no catch' })]), freeItems(r[0], 3), link('Everything free →', SITE + '/cincy-for-0', 'more')]);
        var soon = section('soon', [el('div', { cls: 'head' }, [el('h2', { text: 'Coming soon' }), el('span', { cls: 'k', text: 'Checked ' + ago(r[1].generated_at) })]), openingList(r[1], 5), link('The full tracker →', SITE + '/coming-soon', 'more')]);
        root.appendChild(el('div', { cls: 'two' }, [free, soon]));
        var rh = el('section', { cls: 'sec', id: 'rabbit', style: 'border-top:0;padding-top:0' }); rabbit(rh, r[2]); root.appendChild(rh);
        var otd = section('otd', []); onThisDay(otd, r[2]); root.appendChild(otd);
      });
    },
    events: function (root) {
      return getJSON('data/events.json').then(function (data) {
        var live = data.events.filter(function (e) { return !over(e); }), f = 'all', area = '';
        var ul = el('ul', { cls: 'ev', 'aria-live': 'polite' }), count = el('span', {});
        var filters = [['all', 'Everything'], ['today', 'Today'], ['wknd', 'This weekend'], ['next', 'Next weekend'], ['free', 'Free'], ['kids', 'Bring the kids']];
        var ctl = el('div', { cls: 'ctl', role: 'group', 'aria-label': 'Filter events' });
        function draw() {
          var rows = live.filter(function (e) { return (!area || e.a === area) && (f === 'all' || (f === 'today' && e.d === today) || (f === 'wknd' && weekend(e, 0)) || (f === 'next' && weekend(e, 7)) || (f === 'free' && e.p === 0) || (f === 'kids' && e.f)); });
          eventList(ul, rows, 'Nothing matches yet. Try another day or area. Listings outside the city are still thin.');
          count.textContent = rows.length + ' of ' + live.length + ' events';
        }
        filters.forEach(function (x) {
          var b = el('button', { type: 'button', 'aria-pressed': x[0] === f ? 'true' : 'false', text: x[1] });
          b.addEventListener('click', function () { f = x[0]; Array.prototype.forEach.call(ctl.querySelectorAll('button'), function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); draw(); });
          ctl.appendChild(b);
        });
        var sel = el('select', { id: 'nn-area', 'aria-label': 'Area' }, [['', 'Everywhere'], ['core', 'Downtown and OTR'], ['hoods', 'City neighborhoods'], ['burbs', 'Suburbs'], ['nky', 'Northern Kentucky']].map(function (o) { return el('option', { value: o[0], text: o[1] }); }));
        sel.addEventListener('change', function () { area = sel.value; draw(); }); ctl.appendChild(sel);
        var sec = section('events', [el('div', { cls: 'head' }, [el('h2', { text: 'What’s on' }), el('span', { cls: 'k' }, [count])])]);
        status(sec, data); sec.appendChild(ctl); sec.appendChild(ul); sec.appendChild(freshLine(data)); root.appendChild(sec); draw();
        if ((data.ongoing || []).length) {
          var og = el('ul', { cls: 'led' });
          data.ongoing.forEach(function (o) { if (o.until && new Date(o.until + 'T23:59') < now) return; var u = o.until ? new Date(o.until + 'T12:00') : null; og.appendChild(el('li', {}, [el('b', {}, [link(o.n, o.u)]), '. ' + o.w + '. ' + (u ? 'Through ' + MON[u.getMonth()] + ' ' + u.getDate() + '. ' : '') + o.c + '.'])); });
          root.appendChild(section('season', [el('div', { cls: 'head' }, [el('h2', { text: 'All season' }), el('span', { cls: 'k', text: 'Lights and markets' })]), og]));
        }
      });
    },
    free: function (root) {
      return getJSON('data/events.json').then(function (data) {
        var sec = section('free', [el('div', { cls: 'head' }, [el('h2', { text: 'Cincy for $0' }), el('span', { cls: 'k', text: 'No ticket, no catch' })])]);
        status(sec, data); sec.appendChild(el('p', { cls: 'sub2', text: 'On the calendar' })); sec.appendChild(freeItems(data, 50));
        sec.appendChild(el('p', { cls: 'sub2', text: 'Free any day' })); sec.appendChild(freeAlways(data)); sec.appendChild(freshLine(data, '"Free" here means no purchase, membership or admission required')); root.appendChild(sec);
      });
    },
    soon: function (root) {
      return getJSON('data/openings.json').then(function (data) {
        var sec = section('soon', [el('div', { cls: 'head' }, [el('h2', { text: 'Coming soon' }), el('span', { cls: 'k', text: 'Checked ' + ago(data.generated_at) })])]);
        status(sec, data); sec.appendChild(openingList(data, 0));
        sec.appendChild(el('p', { cls: 'k', style: 'margin-top:10px', text: '"Announced" means the business said so publicly. Permits and rumors are not listed.' })); root.appendChild(sec);
      });
    },
    rabbit: function (root) { return getJSON('data/discoveries.json').then(function (data) { var s = el('section', { id: 'rabbit' }); status(s, data); rabbit(s, data); root.appendChild(s); }); },
    otd: function (root) { return getJSON('data/discoveries.json').then(function (data) { var s = section('otd', []); status(s, data); onThisDay(s, data); root.appendChild(s); }); }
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
