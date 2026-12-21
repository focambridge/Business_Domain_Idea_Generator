/* Idea Generator: a one-armed bandit for product ideas in any domain.
   Reels come from a domain file (see docs/DOMAIN-FILE-GUIDE.md). Ideas come
   from Claude when it is reachable (the claude.ai page's own Claude, or an
   Anthropic API key), and from offline templates otherwise. */
{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Built-in reel icons. A category picks one with "icon": "<name>"; without one,
   reels take icons from this list in turn. */
const ICONS = {
  cap:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/><path d="M22 9v6"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>',
  coin:'<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .9-3 2s1.3 1.7 3 2 3 .9 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6.5V8M12 16v1.5"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  person:'<circle cx="12" cy="7" r="3.5"/><path d="M5 21c0-3.9 3.1-7 7-7s7 3.1 7 7"/>',
  shop:'<path d="M4 11v9h16v-9"/><path d="M3 9l2-5h14l2 5c0 1.5-1.2 2.5-2.6 2.5S15.8 10.5 15.8 9c0 1.5-1.2 2.5-2.6 2.5h-2.4C9.4 11.5 8.2 10.5 8.2 9c0 1.5-1.2 2.5-2.6 2.5S3 10.5 3 9z"/><path d="M10 20v-5h4v5"/>',
  book:'<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2z"/><path d="M12 6v14"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  scales:'<path d="M12 3v18M7 21h10M5 7h14"/><path d="M5 7l-3 7c0 1.7 1.3 3 3 3s3-1.3 3-3zM19 7l-3 7c0 1.7 1.3 3 3 3s3-1.3 3-3z"/>',
  board:'<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M8 20l2-4M16 20l-2-4M7 9h6M7 12h4"/>',
  clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2h5"/>',
  bars:'<path d="M3 20h18"/><rect x="4" y="14" width="3.5" height="6"/><rect x="10.25" y="9" width="3.5" height="11"/><rect x="16.5" y="4" width="3.5" height="16"/>',
  chart:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-7"/><path d="M15 7h5v5"/>',
  heart:'<path d="M12 20s-7-4.4-9-9c-1.2-2.8.6-6 3.8-6 2 0 3.4 1.2 5.2 3 1.8-1.8 3.2-3 5.2-3 3.2 0 5 3.2 3.8 6-2 4.6-9 9-9 9z"/>',
  shield:'<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  building:'<path d="M4 21V5l8-3v19M12 8h8v13"/><path d="M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2M2 21h20"/>',
  people:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.8.4 5 2.8 5 5.8"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  leaf:'<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15z"/><path d="M5 19l8-8"/>',
  sparkle:'<path d="M12 3l1.8 5.6L19.5 10l-5.7 1.4L12 17l-1.8-5.6L4.5 10l5.7-1.4z"/><path d="M19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z"/>'
};
const ICON_ORDER = Object.keys(ICONS);
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.sparkle}</svg>`;

let DATA = null, D = null, IDEAS = 5, reels = [], spinning = false, spinId = 0;
let lineup = [], ideas = [], source = 'offline', ideasDemo = true;
const briefs = new Map();

/* ---------- data ---------- */
/* The page looks for a domain file in this order:
   1. ?data=<path or URL> in the address bar
   2. idea-generator-data.json beside index.html (kept out of git: your own data)
   Otherwise it offers a file picker and the bundled example. */
const LOCAL_FILE = 'idea-generator-data.json';
const EXAMPLE_FILE = 'examples/healthcare.json';
async function fetchJson(url) {
  const r = await fetch(url, {cache: 'no-cache'});
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}
async function boot() {
  const asked = new URLSearchParams(location.search).get('data');
  try { start(await fetchJson(asked || LOCAL_FILE)); }
  catch (e) {
    $('#status').textContent = asked ? `Could not load ${asked}.` : 'Choose a domain file to load the reels.';
    showLoader(true);
  }
}
function showLoader(on) { $('#loadbox').hidden = !on; }
$('#dataFile').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  try { start(JSON.parse(await f.text())); }
  catch (err) { $('#status').textContent = 'That file is not valid JSON.'; }
  e.target.value = '';
});
$('#loadExample').addEventListener('click', async () => {
  try { start(await fetchJson(EXAMPLE_FILE)); }
  catch (e) { $('#status').textContent = 'The example could not be fetched. Serve the folder with python3 -m http.server.'; }
});
$('#openLoader').addEventListener('click', () => { if (!spinning) showLoader($('#loadbox').hidden); });

// Wording that depends on the domain. Every key is optional.
function domainOf(d) {
  const m = d.meta || {}, x = m.domain || {};
  const org = x.organisation || '';
  const fill = s => String(s).replace(/{{organisation}}/g, org || 'the organisation');
  return {
    title: x.title || 'Idea Generator',
    subject: x.subject || m.name || 'new products',
    tagline: x.tagline ? fill(x.tagline) : '',
    organisation: org,
    ideaRole: fill(x.ideaRole || (org ? 'an innovation strategist for {{organisation}}' : 'an innovation strategist')),
    briefRole: fill(x.briefRole || (org ? 'a product lead at {{organisation}}' : 'a product lead')),
    assetsLabel: x.assetsLabel || (org ? `${org} assets` : 'Assets to build on'),
    language: x.language || 'British English',
    context: x.context ? fill(x.context) : ''
  };
}
function validate(d) {
  if (!d || typeof d !== 'object') return 'The file is not a JSON object.';
  if (!Array.isArray(d.categories) || !d.categories.length) return 'The file needs a "categories" array with at least one category.';
  for (const [i, c] of d.categories.entries()) {
    const n = c?.reelLabel || c?.name || c?.id || `category ${i + 1}`;
    if (!c || !(c.name || c.reelLabel)) return `Category ${i + 1} needs a "name".`;
    if (!Array.isArray(c.conditions) || !c.conditions.length) return `"${n}" needs a "conditions" array with at least one condition.`;
    const bad = c.conditions.findIndex(x => !x || !x.label);
    if (bad >= 0) return `Condition ${bad + 1} in "${n}" needs a "label".`;
  }
  return '';
}
function start(d) {
  const err = validate(d);
  if (err) { $('#status').textContent = `That file cannot be used: ${err} See docs/DOMAIN-FILE-GUIDE.md.`; showLoader(true); return; }
  DATA = d; D = domainOf(d);
  IDEAS = Math.min(10, Math.max(1, Math.round(+(d.meta?.usage?.ideasPerSpin ?? d.meta?.ideasPerSpin) || 5)));
  DATA.categories.forEach((c, i) => { c.id ||= `reel${i + 1}`; c.icon = ICONS[c.icon] ? c.icon : ICON_ORDER[i % ICON_ORDER.length]; });
  const n = DATA.categories.length;
  document.title = D.title;
  $('#title').textContent = D.title;
  $('#tagline').textContent = D.tagline || `${n} reel${n > 1 ? 's' : ''} of conditions. One spin, ${IDEAS} ideas for ${D.subject}.`;
  $('#ideasTitle').textContent = `${cap(numWord(IDEAS))} idea${IDEAS > 1 ? 's' : ''} from this line-up`;
  $('#ideas').hidden = true; clearIdeas(); lineup = [];
  showLoader(false);
  build();
  $('#spin').disabled = false; $('#lever').disabled = false;
  $('#status').textContent = 'Pull the lever or press Spin. Click a reel to block or lock it, or nudge it to a condition.';
}
const numWord = n => ['zero','one','two','three','four','five','six','seven','eight','nine','ten'][n] || String(n);

/* ---------- reels ---------- */
const randCond = cat => cat.conditions[Math.floor(Math.random() * cat.conditions.length)];
function pick(cat, avoid) {
  const cs = cat.conditions.filter(c => c !== avoid || cat.conditions.length < 2);
  const w = cs.map(c => +(c.weight ?? cat.defaultWeight ?? 1) || 0);
  let t = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < cs.length; i++) { t -= w[i]; if (t <= 0) return cs[i]; }
  return cs[cs.length - 1];
}
const cellHtml = (r, c) => c
  ? `<div class="cell"><span>${esc(c.label)}</span></div>`
  : `<div class="cell icon">${icon(r.cat.icon)}</div>`;

function build() {
  const bank = $('#bank');
  bank.style.setProperty('--cols', Math.min(4, DATA.categories.length));
  bank.innerHTML = DATA.categories.map(c => `
    <div class="reel">
      <h3 title="${esc(c.name)}${c.description ? ': ' + esc(c.description) : ''}">${esc(c.reelLabel || c.name)}</h3>
      <div class="win" role="button" tabindex="0" aria-label="${esc(c.reelLabel || c.name)} reel: free. Click to change.">
        <div class="strip"></div>
        <span class="glass" aria-hidden="true"></span>
        <span class="mark x" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></span>
        <span class="mark lock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>
      </div>
      <div class="ctrls">
        <button class="mode" type="button">Free</button>
        <label class="nudge"><span>Nudge</span>
          <select aria-label="Nudge ${esc(c.reelLabel || c.name)} to a condition">
            <option value="">Nudge to…</option>
            ${c.conditions.map((x, j) => `<option value="${j}">${esc(x.label)}</option>`).join('')}
          </select>
        </label>
      </div>
    </div>`).join('');
  reels = DATA.categories.map((cat, i) => {
    const el = bank.children[i];
    return {cat, el, strip: el.querySelector('.strip'), win: el.querySelector('.win'), current: null, state: 'free', items: []};
  });
  for (const r of reels) {
    setStrip(r, [randCond(r.cat), null, randCond(r.cat)]);
    place(r);
    r.el.querySelector('.mode').addEventListener('click', () => cycle(r));
    const sel = r.el.querySelector('select');
    sel.addEventListener('change', () => { const c = r.cat.conditions[+sel.value]; sel.value = ''; if (c) nudge(r, c); });
    r.win.addEventListener('click', () => cycle(r));
    r.win.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); cycle(r); } });
  }
}
function setStrip(r, items) { r.items = items; r.strip.innerHTML = items.map(c => cellHtml(r, c)).join(''); }
function y(r, idx) {
  const h = r.strip.firstElementChild.offsetHeight, w = r.win.clientHeight;
  return (w - h) / 2 - idx * h;
}
function place(r) { r.strip.style.transform = `translateY(${y(r, 1)}px)`; }
new ResizeObserver(() => { if (!spinning) reels.forEach(place); }).observe(document.body);

// Free -> Blocked (red X, reel left out) -> Locked (padlock, keeps its condition; only once it has one) -> Free
const MODES = {free: 'Free', block: 'Blocked', lock: 'Locked'};
function cycle(r) {
  if (spinning) return;
  setMode(r, r.state === 'free' ? 'block' : r.state === 'block' && r.current ? 'lock' : 'free');
}
// Nudge: roll the reel a few symbols onto the chosen condition and lock it there.
function nudge(r, cond) {
  if (spinning) return;
  if (r.current === cond) { setMode(r, 'lock'); return; }
  const items = [randCond(r.cat), cond, randCond(r.cat), ...r.items];
  setStrip(r, items);
  const a = r.strip.animate([
    {transform: `translateY(${y(r, items.length - 2)}px)`},
    {transform: `translateY(${y(r, 1)}px)`}
  ], {duration: reduce ? 1 : 450, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards'});
  a.finished.then(() => {
    r.current = cond;
    setStrip(r, [items[0], cond, items[2]]);
    place(r); a.cancel();
    r.el.classList.remove('landed'); void r.el.offsetWidth; r.el.classList.add('landed');
    tick();
    setMode(r, 'lock');
  });
}
function setMode(r, m) {
  r.state = m;
  r.el.classList.toggle('blocked', m === 'block');
  r.el.classList.toggle('locked', m === 'lock');
  r.el.querySelector('.mode').textContent = MODES[m];
  r.win.setAttribute('aria-label', `${r.cat.reelLabel || r.cat.name} reel: ${MODES[m].toLowerCase()}${r.current ? ', ' + r.current.label : ''}. Click to change.`);
}
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function spinReel(r, stopAfter) {
  const target = pick(r.cat, r.current);
  const fillers = Array.from({length: reduce ? 3 : Math.max(14, Math.round(stopAfter / 48))}, () => randCond(r.cat));
  // Symbols travel downwards: the target sits near the top, the old view at the bottom.
  const items = [randCond(r.cat), target, ...fillers, ...r.items];
  setStrip(r, items);
  const h = r.strip.firstElementChild.offsetHeight;
  const from = y(r, items.length - 2), to = y(r, 1);
  const frames = reduce
    ? [{transform: `translateY(${from}px)`}, {transform: `translateY(${to}px)`}]
    : [
        {transform: `translateY(${from}px)`, easing: 'ease-out'},
        {transform: `translateY(${from - h * 0.28}px)`, offset: 0.05, easing: 'cubic-bezier(.45,.05,.3,1)'},
        {transform: `translateY(${to + h * 0.2}px)`, offset: 0.9, easing: 'ease-in-out'},
        {transform: `translateY(${to}px)`}
      ];
  r.el.classList.remove('landed');
  r.el.classList.add('moving');
  const a = r.strip.animate(frames, {duration: stopAfter, fill: 'forwards'});
  const unblur = setTimeout(() => r.el.classList.remove('moving'), stopAfter * 0.8);
  return a.finished.then(() => {
    clearTimeout(unblur);
    r.current = target;
    setStrip(r, [items[0], target, items[2]]);
    place(r);
    a.cancel();
    r.el.classList.remove('moving');
    r.el.classList.add('landed');
    tick();
    setMode(r, r.state);
  });
}

let audio;
function tick() {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = 'triangle'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(180, t + 0.08);
    g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.11);
  } catch (e) { /* sound is optional */ }
}

async function spin() {
  if (spinning || !DATA) return;
  const used = reels.filter(r => r.state !== 'block');
  if (!used.length) { $('#status').textContent = 'Every reel is blocked. Free or lock at least one.'; return; }
  const active = used.filter(r => r.state === 'free');
  spinning = true; const id = ++spinId;
  $('#spin').disabled = true; $('#lever').disabled = true;
  reels.forEach(r => { r.el.querySelectorAll('.mode,select').forEach(c => c.disabled = true); r.el.classList.add('busy'); });
  $('#status').textContent = 'Spinning…';
  try { audio?.resume?.(); } catch (e) {}
  const order = shuffle(active.slice());
  const base = reduce ? 300 : 1300, step = reduce ? 40 : 170;
  await Promise.all(active.map(r => spinReel(r, base + order.indexOf(r) * step + Math.random() * 120)));
  spinning = false;
  $('#spin').disabled = false; $('#lever').disabled = false;
  reels.forEach(r => { r.el.querySelectorAll('.mode,select').forEach(c => c.disabled = false); r.el.classList.remove('busy'); });
  lineup = used.map(r => ({cat: r.cat, cond: r.current}));
  $('#status').textContent = `Line-up set. Writing ${numWord(IDEAS)} ideas…`;
  generate(id);
}
$('#spin').addEventListener('click', spin);
$('#lever').addEventListener('click', () => {
  if (spinning || !DATA) return;
  const l = $('#lever'); l.classList.remove('pull'); void l.offsetWidth; l.classList.add('pull');
  setTimeout(spin, reduce ? 0 : 380);
});
document.addEventListener('keydown', e => {
  if (e.code === 'Space' && e.target === document.body && !$('#settings').open) { e.preventDefault(); spin(); }
});

/* ---------- idea engines ---------- */
let samplePromise = null;
function sampleNs() {
  if (!samplePromise && window.claude?.use) samplePromise = window.claude.use('sample').catch(() => null);
  if (!samplePromise) return Promise.resolve(null);
  return Promise.race([samplePromise, new Promise(r => setTimeout(() => r(null), 8000))]);
}
sampleNs();
const store = {
  get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } },
  set(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} }
};

/* DEMO READY: simple, single-page, login-free ideas that demo end to end in Safari on a Mac. On by default. */
let demo = store.get('ig.demo') !== 'off';
function showDemo() {
  const b = $('#demo');
  b.setAttribute('aria-pressed', demo);
  b.querySelector('small').textContent = demo ? 'On: simple one-page demos' : 'Off: complex, multi-user ideas allowed';
}
$('#demo').addEventListener('click', () => {
  demo = !demo; store.set('ig.demo', demo ? '' : 'off'); showDemo();
  if (ideas.length && !spinning) $('#status').textContent = `DEMO READY is ${demo ? 'on' : 'off'}. Spin again for ideas in this mode.`;
});
showDemo();
const DEMO_RULES = `DEMO READY mode is on. Every idea must be demoable end to end, from first screen to result, on a single web page running locally in Safari on an iMac:
- one user at a time; no real accounts, no passwords, no PIN numbers; if sign-in matters, a one-click "Continue as demo user" or a choice of ready-made personas
- an easy, linear user flow of a few steps, with mock data so it works offline and instantly
- simple in scope: one core idea, no back end, no integrations, no admin consoles
- self-explaining: the page says what it is for, and every step tells the user what to do next
- avoid browser features Safari lacks or handles badly (for example Chrome-only speech recognition)`;
const FULL_RULES = 'DEMO READY mode is off. Ideas may be ambitious, multi-user products with roles, accounts, integrations and back-end services where that suits the conditions.';

function parseJson(text) {
  const t = String(text).replace(/```(?:json)?/g, '');
  const i = t.search(/[\[{]/), j = Math.max(t.lastIndexOf(']'), t.lastIndexOf('}'));
  return JSON.parse(t.slice(i, j + 1));
}
async function callApi(prompt) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': store.get('ig.key'),
      'anthropic-version': '2026-10-21',
      'anthropic-beta': 'server-side-fallback-2026-07-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: store.get('ig.model') || 'claude-opus-5-5',
      max_tokens: 16000,
      fallbacks: 'default',
      output_config: {effort: 'medium'},
      messages: [{role: 'user', content: prompt}]
    })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j?.error?.message || `API error ${r.status}`);
  if (j.stop_reason === 'refusal') throw new Error('Claude declined this request.');
  return parseJson((j.content || []).filter(b => b.type === 'text').map(b => b.text).join(''));
}
async function engine() {
  const s = await sampleNs();
  if (s) return {name: 'claude', ask: p => s.json(p, {modelTier: 'default'})};
  if (store.get('ig.key')) return {name: 'api', ask: callApi};
  return null;
}

const lineText = () => lineup.map(l => `- ${l.cat.reelLabel || l.cat.name}: ${l.cond.label}${l.cond.detail ? ` (${l.cond.detail})` : ''}`).join('\n');
const IDEA_KEYS = '{"title","oneLiner","howItWorks","whyItSells","assets","risks","pocScope"}';
// {{name}} placeholders a promptTemplate may use. {{#each lineup}}…{{/each}} becomes the line-up.
function fillTemplate(tpl) {
  const vars = {ideasPerSpin: IDEAS, subject: D.subject, organisation: D.organisation || 'the organisation', ideaRole: D.ideaRole, language: D.language};
  return tpl.replace(/{{#each lineup}}[\s\S]*?{{\/each}}\n?/, lineText() + '\n')
    .replace(/{{(\w+)}}/g, (m, k) => k in vars ? vars[k] : m)
    .replace(/"cambridgeAssets"/g, '"assets"');
}
function ideasPrompt() {
  const tpl = DATA.meta?.usage?.promptTemplate || DATA.meta?.promptTemplate;
  const p = tpl ? fillTemplate(tpl)
    : `You are ${D.ideaRole}. Generate ${IDEAS} distinct, realistic product ideas for ${D.subject} that satisfy ALL of these conditions:\n${lineText()}\nFor each idea return JSON: ${IDEA_KEYS}.`;
  return p + `\n\nReturn only a JSON array of exactly ${IDEAS} objects with the keys ${IDEA_KEYS} and string values. Titles are short product names (2 to 5 words). Each other field is one to three sentences. "assets" names the existing content, data, expertise or brands${D.organisation ? ` of ${D.organisation}` : ''} the idea builds on. pocScope says what a two-to-four-week proof of concept would build and test. Make the ${IDEAS} ideas genuinely different from one another. Use ${D.language}.${D.context ? `\n\nBackground: ${D.context}` : ''}\n\n${demo ? DEMO_RULES : FULL_RULES}`;
}
function briefPrompt(idea) {
  return `You are ${D.briefRole}, working on ${D.subject}. Turn the idea below into a proof-of-concept brief. The brief will be pasted into an automated POC software factory that turns a written description into tickets and then a working web artifact, so it must be concrete, buildable in two to four weeks, and free of marketing language.

Spin conditions the idea must respect:
${lineText()}

Idea:
${JSON.stringify(idea, null, 2)}

Return only a JSON object with these keys:
{"summary": "2-3 sentences: what the POC is and what it proves",
 "problem": "the problem for the customer and the end user",
 "users": "primary and secondary users",
 "coreFeatures": ["5-8 features the POC must have, each one sentence"],
 "userJourney": ["4-7 steps a user takes in the POC"],
 "contentAndData": "content, sample data and existing assets the POC uses",
 "techApproach": "how to build it as a web prototype, including any AI use and safeguards",
 "successCriteria": ["3-5 measurable criteria for the POC"],
 "outOfScope": ["3-5 things the POC deliberately leaves out"],
 "openQuestions": ["2-4 questions to resolve with stakeholders"],
 "buildSummary": {
   "stack": "one short line; React + Vite single-page app unless the idea truly needs something else",
   "dataStore": "one short line; usually mock data in local JSON, no backend",
   "anthropicKey": "one short line: 'Not needed' if the POC does not call Claude; otherwise how the user supplies their own key (for example pasted into a settings panel and kept in localStorage, or VITE_ANTHROPIC_API_KEY in .env.local, never committed)",
   "audience": "one short line: who the app is for",
   "style": "one short line: a visual style that suits that audience",
   "scope": "one short line: the few screens in the single core flow"}}
${ideasDemo ? 'Keep the POC deliberately simple: one core user flow and as few screens as possible, so it can be built quickly.' : 'Scope the POC realistically: it may cover several roles and flows, but say which slice to build first.'} Use ${D.language}.${D.context ? `\n\nBackground: ${D.context}` : ''}\n\n${ideasDemo ? DEMO_RULES + '\nAdd to buildSummary a "demo" key: one short line on how the demo runs (local, Safari on an iMac, sign-in approach, mock data).' : FULL_RULES}`;
}

/* ---------- offline drafts ----------
   Used when Claude is not reachable. They only recombine the line-up, so they
   work for any domain; Claude writes far better ideas. */
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const named = l => `${l.cat.reelLabel || l.cat.name}: ${l.cond.label}`;
function offlineIdeas() {
  const n = lineup.length, at = k => lineup[((k % n) + n) % n];
  const shapes = [
    ['studio', 'A self-serve tool', 'Users work through short guided sessions'],
    ['pathway', 'A guided programme', 'A short set-up step tailors a step-by-step pathway'],
    ['co-pilot', 'An assistant for the people who run the service', 'Staff pick a goal and the tool drafts the next steps for them to review'],
    ['companion', 'A companion for the people around the main user', 'Short updates and tasks keep everyone involved'],
    ['challenge', 'A deliberately constrained product', 'The constraint shapes every screen']
  ];
  return Array.from({length: IDEAS}, (_, k) => {
    const [noun, kind, how] = shapes[k % shapes.length];
    const main = at(k), b = at(k + 1), c = at(k + 2), d = at(k + 3);
    return {
      title: `${main.cond.label.split(/[,:(]/)[0].trim().split(/\s+/).slice(0, 4).join(' ')} ${noun}`,
      oneLiner: `${kind} for ${D.subject}, built around "${main.cond.label}".`,
      howItWorks: `${how}. It is shaped by ${named(b)}${n > 2 ? ` and ${named(c)}` : ''}.`,
      whyItSells: n > 3 ? `It answers ${named(d)} in a way that is easy to trial.` : 'It is small enough to trial quickly and easy to explain.',
      assets: D.organisation ? `Existing ${D.organisation} content, data and expertise.` : 'Existing content, data and expertise in the organisation.',
      risks: `Every condition in the line-up must hold at once: ${lineup.map(l => l.cond.label).join('; ')}.`,
      pocScope: `A clickable web prototype of the core flow with mock data, tested with a handful of real users.`
    };
  });
}
function offlineBrief(idea) {
  return {
    summary: `${idea.oneLiner} The POC tests whether the core loop works and is wanted.`,
    problem: idea.whyItSells, users: 'The primary user, the people who support them, and the buyer.',
    coreFeatures: [idea.howItWorks, ...lineup.slice(0, 5).map(l => `Respects ${named(l)}.`)],
    userJourney: ['The user opens the app and sees what it is for.', 'A short set-up step.', 'The user completes the core task.', 'Feedback is shown and saved.', 'A summary view shows the result.'],
    contentAndData: idea.assets, techApproach: 'Single-page web prototype with mock data; any AI output runs behind a review step with clear labelling.',
    successCriteria: [idea.pocScope, 'Users rate it useful in a short survey.', 'The team can say which condition mattered most.'],
    outOfScope: ['Payments and accounts beyond a demo login.', 'Integration with existing systems.', 'Full content coverage.'],
    openQuestions: [idea.risks, 'Who owns the pilot relationship?'],
    buildSummary: {
      anthropicKey: /\bAI\b|generative|chatbot|assistant|co-pilot/i.test(idea.howItWorks + ' ' + idea.oneLiner + ' ' + lineup.map(l => l.cond.label).join(' '))
        ? 'Needed for the AI feature: the user pastes their own Anthropic key into a settings panel, kept in localStorage only.'
        : 'Not needed.',
      scope: 'Three to five screens along one core flow.'
    }
  };
}

/* ---------- rendering ideas ---------- */
const str = v => Array.isArray(v) ? v.join(' ') : String(v ?? '');
const list = v => (Array.isArray(v) ? v : String(v ?? '').split(/\n+/)).map(s => String(s).replace(/^[-*\d.\s]+/, '').trim()).filter(Boolean);

function clearIdeas() { ideas = []; briefs.clear(); }
function showLoading() {
  $('#ideas').hidden = false; $('#detail').hidden = true;
  $('#source').textContent = '';
  $('#ideaGrid').innerHTML = Array.from({length: IDEAS}, () => '<div class="idea skel" aria-hidden="true"><i></i><i></i><i></i></div>').join('');
}

async function generate(id) {
  clearIdeas(); showLoading();
  let res = null, why = '';
  ideasDemo = demo;
  try {
    const eng = await engine();
    if (eng) { res = await eng.ask(ideasPrompt()); source = eng.name; }
  } catch (e) { why = e.message || String(e); }
  if (id !== spinId) return;
  if (!Array.isArray(res) || !res.length) { res = offlineIdeas(); source = 'offline'; }
  ideas = res.slice(0, IDEAS).map(o => ({
    title: str(o.title) || 'Untitled idea', oneLiner: str(o.oneLiner), howItWorks: str(o.howItWorks), whyItSells: str(o.whyItSells),
    assets: str(o.assets ?? o.cambridgeAssets), risks: str(o.risks), pocScope: str(o.pocScope)
  }));
  $('#source').textContent = source === 'offline'
    ? `Offline drafts from templates${why ? ` (Claude was not reached: ${why})` : ''}. Add an API key under Idea engine for ideas written by Claude.`
    : 'Written by Claude from this line-up.';
  $('#source').textContent += ideasDemo ? ' DEMO READY: simple one-page demos.' : ' DEMO READY off: complex ideas allowed.';
  $('#ideaGrid').innerHTML = ideas.map((o, i) => `
    <button class="idea" type="button" aria-pressed="false" data-i="${i}">
      <span class="n">${i + 1}</span><b>${esc(o.title)}</b><span>${esc(o.oneLiner)}</span>
    </button>`).join('');
  $('#status').textContent = 'Pick an idea for its POC brief, or spin again.';
}
$('#ideaGrid').addEventListener('click', e => {
  const b = e.target.closest('.idea[data-i]'); if (b) openIdea(+b.dataset.i);
});

const GUIDE = 'The app must explain itself and guide users at every stage: say what it is for on the first screen, keep one clear user flow, and use simple buttons to move from each step to the next.';
const PRO = 'Always slick and professional.';
const DEMO_LINE = 'One web page, no passwords or PINs, one-click demo sign-in, easy linear flow, mock data, self-explaining from start to finish.';
function buildSummary(b) {
  const s = (b.buildSummary && typeof b.buildSummary === 'object') ? b.buildSummary : {};
  const one = (v, fb) => str(v).trim() || fb;
  let style = one(s.style, 'Clean and modern, suited to the audience.');
  if (!/professional/i.test(style)) style = style.replace(/\.?$/, '. ') + PRO;
  return [
    ['Technical stack', one(s.stack, 'React + Vite single-page app.')],
    ['Data store', one(s.dataStore, 'Mock data in local JSON files; no backend.')],
    ['Anthropic key', one(s.anthropicKey, 'Not needed.')],
    ['Audience', one(s.audience, str(b.users))],
    ['Style', style],
    ['Guidance', GUIDE],
    ['Scope', one(s.scope, 'Keep it simple: one core flow, as few screens as possible.')],
    ...(b.demo ? [['Demo ready', one(s.demo, 'Runs locally in Safari on an iMac.') + ' ' + DEMO_LINE]] : [])
  ];
}
const summaryText = (idea, b) => [`Build summary: ${idea.title}`, ...buildSummary(b).map(([k, v]) => `- ${k}: ${v}`)].join('\n');

function factoryText(idea, b) {
  const sec = (h, v) => Array.isArray(v) ? `${h}\n${v.map(x => `- ${x}`).join('\n')}` : `${h}\n${v}`;
  return [
    `POC: ${idea.title}`, b.summary, '',
    sec('Spin conditions', lineup.map(l => `${l.cat.reelLabel || l.cat.name}: ${l.cond.label}`)), '',
    sec('Problem', b.problem), '', sec('Users', b.users), '',
    sec('Core features', list(b.coreFeatures)), '',
    `User journey\n${list(b.userJourney).map((x, i) => `${i + 1}. ${x}`).join('\n')}`, '',
    sec('Content and data', b.contentAndData), '', sec('Technical approach', b.techApproach), '',
    sec('Success criteria', list(b.successCriteria)), '', sec('Out of scope', list(b.outOfScope)), '',
    sec('Open questions', list(b.openQuestions)), '',
    summaryText(idea, b)
  ].join('\n');
}

async function openIdea(i) {
  const idea = ideas[i]; if (!idea) return;
  document.querySelectorAll('.idea[data-i]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
  const d = $('#detail'); d.hidden = false; d.dataset.i = i;
  d.innerHTML = `
    <h3>${esc(idea.title)}</h3>
    <p class="lead">${esc(idea.oneLiner)}</p>
    <ul class="chips">${lineup.map(l => `<li>${esc(l.cat.reelLabel || l.cat.name)}: <b>${esc(l.cond.label)}</b></li>`).join('')}</ul>
    <div class="cols">
      <dl class="facts">
        <dt>How it works</dt><dd>${esc(idea.howItWorks)}</dd>
        <dt>Why it sells</dt><dd>${esc(idea.whyItSells)}</dd>
        <dt>${esc(D.assetsLabel)}</dt><dd>${esc(idea.assets)}</dd>
        <dt>Risks</dt><dd>${esc(idea.risks)}</dd>
        <dt>POC scope</dt><dd>${esc(idea.pocScope)}</dd>
      </dl>
      <div class="brief">
        <div class="brief-head"><h4>POC brief for the factory</h4><button class="copy" type="button" disabled>Copy brief</button></div>
        <div class="brief-body"><p class="waiting">Writing the brief</p></div>
      </div>
    </div>
    <section class="summary" aria-label="Build summary"><div class="brief-head"><h4>Build summary</h4><button class="copy copy-sum" type="button" disabled>Copy summary</button></div><div class="sum-body"><p class="waiting">Summarising</p></div></section>`;
  d.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'});

  let b = briefs.get(i), note = '';
  if (!b) {
    try {
      const eng = source === 'offline' ? null : await engine();
      if (eng) b = await eng.ask(briefPrompt(idea));
    } catch (e) { note = `Claude was not reached (${e.message || e}), so this is an offline draft.`; }
    if (!b || typeof b !== 'object' || Array.isArray(b)) { b = offlineBrief(idea); if (!note && source === 'offline') note = 'Offline draft from templates.'; }
    if (b.demo === undefined) b.demo = ideasDemo;
    briefs.set(i, b);
  }
  if (d.dataset.i != i) return;
  const ul = v => `<ul>${list(v).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  d.querySelector('.brief-body').innerHTML = `
    <p>${esc(str(b.summary))}</p>
    <h5>Problem</h5><p>${esc(str(b.problem))}</p>
    <h5>Users</h5><p>${esc(str(b.users))}</p>
    <h5>Core features</h5>${ul(b.coreFeatures)}
    <h5>User journey</h5><ol>${list(b.userJourney).map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <h5>Content and data</h5><p>${esc(str(b.contentAndData))}</p>
    <h5>Technical approach</h5><p>${esc(str(b.techApproach))}</p>
    <h5>Success criteria</h5>${ul(b.successCriteria)}
    <h5>Out of scope</h5>${ul(b.outOfScope)}
    <h5>Open questions</h5>${ul(b.openQuestions)}
    ${note ? `<p class="note">${esc(note)}</p>` : ''}`;
  d.querySelector('.sum-body').innerHTML = `<dl>${buildSummary(b).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  const wire = (btn, label, getText, box) => {
    btn.disabled = false;
    btn.onclick = async () => {
      const text = getText();
      try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; }
      catch (e) {
        const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'width:100%;min-height:200px;margin-top:12px;font:14px/1.5 inherit';
        box.append(ta); ta.select(); btn.textContent = 'Select and copy below';
      }
      setTimeout(() => btn.textContent = label, 2000);
    };
  };
  wire(d.querySelector('.brief .copy'), 'Copy brief', () => factoryText(idea, b), d.querySelector('.brief'));
  wire(d.querySelector('.copy-sum'), 'Copy summary', () => summaryText(idea, b), d.querySelector('.summary'));
}

/* ---------- settings ---------- */
$('#openSettings').addEventListener('click', async () => {
  const s = await Promise.race([sampleNs(), new Promise(r => setTimeout(() => r(null), 300))]);
  $('#engineState').textContent = s
    ? 'Ideas are written by Claude through this page. Nothing to set up.'
    : store.get('ig.key') ? 'Ideas are written by Claude with your API key.' : 'No Claude connection yet: ideas are offline drafts.';
  $('#keyFields').hidden = !!s;
  $('#apiKey').value = store.get('ig.key');
  $('#model').value = store.get('ig.model') || 'claude-opus-5-5';
  $('#settings').showModal();
});
$('#settingsForm').addEventListener('submit', () => {
  store.set('ig.key', $('#apiKey').value.trim());
  store.set('ig.model', $('#model').value.trim());
});
$('#clearKey').addEventListener('click', () => { store.set('ig.key', ''); $('#apiKey').value = ''; $('#settings').close(); });

boot();
}
