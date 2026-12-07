// TrialGuard - full-page warning, used on browsers without desktop notifications (Safari).
(async function () {
  "use strict";
  const id = new URLSearchParams(location.search).get("id");
  const data = await chrome.storage.local.get("trials");
  const trials = Array.isArray(data.trials) ? data.trials : [];
  const t = trials.find(x => x.id === id);
  const $ = s => document.getElementById(s);
  if (!t) {
    $("title").textContent = "This trial is no longer tracked";
    document.querySelector(".buttons").hidden = true;
    return;
  }
  const days = TG.daysUntil(t.endDate);
  $("title").textContent = t.service + " free trial";
  $("when").textContent = days <= 0 ? "Charges TODAY" : days === 1 ? "Charges TOMORROW" : "Charges in " + days + " days";
  $("details").textContent = "Your trial ends " + TG.prettyDay(t.endDate) + (t.price ? ", then it costs " + TG.normalizePrice(t.price) : "") + ". Cancel now if you don't want to keep it.";

  $("btnCancel").addEventListener("click", () => { location.href = t.cancelUrl || TG.searchCancelLink(t.service); });
  $("btnDone").addEventListener("click", async () => {
    t.status = "cancelled";
    await chrome.storage.local.set({ trials });
    window.close();
  });
  $("btnLater").addEventListener("click", () => window.close());
})();
