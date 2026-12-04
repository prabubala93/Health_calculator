(() => {
const C = CFG.ghip, $ = (s, r = document) => r.querySelector(s);
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const DATA = {}; RATES.ghip.A.trim().split('\n').forEach(l => { const a = l.trim().split(/\s+/).map(Number); DATA[a[0]] = a.slice(1); });
const today = new Date().toISOString().slice(0, 10);
const st = document.documentElement.style; st.setProperty('--a1', C.c1); st.setProperty('--a2', C.c2);
let res = null;
$('#app').innerHTML = `<div class="wrap"><a class="back" href="index.html">← All products</a>
<header class="top"><span class="badge">${C.short}</span><h1>${C.name}</h1><p>${C.tagline}</p>
<div class="chips"><span class="chip">UIN ${C.uin}</span><span class="chip">Sum insured ₹50,000 – ₹10,00,000</span><span class="chip">Age 3 months and above</span><span class="chip">Maternity: 10% of base premium</span></div></header>
<section class="card"><h2><i>1</i>Group details</h2><div class="grid">
<label>Group / company name<input id="gn" placeholder="e.g. ABC Industries Ltd"></label>
<label>Policy start date (for age)<input type="date" id="sd" value="${today}"></label></div></section>
<section class="card"><h2><i>2</i>Upload member list</h2>
<p style="font-size:13px;color:var(--mut);margin-bottom:12px">Excel (.xlsx / .xls) or CSV with columns: <b>Name, Date of Birth, Sum Insured, Pre-existing Disease Loading %, Maternity Cover (Yes/No)</b>. The loading is a plain number, e.g. <b>20</b> means 20% of basic premium.</p>
<label class="drop" id="drop"><span class="ic">📂</span><b>Click to choose a file or drop it here</b><span id="fn">No file selected</span><input type="file" id="file" accept=".xlsx,.xls,.csv"></label>
<div style="margin-top:14px"><button class="btn sec" id="tpl" type="button">⬇ Download Excel template</button></div></section>
<div class="err" id="err"></div><div id="out"></div></div>`;

const hdr = ['Name', 'Date of Birth', 'Sum Insured', 'Pre-existing Disease Loading %', 'Maternity Cover (Yes/No)'];
$('#tpl').onclick = () => {
  const ws = XLSX.utils.aoa_to_sheet([hdr, ['Ravi Kumar', '15/06/1988', 500000, 20, 'No'], ['Priya Ravi', '03/02/1991', 500000, 0, 'Yes'], ['Arun Kumar', '21/11/1960', 300000, 10, 'No']]);
  ws['!cols'] = hdr.map(() => ({ wch: 28 })); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Members'); XLSX.writeFile(wb, 'Group-Health-Template.xlsx');
};
const drop = $('#drop');
['dragover', 'dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('on'); }));
['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('on'); }));
drop.addEventListener('drop', e => { if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); });
$('#file').onchange = e => { if (e.target.files[0]) load(e.target.files[0]); };
$('#sd').onchange = () => { if (window._rows) calc(window._rows); };

function load(f) {
  $('#fn').textContent = f.name;
  const rd = new FileReader();
  rd.onload = e => {
    try {
      const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' }), ws = wb.Sheets[wb.SheetNames[0]];
      const raw = XLSX.utils.sheet_to_json(ws, { defval: '' });
      if (!raw.length) throw new Error('The file has no data rows.');
      const find = (o, re) => Object.keys(o).find(k => re.test(k));
      const k0 = raw[0], K = { n: find(k0, /name/i), d: find(k0, /birth|dob/i), s: find(k0, /sum|si$/i), p: find(k0, /pre|ped|disease|load/i), m: find(k0, /matern/i) };
      const miss = Object.entries({ Name: K.n, 'Date of Birth': K.d, 'Sum Insured': K.s }).filter(x => !x[1]).map(x => x[0]);
      if (miss.length) throw new Error('Missing column(s): ' + miss.join(', ') + '. Use the template for the exact headers.');
      window._rows = raw.map((r, i) => ({ i: i + 2, name: String(r[K.n]).trim(), dob: r[K.d], si: r[K.s], ped: K.p ? r[K.p] : 0, mat: K.m ? r[K.m] : '' })).filter(r => r.name || r.dob || r.si);
      calc(window._rows);
    } catch (er) { err(er.message); }
  };
  rd.readAsArrayBuffer(f);
}
function err(m) { const e = $('#err'); e.textContent = m; e.style.display = m ? 'block' : 'none'; }
function pDate(v) {
  if (v instanceof Date) return new Date(Date.UTC(v.getFullYear(), v.getMonth(), v.getDate()));
  if (typeof v === 'number') return new Date(Math.round((v - 25569) * 864e5));
  const s = String(v).trim(); let m;
  if ((m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/))) return new Date(Date.UTC(+m[3], +m[2] - 1, +m[1]));
  if ((m = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})/))) return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return null;
}
const band = a => [25, 30, 35, 40, 45, 55, 60, 65, 70, 75, 999].findIndex(x => a <= x);
const yes = v => /^(y|yes|true|1)$/i.test(String(v).trim());

function calc(rows) {
  err('');
  const [sy, sm, sdd] = $('#sd').value.split('-').map(Number), start = Date.UTC(sy, sm - 1, sdd);
  const out = rows.map(r => {
    const e = [], d = pDate(r.dob); let age = null, dobS = '';
    if (!r.name) e.push('Name missing');
    if (!d || isNaN(d)) e.push('Invalid date of birth'); else {
      dobS = d.toISOString().slice(0, 10).split('-').reverse().join('/');
      age = sy - d.getUTCFullYear() - ((sm < d.getUTCMonth() + 1 || (sm === d.getUTCMonth() + 1 && sdd < d.getUTCDate())) ? 1 : 0);
      if (age < 0 || start < d.getTime()) e.push('Date of birth is after policy start');
      else if (age === 0 && (start - d.getTime()) / 864e5 < 90) e.push('Below 3 months – not eligible');
    }
    const si = Number(String(r.si).replace(/,/g, '')); if (!DATA[si]) e.push('Sum insured not in chart (₹50,000 – ₹10,00,000, steps of ₹25,000)');
    const ped = r.ped === '' ? 0 : Number(String(r.ped).replace('%', '')); if (isNaN(ped) || ped < 0) e.push('Loading % must be a number');
    if (e.length) return { ...r, dobS, age, err: e.join('; ') };
    const base = DATA[si][band(age)], ld = Math.round(base * ped / 100), mat = yes(r.mat), mp = mat ? Math.round(base * .1) : 0;
    return { ...r, dobS, age, si, base, ped, ld, mat, mp, total: base + ld + mp };
  });
  const ok = out.filter(x => !x.err), bad = out.filter(x => x.err);
  const T = { n: ok.length, base: ok.reduce((s, x) => s + x.base, 0), ld: ok.reduce((s, x) => s + x.ld, 0), mp: ok.reduce((s, x) => s + x.mp, 0) }; T.total = T.base + T.ld + T.mp;
  res = { ok, bad, T, gn: $('#gn').value.trim() || 'Group', date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), sd: $('#sd').value.split('-').reverse().join('/') };
  $('#out').innerHTML = `<section class="card quote"><div class="qhead"><div><small>Group premium quote · ${res.date}</small><h2>${res.gn}</h2><p>${C.name} · ${T.n} member${T.n === 1 ? '' : 's'}</p></div>
<div class="total"><small>Total premium (excl. GST)</small><b>${inr(T.total)}</b></div></div><div class="qbody">
${bad.length ? `<div class="warn">⚠ ${bad.length} row(s) skipped – fix them in the file and upload again.</div>` : ''}
<div class="stats"><div class="stat"><small>Members</small><b>${T.n}</b></div><div class="stat"><small>Basic premium</small><b>${inr(T.base)}</b></div><div class="stat"><small>Disease loading</small><b>${inr(T.ld)}</b></div><div class="stat"><small>Maternity</small><b>${inr(T.mp)}</b></div></div>
<div class="tbl tall"><table><tr><th>#</th><th>Name</th><th>DOB</th><th>Age</th><th class="r">Sum insured</th><th class="r">Basic</th><th class="r">Loading</th><th class="r">Maternity</th><th class="r">Total</th></tr>
${ok.map((x, i) => `<tr><td>${i + 1}</td><td><b>${x.name}</b></td><td>${x.dobS}</td><td>${x.age}</td><td class="r">${inr(x.si)}</td><td class="r">${inr(x.base)}</td><td class="r">${x.ld ? `+${inr(x.ld)} <small>(${x.ped}%)</small>` : '–'}</td><td class="r">${x.mp ? '+' + inr(x.mp) : '–'}</td><td class="r"><b>${inr(x.total)}</b></td></tr>`).join('')}
${bad.map(x => `<tr class="bad"><td>row ${x.i}</td><td colspan="8">${x.name || '(no name)'} – ${x.err}</td></tr>`).join('')}</table></div>
<div class="qa"><button class="btn wa" id="xl" type="button" style="background:#16a34a">📊 Download Excel</button><button class="btn pdf" id="pdf" type="button">⬇ Download PDF</button></div>
<p class="fine">Rates per ${C.name} premium chart (UIN ${C.uin}), annual premium per insured person, excl. GST/cess. Age as on policy start date. Disease loading is a % of basic premium; maternity cover is 10% of basic premium (loading not applied on it).</p></div></section>`;
  $('#xl').onclick = xl; $('#pdf').onclick = pdf; $('#out').scrollIntoView({ behavior: 'smooth' });
}
function xl() {
  const { ok, bad, T } = res;
  const a = [['Name', 'Date of Birth', 'Age', 'Sum Insured', 'Basic Premium', 'PED Loading %', 'PED Loading', 'Maternity', 'Maternity Premium', 'Total Premium (excl. GST)']];
  ok.forEach(x => a.push([x.name, x.dobS, x.age, x.si, x.base, x.ped, x.ld, x.mat ? 'Yes' : 'No', x.mp, x.total]));
  a.push([], ['TOTAL', '', '', '', T.base, '', T.ld, '', T.mp, T.total]);
  const ws = XLSX.utils.aoa_to_sheet(a); ws['!cols'] = [26, 14, 6, 14, 14, 12, 14, 10, 16, 22].map(w => ({ wch: w }));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Premium');
  const s = [['Group Health Policy – Premium Quote'], ['Group', res.gn], ['UIN', C.uin], ['Quote date', res.date], ['Policy start (age as on)', res.sd], ['Members', T.n], ['Basic premium', T.base], ['PED loading', T.ld], ['Maternity', T.mp], ['Total premium (excl. GST)', T.total]];
  if (bad.length) { s.push([], ['Skipped rows']); bad.forEach(x => s.push([`Row ${x.i}`, x.name, x.err])); }
  const w2 = XLSX.utils.aoa_to_sheet(s); w2['!cols'] = [{ wch: 28 }, { wch: 30 }, { wch: 40 }]; XLSX.utils.book_append_sheet(wb, w2, 'Summary');
  XLSX.writeFile(wb, `Group-Health-Quote-${res.gn.replace(/\W+/g, '_')}.xlsx`);
}
function pdf() {
  const { ok, bad, T } = res, rs = n => 'Rs. ' + Math.round(n).toLocaleString('en-IN');
  const doc = new window.jspdf.jsPDF('l'), rgb = [1, 3, 5].map(i => parseInt(C.c1.substr(i, 2), 16));
  doc.setFillColor(...rgb); doc.rect(0, 0, 297, 30, 'F'); doc.setTextColor(255); doc.setFontSize(16); doc.text(`${C.name} - ${res.gn}`, 12, 13);
  doc.setFontSize(9); doc.text(`United India Insurance Company Limited | UIN ${C.uin} | Quote ${res.date} | Age as on ${res.sd}`, 12, 22);
  doc.autoTable({
    startY: 36, theme: 'grid', headStyles: { fillColor: rgb }, styles: { fontSize: 8 },
    head: [['#', 'Name', 'DOB', 'Age', 'Sum insured', 'Basic', 'Loading %', 'Loading', 'Maternity', 'Total']],
    body: ok.map((x, i) => [i + 1, x.name, x.dobS, x.age, rs(x.si), rs(x.base), x.ped + '%', rs(x.ld), x.mp ? rs(x.mp) : '-', rs(x.total)]),
    foot: [['', 'TOTAL (' + T.n + ' members)', '', '', '', rs(T.base), '', rs(T.ld), rs(T.mp), rs(T.total)]], footStyles: { fillColor: rgb, textColor: 255 }
  });
  let y = doc.lastAutoTable.finalY + 8; doc.setTextColor(90); doc.setFontSize(8);
  if (bad.length) { doc.text(`${bad.length} row(s) skipped due to errors: ` + bad.map(x => `row ${x.i}`).join(', '), 12, y); y += 6; }
  doc.text('Annual premium per insured person, excl. GST/cess. Disease loading = % of basic premium; maternity = 10% of basic premium. Subject to underwriting.', 12, y);
  doc.save(`Group-Health-Quote-${res.gn.replace(/\W+/g, '_')}.pdf`);
}
})();
