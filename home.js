const all = (s, el = document) => [...el.querySelectorAll(s)], one = s => document.querySelector(s);

/* the button for the visitor's own device comes first; after a download, say what to do with the file */
const ua = navigator.userAgent;
const mine = /iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : /Windows/.test(ua) ? 'pc' : 'mac';
for (const get of all('.get')) {
  const btns = [...get.children], first = get.querySelector('.' + mine), note = get.parentElement.querySelector('.note');
  get.prepend(first);
  btns.forEach(b => b.classList.toggle('alt', b !== first));
  for (const k of ['mac', 'pc']) get.querySelector('.' + k).addEventListener('click', () => { note.textContent = document.body.dataset[k]; });
}

/* videos load and play only while they are on screen */
const vids = all('video'), seen = new Set(), btn = one('.pause'), words = [btn.textContent, btn.dataset.go];
let on = !matchMedia('(prefers-reduced-motion:reduce)').matches;
const run = v => { if (on && seen.has(v)) v.play().catch(() => {}); else v.pause(); };
const label = () => { btn.textContent = words[on ? 0 : 1]; };
const io = new IntersectionObserver(es => es.forEach(e => { seen[e.isIntersecting ? 'add' : 'delete'](e.target); run(e.target); }), { rootMargin: '150px' });
vids.forEach(v => { v.muted = true; io.observe(v); });
btn.addEventListener('click', () => { on = !on; label(); vids.forEach(run); });
label();

/* deck picker */
const decks = JSON.parse(one('#decks').textContent), back = one('.cards .b'), king = one('.cards .k'), which = one('.which');
const dir = back.getAttribute('src').replace(/[^/]*$/, '');
const load = i => { const k = decks[(i + decks.length) % decks.length][0]; return [k, k + '-k'].map(n => { const m = new Image(); m.src = dir + n + '.webp'; return m; }); };
let at = 0;
const show = async step => {
  at = (at + step + decks.length) % decks.length;
  const now = at, [k, name, tier, word] = decks[at];
  await Promise.all(load(at).map(m => m.decode().catch(() => {})));
  if (now !== at) return;
  back.src = dir + k + '.webp'; king.src = dir + k + '-k.webp';
  which.children[0].textContent = name; which.children[1].textContent = word; which.children[1].className = tier;
  const c = one('.cards'); c.classList.remove('in-l', 'in-r'); void c.offsetWidth; c.classList.add(step > 0 ? 'in-r' : 'in-l');
  load(at + step);
};
one('.prev').addEventListener('click', () => show(-1));
one('.next').addEventListener('click', () => show(1));
let x0 = null;
one('.cards').addEventListener('pointerdown', e => { x0 = e.clientX; });
addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 35) show(e.clientX < x0 ? 1 : -1); x0 = null; });

/* game modes: each button swaps the video in the phone */
const film = one('.modes video'), about = one('.about');
all('.pick button').forEach(b => b.addEventListener('click', () => {
  all('.pick button').forEach(o => o.setAttribute('aria-pressed', o === b));
  about.textContent = b.dataset.t;
  const base = film.getAttribute('src').replace(/[^/]*$/, '') + b.dataset.v;
  film.poster = base + '.webp'; film.src = base + '.mp4'; run(film);
}));
