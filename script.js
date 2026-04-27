// ── HELPERS ──────────────────────────────────────────
const R4 = v => isFinite(v) ? Math.round(v*10000)/10000 : v > 0 ? '+∞' : '-∞';
const fN  = v => v < 0 ? `(${v})` : `${v}`;
const fSq = v => v < 0 ? `(${v})^2` : `${v}^2`;

// ── FUNCTION REGISTRY ──────────────────────────────────
const FUNCS = {
  rat1:  { f: x => (x*x-1)/(x-1),        str: '(x²−1)/(x−1)',   singularities: [1] },
  rat2:  { f: x => 1/x,                   str: '1/x',            singularities: [0] },
  rat3:  { f: x => (2*x+1)/(x-2),        str: '(2x+1)/(x−2)',  singularities: [2] },
  exp1:  { f: x => Math.exp(1/x),         str: 'e^(1/x)',        singularities: [0] },
  abs:   { f: x => Math.abs(x)/x,         str: '|x|/x',          singularities: [0] },
  sin:   { f: x => x===0?1:Math.sin(x)/x, str: 'sin(x)/x',      singularities: [] },
  obl:   { f: x => (x*x+x)/(x+2),        str: '(x²+x)/(x+2)',  singularities: [-2] },
  xlogx: { f: x => x<=0?NaN:x*Math.log(x), str: 'x·ln(x)',      singularities: [] },
  sinx:  { f: x => x===0?1:Math.sin(x)/x, str: 'sin(x)/x',     singularities: [] },
  expx:  { f: x => x*Math.exp(-x),        str: 'x·e^(−x)',      singularities: [] },
  conj:  { f: x => Math.sqrt(x+1)-Math.sqrt(x), str: '√(x+1)−√x', singularities: [] },
  dom:   { f: x => x*x/Math.exp(x),       str: 'x²/e^x',        singularities: [] },
};

// ── GRAPH ────────────────────────────────────────────
function drawGraph() {
  const canvas = document.getElementById('canvas-graph');
  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth || 880, H = canvas.offsetHeight || 280;
  canvas.width = W; canvas.height = H;
  const fname = document.getElementById('gf-func').value;
  const xmin  = +document.getElementById('gf-xmin').value || -6;
  const xmax  = +document.getElementById('gf-xmax').value || 6;
  const { f, singularities } = FUNCS[fname] || FUNCS.rat1;

  const pad = { l: 45, r: 20, t: 18, b: 35 };
  const gW = W - pad.l - pad.r, gH = H - pad.t - pad.b;

  // Sample points
  const N = W * 2;
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const x = xmin + i/N*(xmax - xmin);
    const nearSing = singularities.some(s => Math.abs(x-s) < (xmax-xmin)/N*3);
    if (nearSing) { pts.push(null); continue; }
    try {
      const y = f(x);
      pts.push(isFinite(y) && Math.abs(y) < 40 ? { x, y } : null);
    } catch { pts.push(null); }
  }

  const validYs = pts.filter(Boolean).map(p => p.y);
  const ymin = Math.max(-25, Math.min(...validYs, -0.5));
  const ymax = Math.min(25,  Math.max(...validYs, 0.5));

  const toX = x => pad.l + (x-xmin)/(xmax-xmin)*gW;
  const toY = y => pad.t + gH - (y-ymin)/(ymax-ymin)*gH;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);

  // Grid
  ctx.strokeStyle = '#dde1e8'; ctx.lineWidth = 0.8;
  for (let gx = Math.ceil(xmin); gx <= Math.floor(xmax); gx++) {
    const x = toX(gx);
    ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, pad.t+gH); ctx.stroke();
    if (gx !== 0) { ctx.fillStyle = '#7a8499'; ctx.font = '9px Roboto Mono,monospace'; ctx.fillText(gx, x-4, pad.t+gH+12); }
  }
  for (let gy = Math.ceil(ymin); gy <= Math.floor(ymax); gy++) {
    const y = toY(gy);
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l+gW, y); ctx.stroke();
    if (gy !== 0) { ctx.fillStyle = '#7a8499'; ctx.font = '9px Roboto Mono,monospace'; ctx.fillText(gy, 2, y+3); }
  }

  // Axes
  if (ymin < 0 && ymax > 0) {
    const y0 = toY(0);
    ctx.strokeStyle = '#18202c'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(pad.l, y0); ctx.lineTo(pad.l+gW, y0); ctx.stroke();
    ctx.fillStyle = '#18202c'; ctx.font = '10px Roboto Mono,monospace'; ctx.fillText('0', pad.l-16, y0+3);
  }
  if (xmin < 0 && xmax > 0) {
    const x0 = toX(0);
    ctx.strokeStyle = '#18202c'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x0, pad.t); ctx.lineTo(x0, pad.t+gH); ctx.stroke();
  }

  // Asymptotes verticales
  singularities.forEach(s => {
    if (s >= xmin && s <= xmax) {
      const xs = toX(s);
      ctx.strokeStyle = 'rgba(176,64,112,0.5)'; ctx.lineWidth = 1.2; ctx.setLineDash([5,3]);
      ctx.beginPath(); ctx.moveTo(xs, pad.t); ctx.lineTo(xs, pad.t+gH); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#b04070'; ctx.font = '9px Roboto Mono,monospace'; ctx.fillText(`x=${s}`, xs+3, pad.t+12);
    }
  });

  // Curve
  ctx.strokeStyle = '#2050a0'; ctx.lineWidth = 2;
  ctx.beginPath();
  let penUp = true;
  pts.forEach(p => {
    if (!p) { penUp = true; return; }
    const px = toX(p.x), py = toY(p.y);
    penUp ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    penUp = false;
  });
  ctx.stroke();

  // Label
  const fn = FUNCS[fname];
  ctx.fillStyle = '#2050a0'; ctx.font = 'bold 11px Roboto Mono,monospace';
  ctx.fillText(`y = ${fn ? fn.str : fname}`, pad.l+6, pad.t+14);
}
window.addEventListener('resize', drawGraph);
setTimeout(drawGraph, 100);

// ── CALCULATEUR LIMITES ───────────────────────────────
function evalFunc(fname, x) {
  const eps = 1e-12;
  switch(fname) {
    case 'rat1': return Math.abs(x-1)<eps ? NaN : (x*x-1)/(x-1);
    case 'rat2': return 1/x;
    case 'rat3': return Math.abs(x-2)<eps ? NaN : (2*x+1)/(x-2);
    case 'xlogx': return x<=0 ? NaN : x*Math.log(x);
    case 'sinx':  return Math.abs(x)<eps ? 1 : Math.sin(x)/x;
    case 'expx':  return x*Math.exp(-x);
    case 'conj':  return x<0 ? NaN : Math.sqrt(x+1)-Math.sqrt(x);
    case 'dom':   return x*x/Math.exp(x);
    default: return NaN;
  }
}

function calcLim() {
  const fname = document.getElementById('lim-func').value;
  const a     = +document.getElementById('lim-a').value;
  const side  = document.getElementById('lim-side').value;
  const el    = document.getElementById('lim-res');

  const steps = [1e-1, 1e-2, 1e-3, 1e-5, 1e-8, 1e-11];
  let lines = [];

  if (side === 'right' || side === 'both') {
    steps.forEach(d => {
      const x = a === Infinity ? 1e2 * (1/d) : a + d;
      const y = evalFunc(fname, x);
      lines.push(`x=${R4(x)} → f=${R4(y)}`);
    });
  }
  if (side === 'left' || side === 'both') {
    if (side === 'both') lines.push('---');
    steps.forEach(d => {
      const x = a - d;
      const y = evalFunc(fname, x);
      lines.push(`x=${R4(x)} → f=${R4(y)}`);
    });
  }
  el.textContent = lines.join('   |   ');
}
calcLim();

// ── CALCULATEUR ASYMPTOTES ────────────────────────────
const ASYFUNCS = {
  f1: { f: x => (2*x+1)/(x-3),     str:'(2x+1)/(x−3)',     av:[3],  ah:[2],  ao:null },
  f2: { f: x => (x*x-4)/(x-2),     str:'(x²−4)/(x−2)',     av:null, ah:null, ao:null, hole:[2,4] },
  f3: { f: x => (x*x+x)/(x+2),     str:'(x²+x)/(x+2)',     av:[-2], ah:null, ao:[1,-1] },
  f4: { f: x => 1/(x*x-1),         str:'1/(x²−1)',          av:[-1,1], ah:[0], ao:null },
  f5: { f: x => x*x*x/(x*x+1),     str:'x³/(x²+1)',         av:null, ah:null, ao:[1,0] },
};
function calcAsymptotes() {
  const key = document.getElementById('asy-func').value;
  const info = ASYFUNCS[key];
  const el = document.getElementById('asy-res');
  let lines = [];
  if (info.av && info.av.length) lines.push(`AV : x = ${info.av.join(', x = ')}`);
  else if (info.av === null) lines.push('Pas d\'asymptote verticale');
  if (info.ah !== null) lines.push(info.ah ? `AH : y = ${info.ah.join(', y = ')}` : 'Pas d\'asymptote horizontale');
  if (info.ao) lines.push(`AO : y = ${info.ao[0]}x ${info.ao[1]>=0?'+':''} ${info.ao[1]}`);
  if (info.hole) lines.push(`Trou (point exclu) en x=${info.hole[0]}, y→${info.hole[1]}`);
  el.textContent = lines.join('  |  ');
}
calcAsymptotes();

// ── CALCULATEUR TVI ──────────────────────────────────
function getTVIFunc(key) {
  switch(key) {
    case 'cubic': return x => x*x*x - 2;
    case 'cos':   return x => Math.cos(x) - x;
    case 'exp':   return x => Math.exp(x) - 3;
    case 'log':   return x => Math.log(x) + 1;
    case 'poly':  return x => x*x*x*x - 3*x + 1;
    default: return x => x;
  }
}
function calcTVI() {
  const key = document.getElementById('tvi-func').value;
  const a   = +document.getElementById('tvi-a').value;
  const b   = +document.getElementById('tvi-b').value;
  const eps = +document.getElementById('tvi-eps').value || 0.001;
  const el  = document.getElementById('tvi-res');
  const f   = getTVIFunc(key);

  let fa, fb;
  try { fa = f(a); fb = f(b); } catch(e) { el.textContent = 'Erreur dans le calcul'; return; }
  if (!isFinite(fa) || !isFinite(fb)) { el.textContent = 'f non définie sur [a,b]'; return; }

  if (fa * fb >= 0) {
    el.innerHTML = `f(${a})=${R4(fa)}, f(${b})=${R4(fb)} — même signe ⚠ TVI non applicable directement`;
    return;
  }

  // Dichotomie
  let lo = a, hi = b, iter = 0;
  while (hi - lo > eps && iter < 1000) {
    const m = (lo + hi) / 2;
    const fm = f(m);
    if (fa * fm <= 0) { hi = m; } else { lo = m; fa = fm; }
    iter++;
  }
  const c = (lo + hi) / 2;
  el.innerHTML = `TVI ✓ : f(${a})=${R4(f(a<lo?a:lo))}, f(${b})=${R4(f(hi))} — signes opposés\nSolution sur [${R4(lo)}, ${R4(hi)}] après ${iter} itérations\nc ≈ ${R4(c)}, f(c) ≈ ${R4(f(c))}`;
  if (window.MathJax) MathJax.typeset([el]);
}
calcTVI();

// ── PYODIDE ──────────────────────────────────────────
let pyodide = null, pyoLoad = false;
const origC = {};
document.querySelectorAll('.py-code').forEach(ta => { origC[ta.id] = ta.value; });
async function loadPyo() {
  if (pyodide) return true; if (pyoLoad) return false; pyoLoad = true;
  const st = document.getElementById('py-status'); st.textContent = '⏳ Chargement Python…';
  try {
    const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/pyodide/v0.25.1/full/pyodide.js';
    document.head.appendChild(s); await new Promise((res, rej) => { s.onload = res; s.onerror = rej; });
    pyodide = await window.loadPyodide();
    st.textContent = '✓ Python prêt'; st.classList.add('ready'); setTimeout(() => st.classList.add('hidden'), 3000);
    return true;
  } catch(e) { st.textContent = '✗ Erreur Python'; return false; }
}
async function runPy(id) {
  const code = document.getElementById(id+'-code').value;
  const out  = document.getElementById(id+'-out');
  out.className = 'py-out active'; out.textContent = '⏳ Exécution…'; out.style.color = '#888';
  const ok = await loadPyo();
  if (!ok) { out.className = 'py-out active error'; out.textContent = 'Python non disponible.'; return; }
  try {
    let stdout = ''; pyodide.setStdout({ batched: s => stdout += s + '\n' });
    await pyodide.runPythonAsync(code);
    out.className = 'py-out active'; out.style.color = '#a6e3a1'; out.textContent = stdout || '(aucune sortie)';
  } catch(e) { out.className = 'py-out active error'; out.textContent = '⚠ ' + e.message; }
}
function dlPy(id) {
  const code = document.getElementById(id+'-code').value;
  const fname = document.getElementById(id+'-code').closest('.py-block').querySelector('.py-title').textContent.trim();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' })); a.download = fname; a.click();
}
function rstPy(id) {
  document.getElementById(id+'-code').value = origC[id+'-code'];
  const out = document.getElementById(id+'-out'); out.className = 'py-out'; out.textContent = '';
}

// ── QCM ──────────────────────────────────────────────
const allQ = [
  { q:"\\(\\displaystyle\\lim_{x\\to 1}\\frac{x^2-1}{x-1}\\) vaut :",
    opts:["\\(0\\)","\\(1\\)","\\(2\\)","\\(+\\infty\\)"], ans: 2,
    exp:"Factorisation : \\(\\frac{(x-1)(x+1)}{x-1}=x+1\\to 2\\)." },
  { q:"La droite \\(y=\\ell\\) est une asymptote horizontale de \\(f\\) en \\(+\\infty\\) si :",
    opts:["\\(\\lim_{x\\to\\ell}f(x)=+\\infty\\)","\\(\\lim_{x\\to+\\infty}f(x)=\\ell\\)","\\(f(\\ell)=+\\infty\\)","\\(f\\) est croissante"], ans: 1,
    exp:"Par définition : \\(\\lim_{x\\to+\\infty}f(x)=\\ell\\in\\mathbb{R}\\) ⟺ AH \\(y=\\ell\\)." },
  { q:"\\(\\displaystyle\\lim_{x\\to+\\infty}\\frac{e^x}{x^{100}}\\) vaut :",
    opts:["\\(0\\)","\\(100\\)","\\(+\\infty\\)","\\(1\\)"], ans: 2,
    exp:"Croissance comparée : l'exponentielle l'emporte sur tout polynôme." },
  { q:"\\(\\displaystyle\\lim_{x\\to 0^+}x\\ln x\\) vaut :",
    opts:["\\(0\\)","\\(-\\infty\\)","\\(1\\)","\\(-1\\)"], ans: 0,
    exp:"Résultat classique : \\(\\lim_{x\\to 0^+}x\\ln x=0\\) (démonstration par substitution \\(t=-\\ln x\\))." },
  { q:"Le théorème des valeurs intermédiaires garantit l'existence d'une solution de \\(f(x)=k\\) sur \\([a,b]\\) si :",
    opts:["\\(f\\) est dérivable sur \\([a,b]\\)","\\(f\\) est continue sur \\([a,b]\\) et \\(k\\) est compris entre \\(f(a)\\) et \\(f(b)\\)","\\(f(a)=f(b)\\)","\\(f\\) est croissante"], ans: 1,
    exp:"C'est exactement l'hypothèse du TVI : continuité + \\(k\\) entre \\(f(a)\\) et \\(f(b)\\)." },
  { q:"La forme indéterminée \\(\\frac{\\infty}{\\infty}\\) est levée en divisant par :",
    opts:["La somme des termes","La plus grande puissance de \\(x\\)","Le terme constant","Le coefficient dominant du numérateur"], ans: 1,
    exp:"On divise numérateur et dénominateur par la plus grande puissance présente pour identifier la limite." },
  { q:"\\(f\\) est continue en \\(a\\) si et seulement si :",
    opts:["\\(f'(a)\\) existe","\\(\\lim_{x\\to a}f(x)=f(a)\\)","\\(f\\) est croissante en \\(a\\)","\\(f(a)=0\\)"], ans: 1,
    exp:"Définition : continuité en \\(a\\) ⟺ la limite existe (finie) et est égale à \\(f(a)\\)." },
  { q:"La méthode de dichotomie converge en \\(n\\) itérations vers une précision de :",
    opts:["\\(\\frac{b-a}{n}\\)","\\((b-a)\\cdot 2^{-n}\\)","\\((b-a)^n\\)","\\(\\frac{1}{n^2}\\)"], ans: 1,
    exp:"Chaque itération divise l'intervalle par 2 : après \\(n\\) étapes, la longueur est \\((b-a)/2^n\\)." },
  { q:"Quelle est l'asymptote oblique de \\(f(x)=\\frac{x^2+1}{x}\\) en \\(+\\infty\\) ?",
    opts:["\\(y=x\\)","\\(y=x+1\\)","\\(y=x-1\\)","\\(y=1\\)"], ans: 0,
    exp:"\\(f(x)=x+\\frac{1}{x}\\), donc \\(f(x)-x=\\frac{1}{x}\\to 0\\). L'AO est \\(y=x\\)." },
  { q:"\\(\\displaystyle\\lim_{x\\to+\\infty}\\frac{\\ln x}{x}\\) vaut :",
    opts:["\\(1\\)","\\(+\\infty\\)","\\(0\\)","\\(-1\\)"], ans: 2,
    exp:"Croissance comparée : \\(\\ln x\\ll x\\) quand \\(x\\to+\\infty\\), donc \\(\\frac{\\ln x}{x}\\to 0\\)." },
  { q:"La droite \\(x=a\\) est une asymptote verticale si :",
    opts:["\\(f(a)=0\\)","\\(\\lim_{x\\to a}|f(x)|=+\\infty\\)","\\(f'(a)\\) n'existe pas","\\(f\\) n'est pas définie sur \\(\\mathbb{R}\\)"], ans: 1,
    exp:"AV en \\(x=a\\) ⟺ \\(\\lim_{x\\to a^+}|f(x)|=+\\infty\\) ou \\(\\lim_{x\\to a^-}|f(x)|=+\\infty\\)." },
  { q:"Pour lever la FI \\(\\infty-\\infty\\) avec des racines carrées, on utilise :",
    opts:["La factorisation par \\(x\\)","Le développement de Taylor","La multiplication par la quantité conjuguée","La règle de L'Hôpital (hors programme)"], ans: 2,
    exp:"Ex. : \\(\\sqrt{x+1}-\\sqrt{x}=\\frac{1}{\\sqrt{x+1}+\\sqrt{x}}\\to 0\\). La conjuguée lève la FI." },
];

let curQ=[], answered={}, cSec=0, cPaused=false, cIntv=null;
function shuf(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
function pad2(n){return String(n).padStart(2,'0');}

function newQCM(){
  answered={}; curQ=shuf(allQ).slice(0,8);
  document.getElementById('qcm-r').classList.remove('active');
  document.getElementById('sc-v').textContent='0 / 0';
  resetC(); startC(); renderQ();
}
function renderQ(){
  const c=document.getElementById('qcm-c');
  c.innerHTML=curQ.map((q,qi)=>`
    <div class="qcm-q" id="qq-${qi}">
      <div class="qcm-question">${qi+1}. ${q.q}</div>
      <div class="qcm-opts">
        ${q.opts.map((o,oi)=>`
          <div class="qcm-opt" id="opt-${qi}-${oi}" onclick="selO(${qi},${oi})">
            <span class="opt-l">${String.fromCharCode(65+oi)}</span><span>${o}</span>
          </div>`).join('')}
      </div>
      <div class="qcm-fb" id="fb-${qi}"></div>
    </div>`).join('');
  if(window.MathJax) MathJax.typeset([c]);
}
function selO(qi,oi){
  if(answered[qi]!==undefined)return;
  document.querySelectorAll(`#qq-${qi} .qcm-opt`).forEach(e=>e.classList.remove('selected'));
  document.getElementById(`opt-${qi}-${oi}`).classList.add('selected');
  answered[qi]=oi;
}
function submitQCM(){
  let sc=0,tot=curQ.length;
  curQ.forEach((q,qi)=>{
    const ch=answered[qi];
    const qEl=document.getElementById(`qq-${qi}`), fb=document.getElementById(`fb-${qi}`);
    q.opts.forEach((_,oi)=>{
      const el=document.getElementById(`opt-${qi}-${oi}`);
      el.classList.add('disabled');
      if(oi===q.ans) el.classList.add('correct');
      if(ch===oi&&ch!==q.ans) el.classList.add('wrong');
    });
    if(ch===q.ans){sc++;qEl.classList.add('correct');fb.innerHTML=`✓ Correct ! ${q.exp}`;}
    else{qEl.classList.add('wrong');fb.innerHTML=`✗ ${ch===undefined?'Non répondu. ':''}Réponse : <strong>${q.opts[q.ans]}</strong>. ${q.exp}`;}
    fb.classList.add('active');
  });
  document.getElementById('sc-v').textContent=`${sc} / ${tot}`;
  const pct=Math.round(sc/tot*100);
  const msg=pct>=87?'🏆 Excellent — maîtrise complète des limites !':pct>=62?'👍 Bien ! Quelques notions à revoir.':'📚 À retravailler — relisez les définitions et théorèmes.';
  document.getElementById('r-sc').textContent=`${sc} / ${tot} — ${pct} %`;
  document.getElementById('r-msg').textContent=msg;
  document.getElementById('qcm-r').classList.add('active');
  if(window.MathJax) MathJax.typeset([document.getElementById('qcm-r'), document.getElementById('qcm-c')]);
  stopC();
}
function startC(){stopC();cPaused=false;document.getElementById('btn-c').textContent='Pause';cIntv=setInterval(()=>{if(!cPaused){cSec++;document.getElementById('c-d').textContent=`${pad2(Math.floor(cSec/60))}:${pad2(cSec%60)}`;}},1000);}
function stopC(){clearInterval(cIntv);cIntv=null;}
function resetC(){stopC();cSec=0;cPaused=false;document.getElementById('c-d').textContent='00:00';document.getElementById('btn-c').textContent='Pause';}
function toggleC(){cPaused=!cPaused;document.getElementById('btn-c').textContent=cPaused?'Reprendre':'Pause';}

newQCM();

// ── SCROLL REVEAL & NAV ──────────────────────────────
const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible');}),{threshold:0.07});
document.querySelectorAll('section').forEach(s=>io.observe(s));
const navLinks=document.querySelectorAll('nav a');
window.addEventListener('scroll',()=>{
  let cur='';
  document.querySelectorAll('main section').forEach(s=>{if(window.scrollY>=s.offsetTop-130)cur=s.id;});
  navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+cur));
},{passive:true});