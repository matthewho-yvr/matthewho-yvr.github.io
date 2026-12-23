// Builds the home sheet and the project sheets from data.js.
// Addresses: no hash = home, #<project id> = that project's sheet.
{
const PF = window.PF, P = PF.projects, C = PF.contact;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = id => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LET = 'ABCDEFGHJK'; // drawing views skip the letter I
const byId = Object.fromEntries(P.map((p, i) => [p.id, i]));

// Line drawing of each project for the home sheet; the project sheet shows the real photos.
const DRAW = id => `draw/${id}.svg`;
// One line per project on the home sheet: what it is and what came of it. Facts are from data.js.
const LINE = {
  asco: 'Tooling for F-35 and aircraft parts that cut out-of-spec parts from 12 in 40 to 1 in 40',
  oct: 'Retinal imaging system designed in SolidWorks and Zemax, now being built',
  pupil: 'Live eye tracking that cut scan alignment from about 1\u00a0min to 15\u00a0s',
  battery: '134 V pack for a solar race car that finished 9th overall',
  intake: 'Air duct designed with CFD that lowered battery temperature by 12\u00a0°C',
  robot: 'Robot steered by hand gestures, with my own chassis and C++ firmware',
  speeder: 'Small battery-powered rail vehicle with a geared drive and printed body',
  iot: 'Raspberry Pi system with soil and temperature sensors and live video',
  knee: 'Python tool that picks out the bones in knee X-rays' };
// Which sentence of the data.js summary opens the project sheet (default: the first).
const SUM = { pupil: 1 };
const sentence = p => p.summary.split(/(?<=\.)\s+(?=[A-Z])/)[SUM[p.id] || 0];

const mail = 'mailto:' + C.email;
const contactButtons = () => `<a class="btn" href="${esc(mail)}" target="_blank" rel="noopener">Email</a>
  <a class="btn" href="${esc(C.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`;

const photo = (src, cap, lazy = true) => `<button type="button" class="zoom" data-src="${esc(src)}" data-cap="${esc(cap)}" aria-label="Enlarge: ${esc(cap)}"><img src="${esc(src)}" alt="${esc(cap)}"${lazy ? ' loading="lazy"' : ''}></button>`;

// data.js drawings share marker ids between pages; each is only on screen once.
const drawing = (svg, cap) => `<div class="drawing">${svg}</div><p class="swipe label">Swipe sideways to see the whole drawing</p>`;

// ---------- left list
$('side').innerHTML = `<p class="who">Matthew Ho</p>
  <h2 class="label">Drawing tree</h2><button type="button" data-go="top">Home sheet</button>
  ${P.map((p, i) => `<button type="button" data-open="${p.id}"><span class="let">${LET[i]}</span>${esc(p.short)}</button>`).join('')}
  <button type="button" data-go="contact">Contact</button>`;

// ---------- border zones
document.querySelectorAll('.zt,.zb').forEach(z => z.innerHTML = [8,7,6,5,4,3,2,1].map(n => `<span>${n}</span>`).join(''));
document.querySelectorAll('.zl,.zr').forEach(z => z.innerHTML = [...'FEDCBA'].map(l => `<span>${l}</span>`).join(''));

// ---------- home: one drawing sheet, one detail view per project
const view = (p, i) => {
  return `<a class="view" href="#${p.id}" data-open="${p.id}">
    <span class="pic"><img src="${DRAW(p.id)}" alt="" loading="${i < 3 ? 'eager' : 'lazy'}"></span>
    <span class="top"><span class="let">${LET[i]}</span><span>${esc(p.short)}</span></span>
    <span class="line">${esc(LINE[p.id])}</span></a>`;
};

$('home').innerHTML = `
  <header class="hero-top">
    <div><h1>${esc(PF.name)}</h1><p class="role">Mechanical Engineering, UBC</p></div>
    <p class="intro">${esc(PF.intro)}</p>
    <div class="actions">${contactButtons()}</div></header>

  <section id="projects" aria-label="Projects"><p class="label hint">Select a view to open the project</p>
    <div class="views">${P.map(view).join('')}
    <dl class="tblock" id="contact">
      <div class="w2"><dt>Drawn by</dt><dd class="big">${esc(PF.name)}</dd></div>
      <div class="w2"><dt>Email</dt><dd><a href="${esc(mail)}" target="_blank" rel="noopener">${esc(C.email)}</a></dd></div>
      <div class="w2"><dt>LinkedIn</dt><dd><a href="${esc(C.linkedin)}" target="_blank" rel="noopener">${esc(C.linkedin_label.replace('linkedin.com/', ''))}</a></dd></div>
    </dl></div></section>`;

// ---------- project sheet
const video = (m, cap) => `<video src="${esc(m.src)}" poster="${esc(m.poster)}" muted loop playsinline controls preload="metadata"${still ? '' : ' autoplay'} aria-label="${esc(cap)}"></video>`;
const media = (p, m, cap, lazy) =>
  m.type === 'video' ? video(m, cap) :
  m.type === 'svg' ? drawing(m.svg) : photo(m.src, cap, lazy);

const navBar = (i, cls) => `<nav class="pnav ${cls}" aria-label="Project navigation">
  <button type="button" class="btn" data-step="-1" aria-label="Previous project: ${esc(P[(i + P.length - 1) % P.length].short)}">← Previous</button>
  <button type="button" class="btn primary" data-all>All projects</button>
  <button type="button" class="btn" data-step="1" aria-label="Next project: ${esc(P[(i + 1) % P.length].short)}">Next →</button></nav>`;

const renderProject = i => {
  const p = P[i];
  $('project').innerHTML = `${navBar(i, 'upper')}
    <header class="phead"><p class="label"><span class="let">${LET[i]}</span><span>${esc(p.domains.join(' · '))}</span><span>${esc(p.when)}</span>${p.status ? `<span class="status">${esc(p.status)}</span>` : ''}</p>
      <h1>${esc(p.title)}</h1><p class="sum">${esc(sentence(p))}</p></header>
    <figure class="main-media">${media(p, p.hero, p.hero_cap, false)}<figcaption>${esc(p.hero_cap)}</figcaption></figure>
    <section class="block"><h2>${esc(p.specs_title)}</h2>
      <dl class="specs">${p.specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <dl class="meta">${p.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>
    ${p.sections.map(([h, xs]) => `<section class="block story"><h2>${esc(h)}</h2><ul>${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}
    ${p.gallery.length ? `<section class="block"><h2>More views</h2><div class="shots">${p.gallery.map((g, j) => `<figure${g.m.type === 'svg' ? ' class="wide"' : ''}>${media(p, g.m, g.cap, true)}<figcaption>Fig ${p.n}.${j + 1}: ${esc(g.cap)}</figcaption></figure>`).join('')}</div></section>` : ''}
    <dl class="sheetblock"><div><dt>Title</dt><dd>${esc(p.short)}</dd></div><div><dt>View</dt><dd>${LET[i]}</dd></div><div><dt>Sheet</dt><dd>${i + 1} of ${P.length}</dd></div></dl>
    ${navBar(i, 'lower')}`;
  // muted must be set as a property for autoplay to be allowed
  $('project').querySelectorAll('video').forEach(v => { v.muted = true; if (!still) v.play().catch(() => {}); });
};

// ---------- drawing viewer (computers): one sheet you can drag, zoom and click
const cad = (() => {
  const wide = matchMedia('(min-width: 900px)');
  const main = $('main'), sheet = main.querySelector('.sheet');
  main.insertAdjacentHTML('beforeend', `<div class="tools" role="toolbar" aria-label="Drawing view">
      <span>Drag to move · scroll to zoom · click a view to open it</span>
      <button type="button" data-z="out" aria-label="Zoom out">−</button><output id="zoomNow"></output>
      <button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="fit">Fit sheet</button></div>
    <button type="button" id="openSel" hidden>Open project →</button>`);
  let k = 1, tx = 0, ty = 0, sel = null, home = true, touched = false, anim = 0;
  const on = () => document.body.classList.contains('cad');
  const W = () => sheet.offsetWidth, H = () => sheet.offsetHeight;
  const room = () => [main.clientWidth, main.clientHeight - 48];
  const fitK = () => { const [w, h] = room(); return Math.min((w - 24) / W(), (h - 16) / H()); };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const apply = () => {
    const [w, h] = room();
    tx = clamp(tx, w / 2 - W() * k, w / 2); ty = clamp(ty, h / 2 - H() * k, h / 2);
    sheet.style.transform = `translate(${tx}px, ${ty}px) scale(${k})`;
    $('zoomNow').textContent = Math.round(k * 100) + '%';
    place();
  };
  const to = (nk, nx, ny, instant) => {
    cancelAnimationFrame(anim);
    if (instant || still) { k = nk; tx = nx; ty = ny; return apply(); }
    const s = [k, tx, ty], t0 = performance.now();
    const step = now => { const e = clamp((now - t0) / 350, 0, 1), q = 1 - (1 - e) ** 3;
      k = s[0] + (nk - s[0]) * q; tx = s[1] + (nx - s[1]) * q; ty = s[2] + (ny - s[2]) * q; apply(); if (e < 1) anim = requestAnimationFrame(step); };
    anim = requestAnimationFrame(step);
  };
  // Opening view: the whole sheet, unless that would make the text too small to read.
  const reset = instant => { const [w, h] = room(), nk = Math.max(fitK(), .92);
    const spare = w - W() * nk; // a narrow window starts at the left edge of the drawing
    to(nk, spare > -90 ? spare / 2 : 0, Math.max(0, (h - H() * nk) / 2), instant); };
  const fit = () => { const [w, h] = room(), nk = fitK(); to(nk, (w - W() * nk) / 2, (h - H() * nk) / 2); };
  const zoomAt = (f, x, y) => { cancelAnimationFrame(anim); const nk = clamp(k * f, Math.min(fitK(), .9) * .8, 4);
    tx = x - (x - tx) * nk / k; ty = y - (y - ty) * nk / k; k = nk; touched = true; apply(); };
  const box = el => { let x = 0, y = 0; for (let e = el; e && e !== sheet; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y, el.offsetWidth, el.offsetHeight]; };
  const flyTo = el => { const [x, y, bw, bh] = box(el), [w, h] = room(), nk = clamp(Math.min(w / (bw * 1.8), h / (bh * 1.35)), .9, 2.4);
    to(nk, w / 2 - (x + bw / 2) * nk, h / 2 - (y + bh / 2) * nk - 14); touched = true; };
  const viewOf = id => sheet.querySelector(`.view[data-open="${id}"]`);
  const mark = id => { sel = id; sheet.querySelectorAll('.view').forEach(v => v.classList.toggle('sel', v.dataset.open === id));
    $('side').querySelectorAll('[data-open]').forEach(b => b.classList.toggle('on', b.dataset.open === id));
    const h = $('side').querySelector('[data-go=top]'); h.classList.toggle('on', !id); id ? h.removeAttribute('aria-current') : h.setAttribute('aria-current', 'page');
    $('openSel').hidden = !id; place(); };
  function place() { if (!sel) return; const [x, y, bw, bh] = box(viewOf(sel)), [w, h] = room();
    $('openSel').style.left = clamp(tx + (x + bw / 2) * k, 90, w - 90) + 'px';
    $('openSel').style.top = clamp(ty + (y + bh) * k + 8, 8, h - 50) + 'px'; }
  const pick = id => { mark(id); flyTo(viewOf(id)); };
  const go = id => { mark(null); if (id === 'contact') flyTo($('contact')); else if (id === 'projects') apply(); else { touched = false; reset(); } };

  const show = isHome => { home = isHome; const want = home && wide.matches, was = on();
    document.body.classList.toggle('cad', want);
    if (!want) { sheet.style.transform = ''; $('openSel').hidden = true; return; }
    main.scrollTop = main.scrollLeft = 0;
    if (!touched) reset(true); else apply();
    if (!was && sel) $('openSel').hidden = false; };
  wide.addEventListener('change', () => { show(home); });
  addEventListener('resize', () => { if (on()) { if (touched) apply(); else reset(true); } });
  document.fonts.ready.then(() => { if (on() && !touched) reset(true); });

  main.addEventListener('wheel', e => { if (!on()) return; e.preventDefault(); const r = main.getBoundingClientRect();
    zoomAt(Math.exp(-clamp(e.deltaY, -120, 120) * (e.ctrlKey ? .01 : .0018)), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  const pts = new Map(); let moved = 0;
  main.addEventListener('pointerdown', e => { if (!on() || e.button || e.target.closest('.tools,#openSel')) return;
    if (!pts.size) moved = 0; cancelAnimationFrame(anim); pts.set(e.pointerId, [e.clientX, e.clientY]); });
  addEventListener('pointermove', e => { const was = pts.get(e.pointerId); if (!was) return;
    const other = [...pts].find(([id]) => id !== e.pointerId)?.[1];
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    moved += Math.hypot(e.clientX - was[0], e.clientY - was[1]);
    if (other) { const r = main.getBoundingClientRect(), d0 = Math.hypot(was[0] - other[0], was[1] - other[1]), d1 = Math.hypot(e.clientX - other[0], e.clientY - other[1]);
      moved += 9; zoomAt(d1 / (d0 || d1 || 1), (e.clientX + other[0]) / 2 - r.left, (e.clientY + other[1]) / 2 - r.top); }
    else if (moved > 5) { tx += e.clientX - was[0]; ty += e.clientY - was[1]; touched = true; main.classList.add('drag'); apply(); } });
  const up = e => { pts.delete(e.pointerId); if (!pts.size) main.classList.remove('drag'); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  // a drag must not count as a click on whatever is under the pointer
  main.addEventListener('click', e => { if (!on()) return;
    if (moved > 5) { e.preventDefault(); e.stopPropagation(); moved = 0; return; }
    const z = e.target.closest('[data-z]')?.dataset.z, [w, h] = room();
    if (z === 'in') zoomAt(1.3, w / 2, h / 2); if (z === 'out') zoomAt(1 / 1.3, w / 2, h / 2);
    if (z === 'fit') { mark(null); touched = true; fit(); }
    if (e.target.id === 'openSel') { e.stopPropagation(); const v = viewOf(sel); v.click(); } }, true);
  main.addEventListener('dragstart', e => { if (on()) e.preventDefault(); });
  // tabbing to a view that is off screen brings it into sight
  sheet.addEventListener('focusin', e => { if (!on() || !e.target.matches(':focus-visible')) return; main.scrollTop = main.scrollLeft = 0;
    const [x, y, bw, bh] = box(e.target), [w, h] = room();
    if (tx + x * k < 0 || ty + y * k < 0 || tx + (x + bw) * k > w || ty + (y + bh) * k > h) flyTo(e.target); });
  addEventListener('keydown', e => { if (!on() || e.ctrlKey || e.metaKey || e.altKey) return;
    const n = P.length, i = sel ? byId[sel] : -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pick(P[e.key === 'ArrowRight' ? (i + 1) % n : (i <= 0 ? n : i) - 1].id); }
    if (e.key === 'Enter' && sel && e.target === document.body) viewOf(sel).click();
    if (e.key === 'Escape' || e.key === 'f') { mark(null); touched = true; fit(); } });

  return { on, show, go, pick, selected: () => sel };
})();

// ---------- routing
let current = null, homeY = 0, fromHome = false, fromCard = false, pendingSection = null;
history.scrollRestoration = 'manual';
const idNow = () => { const h = location.hash.slice(1); return h in byId ? h : null; };
const goSection = id => { if (cad.on()) cad.go(id); else if (id === 'top') scrollTo(0, 0); else $(id).scrollIntoView(); };

const route = () => {
  const id = idNow();
  if (id === current && !pendingSection) return;
  closeBox();
  if (id) {
    if (!current) { homeY = scrollY; }
    renderProject(byId[id]);
    $('home').hidden = true; $('project').hidden = false;
    cad.show(false);
    scrollTo(0, 0);
    document.title = P[byId[id]].short + ' · Matthew Ho';
  } else {
    $('project').hidden = true; $('project').innerHTML = ''; $('home').hidden = false;
    cad.show(true);
    document.title = 'Matthew Ho - Engineering Portfolio';
    fromHome = false; fromCard = false;
    if (pendingSection) { goSection(pendingSection); pendingSection = null; }
    else if (current) scrollTo(0, homeY);
  }
  current = id;
  $('side').querySelectorAll('button').forEach(b => {
    const on = id ? b.dataset.open === id : b.dataset.go === 'top';
    b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  });
};

// Home -> project adds a history entry. Project -> project replaces it, so Back always lands on home.
const open = id => {
  if (current) location.replace('#' + id);
  else { fromHome = true; homeY = scrollY; location.hash = id; }
};
const home = section => {
  pendingSection = section || null;
  if (!current) { if (pendingSection) { goSection(pendingSection); pendingSection = null; } return; }
  if (fromHome) history.back(); else location.replace('#');
};
addEventListener('hashchange', route);

// ---------- enlarged picture
let opener = null;
const openBox = btn => {
  opener = btn;
  $('boxMedia').innerHTML = `<img src="${esc(btn.dataset.src)}" alt="${esc(btn.dataset.cap)}">`;
  $('boxCap').textContent = btn.dataset.cap;
  $('box').hidden = false; document.body.style.overflow = 'hidden'; $('boxClose').focus();
};
function closeBox() {
  if ($('box').hidden) return;
  $('box').hidden = true; $('boxMedia').innerHTML = ''; document.body.style.overflow = '';
  if (opener?.isConnected) opener.focus();
}

// ---------- menu and clicks
const menu = open => { $('side').classList.toggle('open', open); $('menuBtn').setAttribute('aria-expanded', open); $('menuBtn').textContent = open ? 'Close menu' : 'Menu'; };
addEventListener('click', e => {
  if (e.target.id === 'menuBtn') return menu(!$('side').classList.contains('open'));
  if (e.target.id === 'boxClose' || e.target.closest('#box') && e.target.tagName !== 'IMG') return closeBox();
  const t = e.target.closest('[data-open],[data-go],[data-step],[data-all],.zoom');
  if (!t) return;
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  menu(false);
  if (t.classList.contains('zoom')) openBox(t);
  else if (t.dataset.open && !current && cad.on() && t.closest('.side') && cad.selected() !== t.dataset.open) cad.pick(t.dataset.open);
  else if (t.dataset.open) { if (!current) fromCard = t.classList.contains('view'); open(t.dataset.open); }
  else if (t.dataset.go) home(t.dataset.go);
  else if (t.dataset.step) open(P[(byId[current] + +t.dataset.step + P.length) % P.length].id);
  else home(fromCard ? null : 'projects');
});
addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeBox(); menu(false); return; }
  if (!current || !$('box').hidden || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('video')) return;
  if (e.key === 'ArrowLeft') open(P[(byId[current] + P.length - 1) % P.length].id);
  if (e.key === 'ArrowRight') open(P[(byId[current] + 1) % P.length].id);
});

route();
cad.show(!current);
}
