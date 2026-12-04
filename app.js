(() => {
const key = document.body.dataset.p, C = CFG[key];
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const BM = C.bands || [17, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 999];
const bi = (arr, a) => arr.findIndex(m => a <= m);
const KL = C.keyLen || 1, DATA = {};
for (const t in RATES[key]) { DATA[t] = {}; RATES[key][t].trim().split('\n').forEach(l => { const a = l.trim().split(/\s+/).map(Number); DATA[t][a.slice(0, KL).join('_')] = a.slice(KL); }); }
const SIS = C.thrSi ? [] : Object.keys(DATA.A).map(Number);
const zones = C.zones === null ? null : (C.zones || [['A', 'Zone A'], ['B', 'Zone B'], ['C', 'Zone C']]);
const today = new Date().toISOString().slice(0, 10);
const st = document.documentElement.style; st.setProperty('--a1', C.c1); st.setProperty('--a2', C.c2);
document.title = C.name + ' – Premium Calculator';
let uid = 0, type = C.types[0], last = null;

const ZT = C.zoneText || ['A – Delhi NCR (Delhi, Faridabad, Palwal, Gurugram, Rohtak, Jhajjar, Ghaziabad, Gautam Buddh Nagar, Bulandshahr), Ahmedabad, Gandhinagar, Vadodara, Surat, Mumbai, Mumbai Suburban, Thane, Raigad, Palghar',
  'B – Ahmednagar, Amritsar, Anand, Bengaluru, Bhopal, Chennai, Coimbatore, Dakshina Kannada, Ernakulam, Howrah, Hyderabad, Indore, Jaipur, Jalgaon, Jodhpur, Kanpur Nagar, Kheda, Kolhapur, Kolkata, Kottayam, Krishna, Lucknow, Ludhiana, Nagpur, Nashik, North 24 Parganas, Pune, Rajkot, Ranga Reddy, Solapur, Thiruvananthapuram, Tiruvallur, Valsad, Visakhapatnam', 'C – Rest of India'].map(z => 'Zone ' + z).join('<br><br>');
const DIS = ['Diabetes', 'Hypertension', 'Heart disease', 'Asthma / COPD', 'Thyroid', 'Kidney disease', 'Cancer history', 'Obesity', 'Other'];
const siOpts = () => {
  if (C.thrSi) return Object.keys(C.thrSi).map(t => `<optgroup label="Threshold ${t} Lakhs">${C.thrSi[t].map(l => `<option value="${t}|${l * 1e5}" ${t === '5' && l === 5 ? 'selected' : ''}>Threshold ${t} Lakhs – SI ${l} Lakhs</option>`).join('')}</optgroup>`).join('');
  const d = SIS.includes(500000) ? 500000 : SIS[0]; return SIS.map(s => `<option value="${s}" ${s === d ? 'selected' : ''}>₹${s.toLocaleString('en-IN')}</option>`).join('');
};
const dc = C.daily;
const dailyOpts = dc ? '<option value="0">Not required</option>' + (dc.kind === 'fixed' ? Object.keys(dc.t).map(k => `<option value="${k}">₹${(+k).toLocaleString('en-IN')} per day</option>`).join('') : '<option value="1">Include</option>') : '';

const o = [];
if (zones) o.push(`<label>${C.zoneText ? 'Zone' : 'Zone'}<select id="zone">${zones.map(z => `<option value="${z[0]}">${z[1]}</option>`).join('')}</select></label>`);
o.push(`<label>Type of policy<div class="seg" id="seg">${C.types.map((t, i) => `<button type="button" data-t="${t}" class="${i ? '' : 'on'}">${t === 'individual' ? 'Individual' : 'Floater'}</button>`).join('')}</div></label>`);
if (dc) o.push(`<label>Daily cash allowance<select id="daily">${dailyOpts}</select></label>`);
if (C.mat) o.push('<label class="chk" style="margin-top:19px"><input type="checkbox" id="mat">Maternity &amp; new-born cover</label>');
if (C.adj) o.push('<label>Renewal experience adjustment<select id="adj"><option value="0">None / fresh policy</option><option value="-20">20% decrease (loss ratio ≤ 50%)</option><option value="-10">10% decrease (50–65%)</option><option value="10">10% increase (100–125%)</option><option value="20">20% increase (&gt; 125%)</option></select></label>');
if (C.channel) o.push(`<label>Channel discount<select id="chan"><option value="0">None</option>${C.channel.map(c => `<option value="${c.p}">${c.l}</option>`).join('')}</select></label>`);
if (C.ncd) o.push(`<label>No claim discount % (renewal)<input type="number" id="ncd" min="0" max="${C.ncd}" placeholder="0 – ${C.ncd}"></label>`);
if (C.opts) C.opts.forEach(x => o.push(`<label class="chk"><input type="checkbox" id="o_${x.id}">${x.l}</label>`));

document.getElementById('app').innerHTML = `<div class="wrap">
<a class="back" href="index.html">← All products</a>
<header class="top"><span class="badge">${C.short}</span><h1>${C.name}</h1><p>${C.tagline}</p>
<div class="chips"><span class="chip">UIN ${C.uin}</span>${C.caps.map(c => `<span class="chip">${c}</span>`).join('')}</div></header>
<section class="card"><h2><i>1</i>Policy options</h2><div class="grid">${o.join('')}</div>
${zones ? `<details><summary>Which zone applies? (by proposer's place of residence)</summary><p>${ZT}</p></details>` : ''}
<div class="sub"><h3>Pre-existing disease loading</h3><p>Add the underwriting loading % for each condition and choose who it applies to. Multiple loadings add up.</p>
<div id="loads"></div><button class="btn ghost" id="addL" type="button">+ Add loading</button></div></section>
<section class="card"><h2><i>2</i>Members</h2><div id="rows"></div><button class="btn ghost" id="addR" type="button">+ Add row</button></section>
<div class="err" id="err"></div>
<button class="btn go" id="calc" type="button">Calculate premium</button>
<div id="out"></div>
<datalist id="dis">${DIS.map(d => `<option value="${d}">`).join('')}</datalist></div>`;

const rowsEl = $('#rows');
function addRow() {
  const id = ++uid, n = $$('.row').length, d = document.createElement('div');
  d.className = 'row'; d.dataset.id = id;
  const rel = ['Self', 'Spouse', 'Child', 'Parent'][n === 0 ? 0 : n === 1 ? 1 : 2];
  d.innerHTML = `<label>Name<input class="nm" placeholder="Full name"></label>
<label>Date of birth<input type="date" class="dob" max="${today}"><small class="age"></small></label>
${C.gender ? '<label>Gender<select class="gn"><option>Male</option><option>Female</option></select></label>' : ''}
${C.relation ? `<label class="rel">Relation<select class="rl">${['Self', 'Spouse', 'Child', 'Parent'].map(r => `<option ${r === rel ? 'selected' : ''}>${r}</option>`).join('')}</select></label>` : ''}
<label>${C.thrSi ? 'Threshold &amp; sum insured' : 'Sum insured'}<select class="si">${siOpts()}</select></label>
<button class="del" type="button" title="Delete row">🗑<span> Delete row</span></button>`;
  rowsEl.appendChild(d);
  if (type === 'floater' && n) $('.si', d).value = $('.si', rowsEl).value;
  refreshTargets();
}
function ageOf(s) {
  const [y, m, dd] = s.split('-').map(Number), t = new Date();
  let a = t.getFullYear() - y; if (t.getMonth() + 1 < m || (t.getMonth() + 1 === m && t.getDate() < dd)) a--;
  return { a, days: Math.floor((t - new Date(y, m - 1, dd)) / 864e5) };
}
function ageNote(a, days) {
  if (a < 18 && days < 91) return ['Below 91 days – not eligible', 1];
  if (C.ageRange && (a < C.ageRange[0] || a > C.ageRange[1])) return [`Age ${a} – outside ${C.ageRange[0]}–${C.ageRange[1]}`, 1];
  if (a >= 18 && C.adultMax && a > C.adultMax) return [`Age ${a} – renewal rate only`, 1];
  return [`Age ${a} yrs`, 0];
}
function refreshTargets() {
  const opts = '<option value="all">All members</option>' + $$('.row').map((r, i) => `<option value="${r.dataset.id}">${$('.nm', r).value.trim() || 'Member ' + (i + 1)}</option>`).join('');
  $$('.lt').forEach(s => { const v = s.value; s.innerHTML = opts; if ([...s.options].some(x => x.value === v)) s.value = v; });
}
function addLoad() {
  const d = document.createElement('div'); d.className = 'lrow';
  d.innerHTML = '<input class="ln" list="dis" placeholder="Disease"><input class="lp" type="number" min="0" max="500" step="5" placeholder="%"><select class="lt"></select><button class="ldel" type="button">✕</button>';
  $('#loads').appendChild(d); refreshTargets();
}
const syncSI = v => $$('.si').forEach(s => s.value = v);

document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('#addR')) addRow();
  else if (t.closest('#addL')) addLoad();
  else if (t.closest('.ldel')) t.closest('.lrow').remove();
  else if (t.closest('.del')) {
    const r = t.closest('.row');
    if ($$('.row').length > 1) r.remove(); else { $('.nm', r).value = ''; $('.dob', r).value = ''; $('.age', r).textContent = ''; }
    refreshTargets();
  } else if (t.closest('#seg button')) {
    const b = t.closest('button'); type = b.dataset.t;
    $$('#seg button').forEach(x => x.classList.toggle('on', x === b));
    rowsEl.classList.toggle('floater', type === 'floater'); rowsEl.parentElement.classList.toggle('floater', type === 'floater');
    if (type === 'floater') syncSI($('.si').value);
  } else if (t.closest('#calc')) calc();
  else if (t.closest('#wa')) window.open('https://wa.me/?text=' + encodeURIComponent(waText(last)), '_blank');
  else if (t.closest('#pdf')) makePdf(last);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.classList.contains('nm')) refreshTargets();
  if (t.classList.contains('dob')) {
    const sm = $('.age', t.closest('label'));
    if (t.value) { const { a, days } = ageOf(t.value), [msg, w] = ageNote(a, days); sm.textContent = msg; sm.className = 'age' + (w ? ' w' : ''); } else sm.textContent = '';
  }
  if (t.classList.contains('si') && type === 'floater') syncSI(t.value);
});

function floaterPct(m) {
  const f = C.floater;
  if (f === 'fmp') {
    const ad = m.filter(x => x.rel === 'Self' || x.rel === 'Spouse'), ch = m.filter(x => x.rel === 'Child').length, pa = m.filter(x => x.rel === 'Parent').length;
    const el = Math.max(0, ...ad.map(x => x.age)), mid = el >= 40 && el <= 50;
    if (ad.length === 1) return ch && pa ? 30 : (ch || pa) ? (mid ? 20 : 15) : 0;
    if (ad.length === 2) return pa ? 30 : (mid ? 30 : 25);
    return 0;
  }
  if (f === 'yhip') { const ad = m.filter(x => x.age >= 18).length, ch = m.length - ad; return ad === 1 && ch >= 1 ? 15 : ad === 2 ? 25 : 0; }
  return m.length === 2 ? 15 : m.length === 3 ? 20 : m.length > 3 ? 25 : 0;
}
const sb = si => si <= 500000 ? 0 : si <= 1500000 ? 1 : 2;
function dailyCost(m) {
  if (!dc) return null;
  const sel = $('#daily').value; if (sel === '0') return null;
  if (dc.kind === 'fixed') return { l: `Daily cash ₹${(+sel).toLocaleString('en-IN')}/day × ${m.length}`, v: dc.t[sel] * m.length };
  if (dc.kind === 'siband') return { l: `Daily cash allowance × ${m.length}`, v: m.reduce((s, x) => s + dc.t[sb(x.si)], 0) };
  if (dc.kind === 'stump') {
    const ti = t => t < 5 ? 0 : t === 5 ? 1 : 2, ab = a => bi(BM, a);
    return type === 'floater' ? { l: 'Daily cash allowance (family)', v: dc.flo[ti(m[0].thr)][ab(Math.max(...m.map(x => x.age)))] } : { l: `Daily cash allowance × ${m.length}`, v: m.reduce((s, x) => s + dc.ind[ti(x.thr)][ab(x.age)], 0) };
  }
  const ab = a => a <= 50 ? 0 : a <= 60 ? 1 : 2;
  if (type === 'floater') return { l: 'Daily cash allowance (family)', v: dc.flo[ab(Math.max(...m.map(x => x.age)))][sb(m[0].si)] };
  return { l: `Daily cash allowance × ${m.length}`, v: m.reduce((s, x) => s + dc.ind[ab(x.age)][sb(x.si)], 0) };
}
function usspOpt(mem, T, warns) {
  const on = id => $('#o_' + id).checked, L = [], n = mem.length;
  if (on('daily')) L.push({ l: `Daily cash allowance ₹350 × ${n}`, v: 350 * n });
  if (on('opd')) L.push({ l: `OPD epidemic/pandemic cover ₹390 × ${n}`, v: 390 * n });
  if (on('dx')) L.push({ l: `First diagnosis cover ₹390 × ${n}`, v: 390 * n });
  if (on('ww')) L.push({ l: 'Waiver of 30-day waiting period (5% of basic)', v: Math.round(T.base * .05) });
  if (on('cp')) L.push({ l: 'Waiver of co-payment – co-morbidities (5% of basic)', v: Math.round(T.base * .05) });
  if (on('mat')) {
    let tot = 0, cnt = 0;
    mem.filter(x => x.gender === 'Female').forEach(x => { const r = x.age <= 25 ? 2800 : x.age <= 35 ? 1880 : x.age <= 40 ? 470 : null; if (r === null) warns.push(`${x.name}: maternity cover is available up to age 40.`); else { tot += r; cnt++; } });
    if (cnt) L.push({ l: `Maternity cover × ${cnt} female member${cnt > 1 ? 's' : ''}`, v: tot }); else if (!mem.some(x => x.gender === 'Female')) warns.push('Maternity cover selected but no female member added.');
  }
  return L;
}
function showErr(msg) { const e = $('#err'); e.innerHTML = msg; e.style.display = msg ? 'block' : 'none'; if (msg) e.scrollIntoView({ behavior: 'smooth', block: 'center' }); }

function famUnit(m, zone) {
  const eld = Math.max(...m.map(x => x.age)), si = m[0].si;
  let base;
  if (C.rater === 'stump') {
    const thr = m[0].thr, tbl = m.length === 2 ? DATA.f2 : DATA.f3;
    base = tbl[`${thr}_${si / 1e5}`][bi(BM, eld)];
  } else {
    const ad = m.filter(x => x.rel === 'Self' || x.rel === 'Spouse'), ch = m.filter(x => x.rel === 'Child').length, pa = m.filter(x => x.rel === 'Parent').length;
    if (pa) throw new Error('Parents / parents-in-law are not in the floater chart – use the UIIC online calculator for this composition.');
    if (ad.length < 1 || ad.length > 2) throw new Error('Floater needs one or two adults (Self / Spouse) – set Relation for each member.');
    if (ad.length === 1 && !ch) throw new Error('1 adult + children is the only single-adult floater. Add a child or use Individual.');
    const age = Math.max(...ad.map(x => x.age)), k = String(si);
    if (ad.length === 1) base = DATA[ch === 1 ? 'f1c1' : 'f1c2'][k][bi(BM, age)];
    else base = DATA[['f2a', 'f2a1', 'f2a2'][Math.min(ch, 2)]][k][bi(C.b2, age)];
    if (ch > 2) base += (ch - 2) * DATA.addc[k][0];
  }
  return { id: 'fam', name: `Family floater (${m.length} members)`, age: eld, si, thr: m[0].thr, rel: '', base, fam: 1 };
}

function calc() { try { run(); } catch (e) { showErr(e.message); } }
function run() {
  const zone = zones ? $('#zone').value : 'A', zl = zones ? zones.find(z => z[0] === zone)[1] : '';
  const errs = [], warns = [];
  const m = $$('.row').map((r, i) => {
    const dob = $('.dob', r).value, name = $('.nm', r).value.trim() || 'Member ' + (i + 1);
    if (!dob) { errs.push(`Select date of birth for ${name}`); return null; }
    const sv = $('.si', r).value.split('|'), thr = C.thrSi ? +sv[0] : 0, si = +sv[sv.length - 1], { a, days } = ageOf(dob), [msg, w] = ageNote(a, days);
    if (C.ageRange && w && msg.includes('outside')) errs.push(`${name}: ${msg}`); else if (w) warns.push(`${name}: ${msg}.`);
    return { id: r.dataset.id, name, dob, age: a, si, thr, gender: C.gender ? $('.gn', r).value : '', rel: C.relation ? $('.rl', r).value : (a < 18 ? 'Child' : 'Adult') };
  });
  if (errs.length) throw new Error(errs.join('<br>'));
  showErr('');
  const loads = $$('.lrow').map(l => ({ n: $('.ln', l).value.trim() || 'Loading', p: +$('.lp', l).value || 0, t: $('.lt', l).value })).filter(x => x.p > 0);
  let units, dPct = 0, dLabel = '';
  const baseOf = x => C.rater === 'stump' ? DATA.A[`${x.thr}_${x.si / 1e5}`][bi(BM, x.age)] : DATA[zone][x.si][bi(BM, x.age)];
  if ((C.rater === 'stump' || C.rater === 'asp') && type === 'floater') {
    if (m.length < 2) throw new Error('A floater policy needs at least 2 members.');
    units = [famUnit(m, zone)];
    if (loads.length) warns.push('Loading is applied on the whole family floater premium.');
  } else {
    units = m.map(x => ({ ...x, base: baseOf(x) }));
    if (type === 'floater') {
      dLabel = 'Floater discount';
      if (m.length < 2) warns.push('A floater policy needs at least 2 members.');
      else { dPct = floaterPct(m); if (!dPct) warns.push('No floater discount applies for this family composition.'); }
    } else if (m.length > 1 && C.famDisc) { dPct = C.famDisc; dLabel = 'Family discount'; }
  }
  const adj = C.adj ? +$('#adj').value : 0;
  if (adj) units.forEach(u => u.base = Math.round(u.base * (1 + adj / 100)));
  let capped = false;
  const mem = units.map(u => {
    let lp = loads.filter(l => u.fam || l.t === 'all' || l.t === u.id).reduce((s, l) => s + l.p, 0);
    if (C.loadCap && lp > C.loadCap) { lp = C.loadCap; capped = true; }
    const la = Math.round(u.base * lp / 100), g = u.base + la, da = Math.round(g * dPct / 100);
    return { ...u, lp, la, da, net: g - da, plan: C.plan ? (u.age <= 35 ? 'Platinum' : 'Gold') : '' };
  });
  if (capped) warns.push(`Loading capped at ${C.loadCap}% of premium as per product rules.`);
  const sum = k => mem.reduce((s, x) => s + x[k], 0);
  const T = { base: sum('base'), load: sum('la'), disc: sum('da'), net: sum('net') };
  const chP = C.channel ? +$('#chan').value : 0, ncdP = C.ncd ? Math.min(C.ncd, Math.max(0, +$('#ncd').value || 0)) : 0;
  let chA = chP && !C.chTotal ? Math.round(T.net * chP / 100) : 0;
  const ncdA = Math.round((T.net - chA) * ncdP / 100);
  let opt = [];
  if (C.opts) opt = usspOpt(mem, T, warns);
  else {
    const d = dailyCost(mem); if (d) opt.push(d);
    if (C.mat && $('#mat').checked) { const v = C.mat[mem[0].si]; if (v) opt.push({ l: 'Maternity & new-born cover', v }); else warns.push('Maternity cover is available for base sum insured ₹3,50,000 and above.'); }
  }
  const optSum = opt.reduce((s, x) => s + x.v, 0);
  if (chP && C.chTotal) chA = Math.round((T.net - ncdA + optSum) * chP / 100);
  if (C.copay && zone !== 'A') warns.push(`Co-payment of ${zone === 'B' ? 10 : 15}% applies on claims for treatment taken in Zone A (waived by paying Zone A premium).`);
  const final = T.net - chA - ncdA + optSum, chL = chP ? $('#chan').selectedOptions[0].textContent : '';
  const rows = [{ l: 'Basic premium' + (adj ? ` (after ${adj > 0 ? '+' : ''}${adj}% renewal adjustment)` : ''), v: T.base }];
  if (T.load) rows.push({ l: 'Loading – ' + loads.map(l => `${l.n} ${l.p}%`).join(', '), v: T.load });
  if (T.disc) rows.push({ l: `${dLabel} (${dPct}%)`, v: -T.disc });
  if (chA && !C.chTotal) rows.push({ l: chL, v: -chA });
  if (ncdA) rows.push({ l: `No claim discount (${ncdP}%)`, v: -ncdA });
  opt.forEach(x => rows.push(x));
  if (chA && C.chTotal) rows.push({ l: chL + ' on total', v: -chA });
  const sub = [zl, C.thrSi ? 'Threshold ' + [...new Set(m.map(x => x.thr))].map(t => '₹' + t + 'L').join('/') : '', type === 'floater' ? 'Floater' : 'Individual', `${m.length} member${m.length > 1 ? 's' : ''}`].filter(Boolean).join(' · ');
  last = { date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), sub, mem, sumRows: rows, final, warns };
  render(last);
}

function render(r) {
  $('#out').innerHTML = `<section class="card quote"><div class="qhead"><div><small>Premium quote · ${r.date}</small><h2>${C.name}</h2><p>${r.sub}</p></div>
<div class="total"><small>Final premium (excl. GST)</small><b>${inr(r.final)}</b></div></div><div class="qbody">
${r.warns.map(w => `<div class="warn">⚠ ${w}</div>`).join('')}
<div class="tbl"><table><tr><th>Member</th><th>Age</th><th class="r">Sum insured</th>${C.plan ? '<th>Plan</th>' : ''}<th class="r">Basic</th><th class="r">Loading</th><th class="r">Discount</th><th class="r">Net</th></tr>
${r.mem.map(x => `<tr><td><b>${x.name}</b>${C.relation && type === 'floater' && !x.fam ? ` <small>${x.rel}</small>` : ''}</td><td>${x.fam ? 'Eldest ' : ''}${x.age}</td><td class="r">${inr(x.si)}${x.thr ? ` <small>thr ₹${x.thr}L</small>` : ''}</td>${C.plan ? `<td>${x.plan}</td>` : ''}<td class="r">${inr(x.base)}</td><td class="r">${x.la ? '+' + inr(x.la) : '–'}</td><td class="r">${x.da ? '−' + inr(x.da) : '–'}</td><td class="r"><b>${inr(x.net)}</b></td></tr>`).join('')}</table></div>
<div class="sum">${r.sumRows.map(s => `<div class="${s.v < 0 ? 'neg' : ''}"><span>${s.l}</span><b>${s.v < 0 ? '−' : ''}${inr(Math.abs(s.v))}</b></div>`).join('')}<div class="fin"><span>Final premium (excl. GST)</span><span>${inr(r.final)}</span></div></div>
<div class="qa"><button class="btn wa" id="wa" type="button">💬 Share on WhatsApp</button><button class="btn pdf" id="pdf" type="button">⬇ Download PDF</button></div>
<p class="fine">Rates as per ${C.name} premium chart (UIN ${C.uin}), annual premium for standard healthy lives. Final premium shown is exclusive of GST/cess and subject to underwriting. Loading is applied on basic premium; discounts are applied after loading.</p></div></section>`;
  $('#out .quote').scrollIntoView({ behavior: 'smooth' });
}

function waText(r) {
  const L = [`*${C.name}*`, `_Premium quote – ${r.date}_`, '', r.sub, '', '*Members*'];
  r.mem.forEach((x, i) => L.push(`${x.fam ? '' : (i + 1) + '. '}${x.name} (${x.age} yrs) – SI ${inr(x.si)}${x.thr ? ' (threshold ₹' + x.thr + 'L)' : ''} – ${inr(x.net)}`));
  L.push(''); r.sumRows.forEach(s => L.push(`${s.l}: ${s.v < 0 ? '-' : ''}${inr(Math.abs(s.v))}`));
  L.push('', `*Final premium (excl. GST): ${inr(r.final)}*`, '', '_Subject to underwriting. GST extra._');
  return L.join('\n');
}

function makePdf(r) {
  if (!window.jspdf) return alert('PDF library not loaded. Check your internet connection.');
  const doc = new window.jspdf.jsPDF(), rgb = [1, 3, 5].map(i => parseInt(C.c1.substr(i, 2), 16));
  const rs = n => 'Rs. ' + Math.round(n).toLocaleString('en-IN');
  doc.setFillColor(...rgb); doc.rect(0, 0, 210, 36, 'F'); doc.setTextColor(255);
  doc.setFontSize(17); doc.text(C.name, 14, 15); doc.setFontSize(9);
  doc.text('United India Insurance Company Limited  |  UIN ' + C.uin, 14, 23); doc.text('Premium Quote  |  ' + r.date, 14, 29);
  doc.setTextColor(30); doc.setFontSize(10); doc.text(r.sub, 14, 45);
  doc.autoTable({
    startY: 50, theme: 'grid', headStyles: { fillColor: rgb }, styles: { fontSize: 8.5 },
    head: [['Member', 'Age', 'Sum insured', ...(C.plan ? ['Plan'] : []), 'Basic', 'Loading', 'Discount', 'Net']],
    body: r.mem.map(x => [x.name, x.age, rs(x.si), ...(C.plan ? [x.plan] : []), rs(x.base), x.la ? '+' + rs(x.la) : '-', x.da ? '-' + rs(x.da) : '-', rs(x.net)])
  });
  doc.autoTable({ startY: doc.lastAutoTable.finalY + 8, theme: 'plain', styles: { fontSize: 10 }, columnStyles: { 1: { halign: 'right' } }, body: r.sumRows.map(s => [s.l, (s.v < 0 ? '-' : '') + rs(Math.abs(s.v))]) });
  let y = doc.lastAutoTable.finalY + 6;
  doc.setFillColor(...rgb); doc.roundedRect(14, y, 182, 14, 3, 3, 'F'); doc.setTextColor(255); doc.setFontSize(12);
  doc.text('Final premium (excl. GST)', 18, y + 9); doc.text(rs(r.final), 192, y + 9, { align: 'right' });
  doc.setTextColor(100); doc.setFontSize(8); y += 24;
  doc.text(doc.splitTextToSize('Premium is annual, as per the insurer premium chart, for standard healthy lives, exclusive of GST/cess and subject to underwriting. ' + r.warns.join(' '), 182), 14, y);
  doc.save(`Quote-${C.short}-${r.mem[0].name.replace(/\W+/g, '_')}.pdf`);
}

addRow();
})();
