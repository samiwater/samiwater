const API = ((/^https?:/i.test(location.protocol)&&!/vercel\.app/i.test(location.hostname))?(location.origin+"/api"):"https://samiwater-backend.onrender.com/api");
const fmt = n => (Number(n) || 0).toLocaleString("fa-IR");
const T = {
  pdf: "\ud83d\udcc4 \u062f\u0627\u0646\u0644\u0648\u062f / \u0686\u0627\u067e PDF",
  h: "\u0641\u0631\u0645 \u0631\u0633\u0645\u06cc \u062a\u0633\u0648\u06cc\u0647 \u062d\u0633\u0627\u0628 \u062f\u0648\u0631\u0647",
  br: "\u0645\u062c\u0645\u0648\u0639\u0647 \u0633\u0627\u0645\u06cc\u200c\u0648\u0627\u062a\u0631",
  nf: "\u0633\u0646\u062f \u062a\u0633\u0648\u06cc\u0647 \u06cc\u0627\u0641\u062a \u0646\u0634\u062f.",
  tm: " \u062a\u0648\u0645\u0627\u0646"
};
document.getElementById("btnPdf").textContent = T.pdf;
async function loadVoucher() {
  const app = document.getElementById("app");
  const tk = new URLSearchParams(location.search).get("t");
  if (!tk) { app.textContent = T.nf; return; }
  try {
    const r = await fetch(API + "/requests/settlement-voucher/" + encodeURIComponent(tk));
    const d = await r.json();
    if (!d.ok || !d.voucher) { app.textContent = T.nf; return; }
    renderVoucher(app, d.voucher);
  } catch (e) { app.textContent = T.nf; }
}
function renderVoucher(app, v) {
  const dt = v.date ? new Date(v.date).toLocaleDateString("fa-IR") : "-";
  const rows = [
    ["\u062c\u0645\u0639 \u06a9\u0644 \u06a9\u0627\u0631\u06a9\u0631\u062f", fmt(v.totalBill) + T.tm],
    ["\u0647\u0632\u06cc\u0646\u0647 \u0642\u0637\u0639\u0627\u062a", fmt(v.cogsAmount) + T.tm],
    ["\u06a9\u0627\u0631\u062a\u200c\u062e\u0648\u0627\u0646", fmt(v.actualPos) + T.tm],
    ["\u0686\u06a9 \u062a\u062d\u0648\u06cc\u0644\u06cc", fmt(v.actualCheck) + T.tm],
    ["\u0648\u062c\u0647 \u0646\u0642\u062f \u062a\u062d\u0648\u06cc\u0644\u06cc", fmt(v.finalCashReceived) + T.tm],
    ["\u0628\u0633\u062a\u0627\u0646\u06a9\u0627\u0631\u06cc / \u06a9\u0633\u0648\u0631\u0627\u062a", fmt(v.customCreditsSum) + T.tm]
  ].map(x => `<tr><th>${x[0]}</th><td>${x[1]}</td></tr>`).join("");
  const codes = Array.isArray(v.invoiceCodes) && v.invoiceCodes.length ? v.invoiceCodes.join(" \u060c ") : "-";
  app.innerHTML = `<div class="hd"><div><h1 class="ttl">${T.h}</h1><small>${T.br}</small></div><img src="logoasli.png" onerror="this.style.display='none'"></div>`
    + `<div class="grid"><div class="box"><b>\u062a\u06a9\u0646\u0633\u06cc\u0646: </b>${v.technicianName || "-"}</div><div class="box"><b>\u0634\u0645\u0627\u0631\u0647 \u0633\u0646\u062f: </b>${v.code || v.vToken}</div>`
    + `<div class="box"><b>\u0628\u0627\u0632\u0647: </b>${v.fromDate || "-"} \u062a\u0627 ${v.toDate || "-"}</div><div class="box"><b>\u062a\u0627\u0631\u06cc\u062e: </b>${dt} (${v.ordersCount || 0})</div></div>`
    + `<table>${rows}<tr class="hl"><th>\u062f\u0633\u062a\u0645\u0632\u062f \u062e\u0627\u0644\u0635</th><td>${fmt(v.actualWage) + T.tm}</td></tr></table>`
    + (() => { const a = v.auditSummary || {}, r = a.returns || {total:0,done:0,notDone:0}, s = a.suspends || {total:0,done:0,notDone:0}; return "<table><tr><th>\u06af\u0632\u0627\u0631\u0634 \u062f\u0631\u062e\u0648\u0627\u0633\u062a\u200c\u0647\u0627\u06cc \u062f\u0648\u0631\u0647</th><th>\u06a9\u0644</th><th>\u0627\u0646\u062c\u0627\u0645\u200c\u0634\u062f\u0647</th><th>\u0627\u0646\u062c\u0627\u0645\u200c\u0646\u0634\u062f\u0647</th></tr><tr><th>\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u0628\u0631\u06af\u0634\u062a \u0641\u0627\u06a9\u062a\u0648\u0631</th><td>" + fmt(r.total) + "</td><td>" + fmt(r.done) + "</td><td>" + fmt(r.notDone) + "</td></tr><tr><th>\u062f\u0631\u062e\u0648\u0627\u0633\u062a \u062a\u0639\u0644\u06cc\u0642 \u0633\u0641\u0627\u0631\u0634</th><td>" + fmt(s.total) + "</td><td>" + fmt(s.done) + "</td><td>" + fmt(s.notDone) + "</td></tr></table>"; })()
    + `<div class="box" style="margin-bottom:10px"><b>\u0641\u0627\u06a9\u062a\u0648\u0631\u0647\u0627: </b>${codes}</div>`
    + (v.note ? `<div class="box"><b>\u062a\u0648\u0636\u06cc\u062d\u0627\u062a: </b>${v.note}</div>` : "")
    + `<div class="signs"><div class="sig">\u0627\u0645\u0636\u0627\u06cc \u0645\u062f\u06cc\u0631\u06cc\u062a / \u062d\u0633\u0627\u0628\u062f\u0627\u0631\u06cc</div><div class="sig">\u0627\u0645\u0636\u0627\u06cc \u062a\u06a9\u0646\u0633\u06cc\u0646</div></div>`;
}
loadVoucher();
