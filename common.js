(() => {
const key = document.body.dataset.p, C = CFG[key];
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const DATA = {};
for (const z in RATES[key]) { DATA[z] = {}; RATES[key][z].trim().split('\n').forEach(l => { const a = l.trim().split(/\s+/).map(Number); DATA[z][a[0]] = a.slice(1); }); }
const SIS = Object.keys(DATA.A).map(Number);
const today = new Date().toISOString().slice(0, 10);
const st = document.documentElement.style; st.setProperty('--a1', C.c1); st.setProperty('--a2', C.c2);
document.title = C.name + ' – Premium Calculator';
let uid = 0, type = C.types[0], last = null;

const ZONES = {
  A: 'Zone A – Delhi NCR (Delhi, Faridabad, Palwal, Gurugram, Rohtak, Jhajjar, Ghaziabad, Gautam Buddh Nagar, Bulandshahr), Ahmedabad, Gandhinagar, Vadodara, Surat, Mumbai, Mumbai Suburban, Thane, Raigad, Palghar',
  B: 'Zone B – Ahmednagar, Amritsar, Anand, Bengaluru, Bhopal, Chennai, Coimbatore, Dakshina Kannada, Ernakulam, Howrah, Hyderabad, Indore, Jaipur, Jalgaon, Jodhpur, Kanpur Nagar, Kheda, Kolhapur, Kolkata, Kottayam, Krishna, Lucknow, Ludhiana, Nagpur, Nashik, North 24 Parganas, Pune, Rajkot, Ranga Reddy, Solapur, Thiruvananthapuram, Tiruvallur, Valsad, Visakhapatnam',
  C: 'Zone C – Rest of India'
};
const DIS = ['Diabetes', 'Hypertension', 'Heart disease', 'Asthma / COPD', 'Thyroid', 'Kidney disease', 'Cancer history', 'Obesity', 'Other'];
const siOpts = SIS.map(s => `<option value="${s}" ${s === 500000 ? 'selected' : ''}>₹${s.toLocaleString('en-IN')}</option>`).join('');
const dc = C.daily;
const dailyOpts = '<option value="0">Not required</option>' + (dc.kind === 'fixed' ? Object.keys(dc.t).map(k => `<option value="${k}">₹${(+k).toLocaleString('en-IN')} per day</option>`).join('') : '<option value="1">Include</option>');

document.getElementById('app').innerHTML = `<div class="wrap">
<a class="back" href="index.html">← All products</a>
<header class="top"><span class="badge">${C.short}</span><h1>${C.name}</h1><p>${C.tagline}</p>
<div class="chips"><span class="chip">UIN ${C.uin}</span>${C.caps.map(c => `<span class="chip">${c}</span>`).join('')}</div></header>
<section class="card"><h2><i>1</i>Policy options</h2>
<div class="grid">
<label>Zone<select id="zone"><option value="A">Zone A</option><option value="B">Zone B</option><option value="C">Zone C</option></select></label>
<label>Type of policy<div class="seg" id="seg">${C.types.map((t, i) => `<button type="button" data-t="${t}" class="${i ? '' : 'on'}">${t === 'individual' ? 'Individual' : 'Floater'}</button>`).join('')}</div></label>
<label>Daily cash allowance<select id="daily">${dailyOpts}</select></label>
${C.mat ? '<label class="chk" style="margin-top:19px"><input type="checkbox" id="mat">Maternity &amp; new-born cover</label>' : ''}
${C.ncd ? `<label>No claim discount % (renewal)<input type="number" id="ncd" min="0" max="${C.ncd}" placeholder="0 – ${C.ncd}"></label>` : ''}
</div>
<details><summary>Which zone applies? (by proposer's place of residence)</summary><p>${Object.values(ZONES).join('<br><br>')}</p></details>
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
${C.relation ? `<label class="rel">Relation<select class="rl">${['Self', 'Spouse', 'Child', 'Parent'].map(r => `<option ${r === rel ? 'selected' : ''}>${r}</option>`).join('')}</select></label>` : ''}
<label>Sum insured<select class="si">${siOpts}</select></label>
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
const band = a => a <= 17 ? 0 : a <= 25 ? 1 : a <= 30 ? 2 : a <= 35 ? 3 : a <= 40 ? 4 : a <= 45 ? 5 : a <= 50 ? 6 : a <= 55 ? 7 : a <= 60 ? 8 : a <= 65 ? 9 : a <= 70 ? 10 : a <= 75 ? 11 : 12;
function ageNote(a, days) {
  if (a < 18 && days < 91) return ['Below 91 days – not eligible', 1];
  if (a >= 18 && C.adultMax && a > C.adultMax) return [`Age ${a} – renewal rate only`, 1];
  return [`Age ${a} yrs`, 0];
}
function refreshTargets() {
  const opts = '<option value="all">All members</option>' + $$('.row').map((r, i) => `<option value="${r.dataset.id}">${$('.nm', r).value.trim() || 'Member ' + (i + 1)}</option>`).join('');
  $$('.lt').forEach(s => { const v = s.value; s.innerHTML = opts; if ([...s.options].some(o => o.value === v)) s.value = v; });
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
    type = t.closest('button').dataset.t;
    $$('#seg button').forEach(b => b.classList.toggle('on', b === t.closest('button')));
    rowsEl.classList.toggle('floater', type === 'floater');
    $('#rows').parentElement.classList.toggle('floater', type === 'floater');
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
    if (t.value) { const { a, days } = ageOf(t.value), [m, w] = ageNote(a, days); sm.textContent = m; sm.className = 'age' + (w ? ' w' : ''); } else sm.textContent = '';
  }
  if (t.classList.contains('si') && type === 'floater') syncSI(t.value);
});

function floaterPct(m) {
  const f = C.floater;
  if (f === 'fmp') {
    const ad = m.filter(x => x.rel === 'Self' || x.rel === 'Spouse'), ch = m.filter(x => x.rel === 'Child').length, pa = m.filter(x => x.rel === 'Parent').length;
    const mid = Math.max(0, ...ad.map(x => x.age)) >= 40 && Math.max(0, ...ad.map(x => x.age)) <= 50;
    if (ad.length === 1) return ch && pa ? 30 : (ch || pa) ? (mid ? 20 : 15) : 0;
    if (ad.length === 2) return pa ? 30 : (mid ? 30 : 25);
    return 0;
  }
  if (f === 'yhip') {
    const ad = m.filter(x => x.age >= 18).length, ch = m.length - ad;
    return ad === 1 && ch >= 1 ? 15 : ad === 2 ? 25 : 0;
  }
  return m.length === 2 ? 15 : m.length === 3 ? 20 : m.length > 3 ? 25 : 0;
}
function dailyCost(m) {
  const sel = $('#daily').value; if (sel === '0') return null;
  if (dc.kind === 'fixed') return { l: `Daily cash ₹${(+sel).toLocaleString('en-IN')}/day × ${m.length}`, v: dc.t[sel] * m.length };
  const sb = si => si <= 500000 ? 0 : si <= 1500000 ? 1 : 2;
  if (dc.kind === 'siband') return { l: `Daily cash allowance × ${m.length}`, v: m.reduce((s, x) => s + dc.t[sb(x.si)], 0) };
  const ab = a => a <= 50 ? 0 : a <= 60 ? 1 : 2;
  if (type === 'floater') return { l: 'Daily cash allowance (family)', v: dc.flo[ab(Math.max(...m.map(x => x.age)))][sb(m[0].si)] };
  return { l: `Daily cash allowance × ${m.length}`, v: m.reduce((s, x) => s + dc.ind[ab(x.age)][sb(x.si)], 0) };
}
function showErr(msg) { const e = $('#err'); e.innerHTML = msg; e.style.display = msg ? 'block' : 'none'; if (msg) e.scrollIntoView({ behavior: 'smooth', block: 'center' }); }

function calc() {
  const zone = $('#zone').value, errs = [], warns = [];
  const m = $$('.row').map((r, i) => {
    const dob = $('.dob', r).value, name = $('.nm', r).value.trim() || 'Member ' + (i + 1);
    if (!dob) { errs.push(`Select date of birth for ${name}`); return null; }
    const { a, days } = ageOf(dob), si = +$('.si', r).value;
    const [msg, w] = ageNote(a, days); if (w) warns.push(`${name}: ${msg}.`);
    return { id: r.dataset.id, name, dob, age: a, si, rel: C.relation ? $('.rl', r).value : (a < 18 ? 'Child' : 'Adult') };
  });
  if (errs.length) return showErr(errs.join('<br>'));
  showErr('');
  const loads = $$('.lrow').map(l => ({ n: $('.ln', l).value.trim() || 'Loading', p: +$('.lp', l).value || 0, t: $('.lt', l).value })).filter(x => x.p > 0);
  let dPct = 0, dLabel = '';
  if (type === 'floater') {
    dLabel = 'Floater discount';
    if (m.length < 2) warns.push('A floater policy needs at least 2 members.');
    else { dPct = floaterPct(m); if (!dPct) warns.push('No floater discount applies for this family composition.'); }
  } else if (m.length > 1 && C.famDisc) { dPct = C.famDisc; dLabel = 'Family discount'; }
  const mem = m.map(x => {
    const base = DATA[zone][x.si][band(x.age)];
    const lp = loads.filter(l => l.t === 'all' || l.t === x.id).reduce((s, l) => s + l.p, 0);
    const la = Math.round(base * lp / 100), g = base + la, da = Math.round(g * dPct / 100);
    return { ...x, base, lp, la, da, net: g - da, plan: C.plan ? (x.age <= 35 ? 'Platinum' : 'Gold') : '' };
  });
  const sum = k => mem.reduce((s, x) => s + x[k], 0);
  const T = { base: sum('base'), load: sum('la'), disc: sum('da'), net: sum('net') };
  const ncdP = C.ncd ? Math.min(C.ncd, Math.max(0, +$('#ncd').value || 0)) : 0, ncdA = Math.round(T.net * ncdP / 100);
  const opt = [], d = dailyCost(mem); if (d) opt.push(d);
  if (C.mat && $('#mat').checked) {
    const v = C.mat[mem[0].si];
    if (v) opt.push({ l: 'Maternity & new-born cover', v }); else warns.push('Maternity cover is available for base sum insured ₹3,50,000 and above.');
  }
  if (C.copay && zone !== 'A') warns.push(`Co-payment of ${zone === 'B' ? 10 : 15}% applies on claims for treatment taken in Zone A (waived by paying Zone A premium).`);
  const final = T.net - ncdA + opt.reduce((s, o) => s + o.v, 0);
  const sumRows = [{ l: 'Basic premium', v: T.base }];
  if (T.load) sumRows.push({ l: 'Loading – ' + loads.map(l => `${l.n} ${l.p}%`).join(', '), v: T.load });
  if (T.disc) sumRows.push({ l: `${dLabel} (${dPct}%)`, v: -T.disc });
  if (ncdA) sumRows.push({ l: `No claim discount (${ncdP}%)`, v: -ncdA });
  opt.forEach(o => sumRows.push(o));
  last = { date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), zone, typeLabel: type === 'floater' ? 'Floater' : 'Individual', mem, sumRows, final, warns };
  render(last);
}

function render(r) {
  $('#out').innerHTML = `<section class="card quote"><div class="qhead"><div><small>Premium quote · ${r.date}</small><h2>${C.name}</h2><p>Zone ${r.zone} · ${r.typeLabel} · ${r.mem.length} member${r.mem.length > 1 ? 's' : ''}</p></div>
<div class="total"><small>Final premium (excl. GST)</small><b>${inr(r.final)}</b></div></div><div class="qbody">
${r.warns.map(w => `<div class="warn">⚠ ${w}</div>`).join('')}
<div class="tbl"><table><tr><th>Member</th><th>Age</th><th class="r">Sum insured</th>${C.plan ? '<th>Plan</th>' : ''}<th class="r">Basic</th><th class="r">Loading</th><th class="r">Discount</th><th class="r">Net</th></tr>
${r.mem.map(x => `<tr><td><b>${x.name}</b>${C.relation && type === 'floater' ? ` <small>${x.rel}</small>` : ''}</td><td>${x.age}</td><td class="r">${inr(x.si)}</td>${C.plan ? `<td>${x.plan}</td>` : ''}<td class="r">${inr(x.base)}</td><td class="r">${x.la ? '+' + inr(x.la) : '–'}</td><td class="r">${x.da ? '−' + inr(x.da) : '–'}</td><td class="r"><b>${inr(x.net)}</b></td></tr>`).join('')}</table></div>
<div class="sum">${r.sumRows.map(s => `<div class="${s.v < 0 ? 'neg' : ''}"><span>${s.l}</span><b>${s.v < 0 ? '−' : ''}${inr(Math.abs(s.v))}</b></div>`).join('')}<div class="fin"><span>Final premium (excl. GST)</span><span>${inr(r.final)}</span></div></div>
<div class="qa"><button class="btn wa" id="wa" type="button">💬 Share on WhatsApp</button><button class="btn pdf" id="pdf" type="button">⬇ Download PDF</button></div>
<p class="fine">Rates as per ${C.name} premium chart (UIN ${C.uin}), annual premium for standard healthy lives. Final premium shown is exclusive of GST/cess and subject to underwriting. Loading is applied on basic premium; discounts are applied after loading.</p></div></section>`;
  $('#out .quote').scrollIntoView({ behavior: 'smooth' });
}

function waText(r) {
  const L = [`*${C.name}*`, `_Premium quote – ${r.date}_`, '', `Zone ${r.zone} | ${r.typeLabel} policy`, '', '*Members*'];
  r.mem.forEach((x, i) => L.push(`${i + 1}. ${x.name} (${x.age} yrs) – SI ${inr(x.si)} – ${inr(x.net)}`));
  L.push('');
  r.sumRows.forEach(s => L.push(`${s.l}: ${s.v < 0 ? '-' : ''}${inr(Math.abs(s.v))}`));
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
  doc.setTextColor(30); doc.setFontSize(10); doc.text(`Zone ${r.zone}   |   ${r.typeLabel} policy   |   ${r.mem.length} member(s)`, 14, 45);
  doc.autoTable({
    startY: 50, theme: 'grid', headStyles: { fillColor: rgb }, styles: { fontSize: 8.5 },
    head: [['Member', 'Age', 'Sum insured', ...(C.plan ? ['Plan'] : []), 'Basic', 'Loading', 'Discount', 'Net']],
    body: r.mem.map(x => [x.name, x.age, rs(x.si), ...(C.plan ? [x.plan] : []), rs(x.base), x.la ? '+' + rs(x.la) : '-', x.da ? '-' + rs(x.da) : '-', rs(x.net)])
  });
  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 8, theme: 'plain', styles: { fontSize: 10 }, columnStyles: { 1: { halign: 'right' } },
    body: r.sumRows.map(s => [s.l, (s.v < 0 ? '-' : '') + rs(Math.abs(s.v))])
  });
  let y = doc.lastAutoTable.finalY + 6;
  doc.setFillColor(...rgb); doc.roundedRect(14, y, 182, 14, 3, 3, 'F'); doc.setTextColor(255); doc.setFontSize(12);
  doc.text('Final premium (excl. GST)', 18, y + 9); doc.text(rs(r.final), 192, y + 9, { align: 'right' });
  doc.setTextColor(100); doc.setFontSize(8); y += 24;
  doc.text(doc.splitTextToSize('Premium is annual, as per the insurer premium chart, for standard healthy lives, exclusive of GST/cess and subject to underwriting. ' + r.warns.join(' '), 182), 14, y);
  doc.save(`Quote-${C.short}-${r.mem[0].name.replace(/\W+/g, '_')}.pdf`);
}

addRow();
})();
