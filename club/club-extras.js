(function(){
  const st = { base: "", auth: "", data: null };
  const origFetch = window.fetch;
  window.fetch = async function(url, opts) {
    const u = String(url || "");
    if (u.includes("/club/me")) {
      st.base = u.split("/club/me")[0];
      const h = opts && opts.headers;
      const a = h ? (typeof h.get === "function" ? (h.get("Authorization") || h.get("authorization")) : (h.Authorization || h.authorization)) : "";
      if (a) st.auth = a;
    }
    const res = await origFetch.apply(this, arguments);
    if (u.includes("/club/me") && res.ok) {
      res.clone().json().then(d => { if (d && d.ok) { st.data = d; setTimeout(window._renderClubExtras, 140); } }).catch(() => {});
    }
    return res;
  };
  window._clubExtraState = st;
})();
window._renderClubExtras = function() {
  const st = window._clubExtraState, d = st.data, app = document.getElementById("app");
  if (!d || !app) return;
  let box = document.getElementById("clubExtrasBox");
  if (!box) { box = document.createElement("div"); box.id = "clubExtrasBox"; app.prepend(box); }
  const doneReqs = (d.requests || []).filter(r => (r.status === "done" || r.status === "completed") && r.id).slice(0, 6);
  const storeUrl = d.storeUrl || "https://samiwater.store";
  const revRows = doneReqs.map(r => {
    const rv = r.review;
    const act = rv
      ? `<span style="color:#4ade80;font-size:12px;">\u2705 \u062e\u062f\u0645\u0627\u062a:${rv.serviceRate}\u2605 | \u06a9\u0627\u0644\u0627:${rv.goodsRate}\u2605 | \u06a9\u0644\u06cc:${rv.overallRate}\u2605</span>`
      : `<button onclick="window._openClubRev('${r.id}','${(r.code||"").replace(/'/g,"")}')" style="padding:6px 12px;border:none;border-radius:8px;background:#f59e0b;color:#111;font-weight:bold;cursor:pointer;font-family:inherit;font-size:12px;">\u2b50 \u062b\u0628\u062a \u0646\u0638\u0631</button>`;
    return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-top:1px solid rgba(148,163,184,.2);font-size:13px;"><span>${r.issueType || "\u0633\u0631\u0648\u06cc\u0633"} ${r.code ? "(" + r.code + ")" : ""}</span>${act}</div>`;
  }).join("");
  box.innerHTML = `<div style="background:linear-gradient(135deg,#0369a1,#0f172a);border:1px solid #38bdf8;border-radius:14px;padding:14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;color:#fff;"><div><b style="font-size:15px;">\ud83d\udecd\ufe0f \u0641\u0631\u0648\u0634\u06af\u0627\u0647 \u0622\u0646\u0644\u0627\u06cc\u0646 \u0633\u0627\u0645\u06cc\u200c\u0648\u0627\u062a\u0631</b><div style="font-size:12px;opacity:.85;margin-top:3px;">\u062f\u0633\u062a\u06af\u0627\u0647\u060c \u0641\u06cc\u0644\u062a\u0631 \u0627\u0648\u0631\u062c\u06cc\u0646\u0627\u0644 \u0648 \u0642\u0637\u0639\u0627\u062a</div></div><a href="${storeUrl}" target="_blank" rel="noopener" style="padding:8px 14px;border-radius:10px;background:#facc15;color:#0f172a;text-decoration:none;font-weight:bold;font-size:13px;white-space:nowrap;">\u0648\u0631\u0648\u062f \u0628\u0647 \u0641\u0631\u0648\u0634\u06af\u0627\u0647</a></div>`
    + (doneReqs.length ? `<div style="background:#1e293b;border:1px solid #334155;border-radius:14px;padding:14px;margin-bottom:12px;color:#f8fafc;"><b style="font-size:14px;color:#fbbf24;">\u2b50 \u0646\u0638\u0631\u0633\u0646\u062c\u06cc \u06a9\u06cc\u0641\u06cc\u062a \u062e\u062f\u0645\u0627\u062a \u0648 \u06a9\u0627\u0644\u0627</b>${revRows}</div>` : "");
};
window._openClubRev = function(reqId, code) {
  let m = document.getElementById("clubRevModal");
  if (!m) {
    m = document.createElement("div"); m.id = "clubRevModal";
    m.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.78);z-index:9999;display:flex;align-items:center;justify-content:center;padding:14px;direction:rtl;";
    document.body.appendChild(m);
  }
  const opts = "<option value='5'>5 \u2b50 \u0639\u0627\u0644\u06cc</option><option value='4'>4 \u2b50 \u062e\u0648\u0628</option><option value='3'>3 \u2b50 \u0645\u062a\u0648\u0633\u0637</option><option value='2'>2 \u2b50 \u0636\u0639\u06cc\u0641</option><option value='1'>1 \u2b50 \u062e\u06cc\u0644\u06cc \u0636\u0639\u06cc\u0641</option>";
  const sS = "width:100%;padding:8px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #475569;margin:4px 0 10px;font-family:inherit;";
  m.style.display = "flex";
  m.innerHTML = `<div style="background:#0f172a;color:#fff;width:100%;max-width:420px;border-radius:14px;padding:16px;border:1px solid #334155;"><h3 style="margin:0 0 10px;color:#fbbf24;">\u2b50 \u0646\u0638\u0631\u0633\u0646\u062c\u06cc ${code || ""}</h3>`
    + `<label>\u062e\u062f\u0645\u0627\u062a \u0648 \u062a\u06a9\u0646\u0633\u06cc\u0646:</label><select id="rvSrv" style="${sS}">${opts}</select>`
    + `<label>\u06a9\u0627\u0644\u0627 \u0648 \u0642\u0637\u0639\u0627\u062a:</label><select id="rvGds" style="${sS}">${opts}</select>`
    + `<label>\u0631\u0636\u0627\u06cc\u062a \u06a9\u0644\u06cc:</label><select id="rvAll" style="${sS}">${opts}</select>`
    + `<textarea id="rvTxt" rows="3" placeholder="\u0646\u0638\u0631 \u0634\u0645\u0627 (\u0627\u062e\u062a\u06cc\u0627\u0631\u06cc)..." style="${sS}"></textarea>`
    + `<div style="display:flex;gap:8px;"><button id="rvSend" style="flex:1;padding:10px;border:none;border-radius:8px;background:#22c55e;color:#052e16;font-weight:bold;cursor:pointer;font-family:inherit;">\u062b\u0628\u062a \u0646\u0638\u0631</button><button onclick="document.getElementById('clubRevModal').style.display='none'" style="padding:10px 14px;border-radius:8px;border:1px solid #475569;background:transparent;color:#fff;cursor:pointer;font-family:inherit;">\u0628\u0633\u062a\u0646</button></div></div>`;
  document.getElementById("rvSend").onclick = async () => {
    const st = window._clubExtraState;
    const body = { requestId: reqId, serviceRate: +document.getElementById("rvSrv").value, goodsRate: +document.getElementById("rvGds").value, overallRate: +document.getElementById("rvAll").value, comment: document.getElementById("rvTxt").value };
    const r = await fetch(st.base + "/club/review", { method: "POST", headers: { "Content-Type": "application/json", ...(st.auth ? { Authorization: st.auth } : {}) }, body: JSON.stringify(body) });
    const d = await r.json();
    if (d.ok) { const it = (st.data?.requests || []).find(x => x.id === reqId); if (it) it.review = d.review; m.style.display = "none"; window._renderClubExtras(); }
    else alert("\u062e\u0637\u0627 \u062f\u0631 \u062b\u0628\u062a \u0646\u0638\u0631");
  };
};
