import './styles/base.css';
import './styles/work.css';
import './styles/fun.css';
import { profile } from './content';
import { renderWork, renderEndFooter } from './work';
import { socialLinks } from './social';
import { toTop, unlockScroll, reduceMotion } from './scroll';
import { ISLAND_NAMES, ISLAND_LABELS, islandFromHash, type IslandName } from './fun/names';

// Routing:
//   no hash, #work, or anything else -> Work (the default)
//   #fun                             -> Fun, on the cliff (about me)
//   #fun-projects etc.               -> Fun, on that island

type FunModule = typeof import('./fun/funMode');
let fun: FunModule | null = null;
const loadFun = async (): Promise<FunModule> => (fun ??= await import('./fun/funMode'));

const root = document.documentElement;
const body = document.body;
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

/* ---------- static content ---------- */
document.getElementById('brand')!.textContent = profile.name;
(document.getElementById('resume-link') as HTMLAnchorElement).href = profile.resume;
document.getElementById('header-social')!.outerHTML = socialLinks();
renderWork(document.getElementById('rec')!);
renderEndFooter(document.getElementById('endfoot')!);
document.getElementById('island-nav')!.innerHTML =
  ISLAND_NAMES.map(n => `<button data-go="${n}">${ISLAND_LABELS[n]}</button>`).join('');

/* ---------- header height (the sub-header and phone canvas sit under it) ---------- */
const header = document.querySelector<HTMLElement>('.top')!;
const syncHeaderH = () => root.style.setProperty('--header-h', `${header.offsetHeight}px`);
syncHeaderH();
addEventListener('resize', syncHeaderH);
document.fonts?.ready.then(syncHeaderH);

/* ---------- theme ---------- */
function setTheme(t: string): void {
  root.dataset.theme = t;
  document.querySelectorAll<HTMLButtonElement>('[data-theme]').forEach(b =>
    b.setAttribute('aria-pressed', String(b.dataset.theme === t)));
  try { localStorage.setItem('theme', t); } catch { /* storage can be blocked */ }
  fun?.refreshTheme();
}
let saved: string | null = null;
try { saved = localStorage.getItem('theme'); } catch { /* ignore */ }
setTheme(saved ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
document.querySelectorAll<HTMLButtonElement>('[data-theme]').forEach(b =>
  b.addEventListener('click', () => setTheme(b.dataset.theme!)));

/* ---------- the Work / Fun switch ---------- */
function setSwitch(isFun: boolean): void {
  document.querySelectorAll<HTMLButtonElement>('.mode-word').forEach(b =>
    b.setAttribute('aria-pressed', String((b.dataset.modeBtn === 'fun') === isFun)));
  document.querySelectorAll<HTMLButtonElement>('[data-mode-toggle]').forEach(t => {
    if (t.getAttribute('aria-checked') !== String(isFun)) {
      t.setAttribute('aria-checked', String(isFun));
      t.classList.add('walking');                       // the little lifter walks across
      setTimeout(() => t.classList.remove('walking'), 1100);
    }
  });
  body.classList.toggle('fun-on', isFun);
}

/* ---------- switching modes in place ---------- */
let token = 0;
async function route(first: boolean): Promise<void> {
  const island = islandFromHash(location.hash.slice(1));
  const mode = island ? 'fun' : 'rec';
  const was = body.dataset.mode;
  const mine = ++token;
  setSwitch(mode === 'fun');

  if (mode === 'fun' && was === 'fun') { (await loadFun()).show(island!); return; }
  if (mode === was && !first) return;

  if (first || reduceMotion) {
    if (mode === 'fun') { const f = await loadFun(); body.dataset.mode = 'fun'; f.enter(island!, false); }
    else body.dataset.mode = 'rec';
    body.classList.remove('rec-out', 'fun-out');
    return;
  }

  if (mode === 'fun') {
    // Work drifts down and fades while the switch lifter walks over, then the island fades in
    const loading = loadFun();
    body.classList.add('rec-out');
    await wait(600);
    const f = await loading;
    if (mine !== token) return;
    body.classList.add('fun-out');
    body.dataset.mode = 'fun';
    f.enter(island!, true);
    await wait(30); if (mine !== token) return;
    body.classList.remove('fun-out', 'rec-out');
  } else {
    body.classList.add('fun-out');
    fun?.hide();
    unlockScroll();
    await wait(700); if (mine !== token) return;
    body.classList.add('rec-out');
    body.dataset.mode = 'rec';
    toTop(true);
    await wait(30); if (mine !== token) return;
    body.classList.remove('rec-out', 'fun-out');
  }
}

document.querySelectorAll<HTMLButtonElement>('.mode-word').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.modeBtn === 'fun') { if (body.dataset.mode !== 'fun') location.hash = 'fun'; }
  else if (body.dataset.mode !== 'rec') location.hash = 'work';
}));
document.querySelectorAll<HTMLButtonElement>('[data-mode-toggle]').forEach(t => t.addEventListener('click', () => {
  location.hash = body.dataset.mode === 'fun' ? 'work' : 'fun';
}));
addEventListener('hashchange', () => void route(false));

/* ---------- buttons that live in both modes ---------- */
document.addEventListener('click', e => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('.totop, [data-go]');
  if (!el) return;
  if (el.classList.contains('totop')) toTop(false);
  else if (el.dataset.go) fun?.goTo(el.dataset.go as IslandName);
});

void route(true);
