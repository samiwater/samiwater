(function(){
  const aFmt = n => (Number(n) || 0).toLocaleString("fa-IR");
  const pMap = { pos:"\u06a9\u0627\u0631\u062a\u200c\u062e\u0648\u0627\u0646", cash:"\u0646\u0642\u062f", check:"\u0686\u06a9", mixed:"\u062a\u0631\u06a9\u06cc\u0628\u06cc", unpaid:"\u062a\u0633\u0648\u06cc\u0647\u200c\u0646\u0634\u062f\u0647" };
  const sMap = { approved:"\u2705 \u062a\u0627\u06cc\u06cc\u062f \u0634\u062f\u0647", rejected:"\u274c \u0631\u062f \u0634\u062f\u0647", pending:"\u23f3 \u062f\u0631 \u0627\u0646\u062a\u0638\u0627\u0631" };
  const bar = document.querySelector(".m-btn")?.parentElement;
  const btn = document.createElement("button");
  btn.className = "m-btn"; btn.style.cssText = "background:#7c3aed;color:#fff;";
  btn.textContent = "\ud83d\udd0d \u0628\u0627\u06cc\u06af\u0627\u0646\u06cc \u0642\u0628\u0644/\u0628\u0639\u062f \u0648 \u062a\u0639\u0644\u06cc\u0642";
  btn.onclick = () => window.openAuditArchiveModal();
  if (bar) bar.appendChild(btn); else { btn.style.cssText += "position:fixed;bottom:14px;left:14px;z-index:999;padding:10px 14px;border-radius:10px;"; document.body.appendChild(btn); }
  const m = document.createElement("div");
  m.id = "auditArchModal";
  m.style.cssText = "display:none;position:fixed;inset:0;background:rgba(0,0,0,.78);z-index:9999;align-items:center;justify-content:center;padding:12px;direction:rtl;";
  m.innerHTML = '<div style="background:#0f172a;color:#f8fafc;width:100%;max-width:860px;max-height:90vh;overflow-y:auto;border-radius:14px;padding:16px;border:1px solid #334155;">'
    + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap;"><h3 style="margin:0;color:#c084fc;">\ud83d\udd0d \u0628\u0627\u06cc\u06af\u0627\u0646\u06cc \u0628\u0631\u06af\u0634\u062a \u0641\u0627\u06a9\u062a\u0648\u0631 (\u0642\u0628\u0644/\u0628\u0639\u062f) \u0648 \u062a\u0639\u0644\u06cc\u0642\u200c\u0647\u0627</h3>'
    + '<button id="clsAuditM" style="padding:6px 14px;border-radius:8px;border:1px solid #475569;background:transparent;color:#fff;cursor:pointer;">\u0628\u0633\u062a\u0646</button></div>'
    + '<select id="selAuditV" style="width:100%;padding:9px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #475569;margin-bottom:12px;"></select>'
    + '<div id="auditArchBody"></div></div>';
  document.body.appendChild(m);
  document.getElementById("clsAuditM").onclick = () => { m.style.display = "none"; };
  window._aHelpers = { aFmt, pMap, sMap, m };
})();
window.openAuditArchiveModal = async function() {
  const { m } = window._aHelpers;
  const sel = document.getElementById("selAuditV");
  const vs = (typeof settings !== "undefined" && settings.settlementVouchers) || [];
  sel.innerHTML = '<option value="open">\ud83d\udcc2 \u062f\u0648\u0631\u0647 \u062c\u0627\u0631\u06cc (\u062a\u0633\u0648\u06cc\u0647\u200c\u0646\u0634\u062f\u0647 / \u0628\u0627\u0632)</option>'
    + vs.filter(v => v && v.vToken).map(v => `<option value="${v.vToken}">${v.technicianName || "-"} | ${v.code || v.vToken} (${v.fromDate || ""} \u062a\u0627 ${v.toDate || ""})</option>`).join("");
  sel.onchange = () => window.loadAuditArchive(sel.value);
  m.style.display = "flex";
  window.loadAuditArchive(sel.value);
};
window.loadAuditArchive = async function(tk) {
  const { aFmt, pMap, sMap } = window._aHelpers, box = document.getElementById("auditArchBody");
  box.innerHTML = "<p>...</p>";
  const base = typeof API !== "undefined" ? API : ((/^https?:/i.test(location.protocol)&&!/vercel\.app/i.test(location.hostname))?(location.origin+"/api"):"https://samiwater-backend.onrender.com/api");
  try {
    const r = await fetch(base + "/requests/settlement-audit/" + encodeURIComponent(tk));
    const d = await r.json();
    if (!d.ok || !d.items?.length) { box.innerHTML = '<p style="color:#94a3b8">\u0645\u0648\u0631\u062f\u06cc \u062b\u0628\u062a \u0646\u0634\u062f\u0647 \u0627\u0633\u062a.</p>'; return; }
    const fmtSn = s => !s ? '<i style="color:#94a3b8">\u0647\u0646\u0648\u0632 \u0627\u0635\u0644\u0627\u062d \u0646\u0634\u062f\u0647</i>'
      : `<b>\u0645\u0628\u0644\u063a:</b> ${aFmt(s.payable)} | <b>\u067e\u0631\u062f\u0627\u062e\u062a:</b> ${pMap[s.payMethod] || s.payMethod || "-"}<br><small>${(s.items||[]).map(i => (i.title||"")+"("+ (i.qty||1) +")").join("\u060c ") || s.workReport || "-"}</small>`;
    box.innerHTML = d.items.map(x => `<div style="background:#1e293b;border:1px solid #334155;border-radius:10px;padding:10px;margin-bottom:10px;font-size:13px;">`
      + `<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:6px;"><b>${x.kind === "return" ? "\ud83d\udd04 \u0628\u0631\u06af\u0634\u062a \u0641\u0627\u06a9\u062a\u0648\u0631" : "\u23f8\ufe0f \u062a\u0639\u0644\u06cc\u0642"} | ${x.techName || "-"} | ${x.customer || "-"} (${x.invoiceCode || "-"})</b><span>${sMap[x.status] || x.status}</span></div>`
      + `<div style="color:#cbd5e1;margin-bottom:6px;">\u062f\u0644\u06cc\u0644: ${x.reason || "-"} ${x.rejectedNote ? " | \u0639\u0644\u062a \u0631\u062f: " + x.rejectedNote : ""}</div>`
      + (x.kind === "return" ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;"><div style="background:#450a0a;padding:8px;border-radius:8px;"><b>\ud83d\udd34 \u0642\u0628\u0644 \u0627\u0632 \u0628\u0631\u06af\u0634\u062a:</b><br>${fmtSn(x.before)}</div><div style="background:#052e16;padding:8px;border-radius:8px;"><b>\ud83d\udfe2 \u0628\u0639\u062f \u0627\u0632 \u0627\u0635\u0644\u0627\u062d:</b><br>${fmtSn(x.after)}</div></div>` : "")
      + `</div>`).join("");
  } catch (e) { box.innerHTML = '<p style="color:#f87171">\u062e\u0637\u0627 \u062f\u0631 \u062f\u0631\u06cc\u0627\u0641\u062a \u0627\u0637\u0644\u0627\u0639\u0627\u062a</p>'; }
};
