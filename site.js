const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.remove('nojs');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// menu
{
  const b = $('#mb'), n = $('.top nav'), set = o => { n.classList.toggle('open', o); b.setAttribute('aria-expanded', o); b.textContent = o ? 'Close' : 'Menu'; };
  b.onclick = () => set(b.getAttribute('aria-expanded') !== 'true');
  addEventListener('keydown', e => { if (e.key === 'Escape' && b.getAttribute('aria-expanded') === 'true') { set(false); b.focus(); } });
}

// home sign: the yellow route follows the exit you point at, and rests on the third
{
  const s = $('.rb');
  if (s) {
    const way = $('.way', s), D = { 1: 'M320 560V366A96 96 0 0 1 224 270H66', 2: 'M320 560V366A96 96 0 1 1 320 174V36', 3: 'M320 560V366A96 96 0 1 1 416 270H578' };
    let now = 3;
    const go = k => { if (k === now && way.dataset.ready) return; now = k; way.dataset.ready = 1; s.classList.remove('go'); way.setAttribute('d', D[k]); const L = way.getTotalLength(); way.style.strokeDasharray = L; if (calm.matches) { way.style.strokeDashoffset = 0; return; } way.style.strokeDashoffset = L; way.getBoundingClientRect(); s.classList.add('go'); way.style.strokeDashoffset = 0; };
    $$('a', s).forEach(a => { a.addEventListener('pointerenter', () => go(+a.dataset.exit)); a.addEventListener('focus', () => go(+a.dataset.exit)); a.addEventListener('blur', () => go(3)); });
    s.addEventListener('pointerleave', () => go(3)); go(3);
  }
}

// film: plays only while visible, never by itself for people who ask for less motion
{
  const v = $('.film video'), b = $('.film button');
  if (v) {
    let want = !calm.matches && !navigator.connection?.saveData;
    const label = () => { b.textContent = v.paused ? 'Play film' : 'Pause film'; };
    b.hidden = false; label(); v.onplay = v.onpause = label;
    b.onclick = () => { want = v.paused; want ? v.play().catch(() => {}) : v.pause(); };
    new IntersectionObserver(([e]) => { if (e.isIntersecting && want) v.play().catch(() => {}); else v.pause(); }, { threshold: .15 }).observe(v);
  }
}

// one question at a time, used by the marking game, the theory quiz and the sign quiz
const data = id => { const e = document.getElementById(id); return e && JSON.parse(e.textContent); };
function ask(box, list, { options, pic, score }) {
  const q = $('.q', box), o = $('[data-opts]', box), w = $('.why', box), n = $('.next', box), c = $('.count', box);
  let i = 0, right = 0, items = shuffle(list);
  const show = focus => {
    const it = items[i], opts = options(it); if (pic) pic(it);
    if (it.q) q.textContent = it.q; w.textContent = ''; n.disabled = true; n.textContent = score && i === items.length - 1 ? 'See your score' : 'Next question';
    if (c) c.textContent = `Question ${i + 1} of ${items.length}`;
    o.replaceChildren(...opts.map(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => {
      const ok = t === it.a; if (ok) right++; $$('button', o).forEach(x => { x.disabled = true; if (x.textContent === it.a) { x.classList.add('is-right'); } });
      if (!ok) b.classList.add('is-wrong'); w.textContent = (ok ? 'Correct. ' : `Not quite. The answer is "${it.a}". `) + it.w; n.disabled = false; n.focus({ preventScroll: true }); }; return b; }));
    if (focus) { q.tabIndex = -1; q.focus({ preventScroll: true }); }
  };
  n.onclick = () => {
    if (score && i === items.length - 1) { q.textContent = `You got ${right} out of ${items.length}.`; o.replaceChildren(); w.textContent = right === items.length ? 'Every one right.' : 'The answers to all of them are listed below.'; if (c) c.textContent = 'Finished'; n.textContent = 'Start again'; items = shuffle(list); i = -1; right = 0; q.tabIndex = -1; q.focus({ preventScroll: true }); return; }
    i = (i + 1) % items.length; show(true);
  };
  box.hidden = false; show();
}
{ const d = data('d-mark'); if (d) ask($('#mark'), d, { options: () => ['Driving fault', 'Serious fault', 'Not a fault'] }); }
{ const d = data('d-quiz'); if (d) ask($('#quiz'), d, { options: it => shuffle([it.a, ...it.x]), score: 1 }); }
{
  const d = data('d-signs');
  if (d) ask($('#signquiz'), d, { options: it => shuffle([it.a, ...shuffle(d.filter(o => o.g === it.g && o.a !== it.a)).slice(0, 3).map(o => o.a)]), pic: it => { $('#signquiz img').src = `/img/signs/${it.i}.webp`; } });
}

// road signs: search and groups
{
  const f = $('#find');
  if (f) {
    const out = $('#found'), li = $$('.signs li'), secs = $$('section[data-group]'), bs = $$('.jump button'); let g = 'all';
    const run = () => {
      const t = f.value.trim().toLowerCase(); let n = 0;
      li.forEach(e => { const ok = !t || e.textContent.toLowerCase().includes(t); e.hidden = !ok; });
      secs.forEach(s => { const k = g === 'all' || s.dataset.group === g, c = k ? $$('li:not([hidden])', s).length : 0; s.hidden = !c; n += c; });
      out.textContent = n ? `Showing ${n} of ${li.length}` : `Nothing matches "${f.value.trim()}". Try a shorter word, such as "bend" or "bus".`;
    };
    f.oninput = run; bs.forEach(b => b.onclick = () => { g = b.dataset.g; bs.forEach(x => x.setAttribute('aria-pressed', x === b)); run(); }); run();
  }
}
