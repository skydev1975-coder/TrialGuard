// TrialGuard - toolbar popup: your trial list, add/edit form and settings.

(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  let trials = [];
  let settings = Object.assign({}, TG.DEFAULT_SETTINGS);
  let editingId = null;
  let isPro = false;
  let formRepeat = "";
  const EXTPAY_ID = "trialguard";   // must match background.js
  const SITE_ORIGINS = ["http://*/*", "https://*/*"];

  // ---------- helpers ----------
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function show(view) {
    for (const v of ["viewList", "viewForm", "viewSettings", "viewSupport", "viewPro"]) $(v).hidden = v !== view;
  }
  async function load() {
    const data = await chrome.storage.local.get(["trials", "settings", "ignoredSites"]);
    trials = Array.isArray(data.trials) ? data.trials : [];
    settings = Object.assign({}, TG.DEFAULT_SETTINGS, data.settings || {});
    return data;
  }
  async function saveTrials() {
    await chrome.storage.local.set({ trials });
    chrome.runtime.sendMessage({ type: "recheck" }).catch(() => {});
  }
  function openUrl(url) {
    chrome.tabs.create({ url });
    window.close();
  }

  // ---------- list ----------
  function trialCard(t) {
    const days = TG.daysUntil(t.endDate);
    const card = el("div", "card");
    const top = el("div", "card-top");
    top.appendChild(el("div", "svc", t.service));
    const pill = el("span", "pill", t.status === "cancelled" ? "Cancelled" : TG.countdownText(days));
    if (t.status === "cancelled") { pill.className = "pill ended"; card.classList.add("dim"); }
    else if (days < 0) pill.className = "pill ended";
    else if (days <= 1) { pill.className = "pill urgent"; card.classList.add("urgent"); }
    else if (days <= 3) { pill.className = "pill soon"; card.classList.add("soon"); }
    top.appendChild(pill);
    card.appendChild(top);

    const metaBits = t.repeat
      ? ["Renews " + TG.prettyDay(t.endDate) + (t.repeat === "year" ? " (yearly)" : " (monthly)")].concat(t.price ? [TG.normalizePrice(t.price)] : [])
      : TG.isFullPrice(t)
      ? ["Full price from " + TG.prettyDay(t.endDate)].concat(t.price ? [TG.normalizePrice(t.price)] : [])
      : ["Ends " + TG.prettyDay(t.endDate)].concat(t.price ? ["then " + TG.normalizePrice(t.price)] : []);
    card.appendChild(el("div", "meta", metaBits.join(" · ")));

    const actions = el("div", "actions");
    if (t.status === "active") {
      const cancel = el("button", "btn-cancel", "Cancel it ↗");
      cancel.title = t.cancelUrl ? "Open the cancel page" : "Search how to cancel";
      cancel.addEventListener("click", () => openUrl(t.cancelUrl || TG.searchCancelLink(t.service)));
      actions.appendChild(cancel);

      const done = el("button", "btn-done", "✓ I cancelled");
      done.title = "Stop the warnings for this trial";
      done.addEventListener("click", async () => {
        const cur = trials.find(x => x.id === t.id);  // always change the current copy
        if (cur) cur.status = "cancelled";
        await saveTrials();
        render();
      });
      actions.appendChild(done);

      const edit = el("button", "btn-plain", "Edit");
      edit.addEventListener("click", () => openForm(t));
      actions.appendChild(edit);
    }
    const del = el("button", "btn-plain", "Remove");
    del.addEventListener("click", async () => {
      if (del.dataset.sure !== "1") { del.dataset.sure = "1"; del.textContent = "Sure? Remove"; return; }
      trials = trials.filter(x => x.id !== t.id);
      await saveTrials();
      render();
    });
    actions.appendChild(del);
    card.appendChild(actions);
    return card;
  }

  function render() {
    const byDate = (a, b) => (a.endDate || "").localeCompare(b.endDate || "");
    const active = trials.filter(t => t.status === "active" && TG.daysUntil(t.endDate) >= 0).sort(byDate);
    const ended = trials.filter(t => t.status === "active" && TG.daysUntil(t.endDate) < 0).sort(byDate);
    const cancelled = trials.filter(t => t.status === "cancelled").sort(byDate).reverse();

    const fill = (id, list) => { const box = $(id); box.textContent = ""; list.forEach(t => box.appendChild(trialCard(t))); };
    fill("listActive", active);
    fill("listEnded", ended);
    fill("listCancelled", cancelled);

    $("secEnded").hidden = ended.length === 0;
    $("empty").hidden = active.length > 0;
    $("activeHeading").textContent = active.length ? "Your trials (" + active.length + ")" : "Your trials";
    $("secCancelled").hidden = cancelled.length === 0;
    $("cancelledCount").textContent = cancelled.length;
    renderPro(active, cancelled);
  }

  // ---------- Pro: money summary ----------
  // "$9.99/month" -> 9.99, "$120/year" -> 10, "€3 a week" -> 13
  function monthlyAmount(price) {
    const p = String(price || "");
    const m = p.match(/(\d{1,5}(?:[.,]\d{1,2})?)/);
    if (!m) return 0;
    let v = parseFloat(m[1].replace(",", "."));
    if (/(\/\s*(yr|year)|annual|yearly|per year|a year)/i.test(p)) v /= 12;
    else if (/(week|wk)/i.test(p)) v = v * 52 / 12;
    return v;
  }
  function money(v, list) {
    const sym = (list.map(t => String(t.price || "").match(/[$€£¥₹]/)).find(Boolean) || ["$"])[0];
    return sym + (Math.round(v * 100) / 100).toFixed(2).replace(/\.00$/, "");
  }
  function renderPro(active, cancelled) {
    $("btnProTeaser").hidden = isPro;
    $("proSummary").hidden = !isPro || (active.length + cancelled.length === 0);
    if (!isPro) return;
    const all = active.concat(cancelled);
    $("sumCharge").textContent = money(active.reduce((a, t) => a + monthlyAmount(t.price), 0), all);
    $("sumSaved").textContent = money(cancelled.reduce((a, t) => a + monthlyAmount(t.price), 0), all);
  }

  $("toggleCancelled").addEventListener("click", () => {
    const list = $("listCancelled");
    list.hidden = !list.hidden;
    $("toggleCancelled").firstChild.textContent = list.hidden ? "Show cancelled (" : "Hide cancelled (";
  });

  // ---------- add / edit form ----------
  function setChip(days) {
    for (const b of $("lengthChips").querySelectorAll("button")) b.classList.toggle("on", b.dataset.days !== undefined && Number(b.dataset.days) === days);
  }

  function openForm(t) {
    editingId = t ? t.id : null;
    $("formTitle").textContent = t ? "Edit trial" : "Add a trial";
    $("fService").value = t ? t.service : "";
    setEnd(t ? t.endDate : TG.toDayString(TG.addDays(TG.today(), settings.defaultTrialDays || 7)));
    closeCal();
    $("fPrice").value = t ? (t.price || "") : "";
    $("fCancel").value = t ? (t.cancelUrl || "") : "";
    $("formError").hidden = true;
    setChip(t ? null : (settings.defaultTrialDays || 7));
    setRepeat(t && t.repeat ? t.repeat : "");
    $("repeatWrap").hidden = !isPro;
    show("viewForm");
    $("fService").focus();
  }

  $("lengthChips").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    const end = b.dataset.months ? TG.addMonths(TG.today(), Number(b.dataset.months)) : TG.addDays(TG.today(), Number(b.dataset.days));
    setEnd(TG.toDayString(end));
    closeCal();
    for (const x of $("lengthChips").querySelectorAll("button")) x.classList.toggle("on", x === b);
  });
  function setRepeat(r) {
    formRepeat = r || "";
    for (const b of $("repeatChips").querySelectorAll("button")) b.classList.toggle("on", b.dataset.repeat === formRepeat);
  }
  $("repeatChips").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (b) setRepeat(b.dataset.repeat);
  });

  // ---------- built-in calendar ----------
  let calMonth = null; // first day of the month on show

  function setEnd(day) {
    $("fEnd").value = day;
    $("fEndText").textContent = TG.parseDay(day) ? TG.prettyDay(day) : "Pick a day";
  }
  function closeCal() { $("cal").hidden = true; $("fEndBtn").classList.remove("open"); }

  function renderCal() {
    const grid = $("calGrid");
    grid.textContent = "";
    $("calTitle").textContent = calMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    for (const d of ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]) grid.appendChild(el("div", "cal-dow", d));
    for (let i = 0; i < calMonth.getDay(); i++) grid.appendChild(el("div"));
    const daysInMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 0).getDate();
    const todayStr = TG.toDayString(TG.today());
    for (let n = 1; n <= daysInMonth; n++) {
      const dayStr = TG.toDayString(new Date(calMonth.getFullYear(), calMonth.getMonth(), n));
      const b = el("button", "cal-day", String(n));
      b.type = "button";
      if (dayStr < todayStr) { b.classList.add("past"); b.disabled = true; } // a bill can't be in the past
      if (dayStr === todayStr) b.classList.add("today");
      if (dayStr === $("fEnd").value) b.classList.add("picked");
      b.addEventListener("click", () => { setEnd(dayStr); setChip(null); closeCal(); });
      grid.appendChild(b);
    }
  }

  $("fEndBtn").addEventListener("click", () => {
    if (!$("cal").hidden) { closeCal(); return; }
    const picked = TG.parseDay($("fEnd").value) || TG.today();
    calMonth = new Date(picked.getFullYear(), picked.getMonth(), 1);
    renderCal();
    $("cal").hidden = false;
    $("fEndBtn").classList.add("open");
  });
  $("calPrev").addEventListener("click", () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1); renderCal(); });
  $("calNext").addEventListener("click", () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1); renderCal(); });

  // Fill the cancel page when a known service name is typed.
  $("fService").addEventListener("input", () => {
    const link = TG.findCancelLink("", $("fService").value);
    if (link && (!$("fCancel").value || $("fCancel").dataset.auto === "1")) {
      $("fCancel").value = link;
      $("fCancel").dataset.auto = "1";
    }
  });
  $("fCancel").addEventListener("input", () => { $("fCancel").dataset.auto = "0"; });

  $("btnAdd").addEventListener("click", () => openForm(null));
  $("btnCancelForm").addEventListener("click", () => { show("viewList"); });

  $("btnSave").addEventListener("click", async () => {
    const service = $("fService").value.trim();
    const endDate = $("fEnd").value;
    let cancelUrl = $("fCancel").value.trim();
    const err = msg => { $("formError").textContent = msg; $("formError").hidden = false; };
    if (!service) return err("Please type the service name.");
    if (!TG.parseDay(endDate)) return err("Please pick the day the trial ends.");
    if (cancelUrl && !/^https?:\/\//i.test(cancelUrl)) cancelUrl = "https://" + cancelUrl;
    if (!cancelUrl) cancelUrl = TG.findCancelLink("", service);

    if (editingId) {
      const t = trials.find(x => x.id === editingId);
      if (t) {
        if (t.endDate !== endDate) t.warned = {}; // new date, warn again
        Object.assign(t, { service, endDate, price: TG.normalizePrice($("fPrice").value), cancelUrl, repeat: formRepeat });
        await saveTrials();
      }
    } else {
      await chrome.runtime.sendMessage({
        type: "addTrial",
        trial: { service, endDate, price: TG.normalizePrice($("fPrice").value), cancelUrl, addedFrom: "manual", repeat: formRepeat }
      });
      await load();
    }
    render();
    show("viewList");
  });

  // ---------- settings ----------
  async function openSettings() {
    const data = await chrome.storage.local.get(["settings", "ignoredSites"]);
    settings = Object.assign({}, TG.DEFAULT_SETTINGS, data.settings || {});
    for (const box of document.querySelectorAll("[data-warn]")) {
      box.checked = settings.warnDays.includes(Number(box.dataset.warn));
    }
    const w14 = document.querySelector('[data-warn="14"]');
    w14.disabled = !isPro;
    if (!isPro) w14.checked = false;
    $("warn14Row").classList.toggle("locked", !isPro);
    $("sDefault").value = settings.defaultTrialDays || 7;
    const ignored = Array.isArray(data.ignoredSites) ? data.ignoredSites : [];
    const box = $("ignoredList");
    box.textContent = "";
    if (!ignored.length) box.appendChild(el("div", "none", "None. Use \"Never ask on this site\" on a page to add one."));
    for (const site of ignored) {
      const row = el("div", "site");
      row.appendChild(el("span", "", site));
      const rm = el("button", "btn-plain", "Ask again");
      rm.style.cssText = "font-size:11px;padding:4px 8px;border-radius:6px;";
      rm.addEventListener("click", async () => {
        const d = await chrome.storage.local.get("ignoredSites");
        await chrome.storage.local.set({ ignoredSites: (d.ignoredSites || []).filter(s => s !== site) });
        row.remove();
      });
      row.appendChild(rm);
      box.appendChild(row);
    }
    show("viewSettings");
  }

  $("btnSettings").addEventListener("click", () => {
    if (!$("viewSettings").hidden) { show("viewList"); return; }
    openSettings();
  });

  $("btnSettingsDone").addEventListener("click", async () => {
    const warnDays = [...document.querySelectorAll("[data-warn]")].filter(b => b.checked).map(b => Number(b.dataset.warn));
    let def = parseInt($("sDefault").value, 10);
    if (!(def >= 1 && def <= 365)) def = 7;
    settings = Object.assign({}, settings, { warnDays, defaultTrialDays: def });
    await chrome.storage.local.set({ settings });
    chrome.runtime.sendMessage({ type: "recheck" }).catch(() => {});
    show("viewList");
  });

  // ---------- Pro (one-time unlock through ExtensionPay) ----------
  function applyPro(paid) {
    isPro = !!paid;
    $("proLocked").hidden = isPro;
    $("proOn").hidden = !isPro;
    render();
  }
  // Developer unlock: Pro is on when this copy is loaded unpacked (Chrome "Load unpacked",
  // Firefox about:debugging "Load Temporary Add-on"). Store installs always report
  // installType "normal", so this never unlocks a published copy.
  const isDevInstall = () => new Promise(res => {
    try { chrome.management.getSelf(i => res(!!i && i.installType === "development")); } catch (e) { res(false); }
  });
  let extpay = null;
  try { extpay = ExtPay(EXTPAY_ID); } catch (e) { /* payments unavailable */ }
  chrome.storage.onChanged.addListener((ch, area) => {
    if (area === "local" && ch.proPaid) applyPro(ch.proPaid.newValue);
  });
  function refreshPro() {
    if (!extpay) return;
    extpay.getUser()
      .then(async user => chrome.storage.local.set({ proPaid: !!user.paid || await isDevInstall() }))
      .catch(() => { /* offline: keep the saved status */ });
  }
  $("btnProTeaser").addEventListener("click", () => show("viewPro"));
  $("btnSettingsPro").addEventListener("click", () => show("viewPro"));
  $("btnProBack").addEventListener("click", () => show("viewList"));

// Open ExtensionPay. If it can't be reached, say so on the button instead of doing nothing.
async function payAction(btn, fn) {
  const label = btn.textContent;
  btn.disabled = true; btn.textContent = "Opening…";
  try {
    if (!extpay) throw new Error("payments unavailable");
    await fn();
    btn.textContent = label;
  } catch (e) {
    console.error("Pro unlock:", e);
    btn.textContent = "Couldn't open it. Try again later";
    setTimeout(() => { btn.textContent = label; }, 4000);
  } finally { btn.disabled = false; }
}
  $("btnBuyPro").addEventListener("click", e => payAction(e.currentTarget, () => extpay.openPaymentPage()));
  $("btnRestorePro").addEventListener("click", e => payAction(e.currentTarget, () => extpay.openLoginPage()));

  // Backup = the whole list as text. Copy it, keep it anywhere, paste it back later.
  const say = msg => { $("backupMsg").textContent = msg; };
  $("btnBackup").addEventListener("click", async () => {
    const data = await chrome.storage.local.get(["trials", "settings", "ignoredSites"]);
    const text = JSON.stringify({ app: "TrialGuard", version: 1, saved: TG.toDayString(TG.today()), ...data });
    try { await navigator.clipboard.writeText(text); say("Backup copied. Paste it in a note or email to keep it safe."); }
    catch (e) { $("restoreBox").hidden = false; $("restoreText").value = text; $("restoreText").select(); say("Copy the text above (Ctrl+C)."); }
  });
  $("btnRestoreShow").addEventListener("click", () => { $("restoreBox").hidden = !$("restoreBox").hidden; $("restoreText").value = ""; $("restoreText").focus(); say(""); });
  $("btnRestoreDo").addEventListener("click", async () => {
    let data;
    try { data = JSON.parse($("restoreText").value); } catch (e) { data = null; }
    if (!data || data.app !== "TrialGuard" || !Array.isArray(data.trials)) { say("That doesn't look like a TrialGuard backup."); return; }
    // Add trials we don't have yet; never delete anything.
    const have = new Set(trials.map(t => t.id));
    const added = data.trials.filter(t => t && t.id && t.service && TG.parseDay(t.endDate) && !have.has(t.id));
    trials = trials.concat(added);
    await saveTrials();
    if (data.settings) await chrome.storage.local.set({ settings: Object.assign({}, settings, data.settings) });
    $("restoreBox").hidden = true;
    say("Restored " + added.length + (added.length === 1 ? " item." : " items."));
    render();
  });

  // ---------- support screen (donation links open in a new tab; nothing is sent) ----------
  $("btnSupport").addEventListener("click", () => show("viewSupport"));
  $("btnSupportBack").addEventListener("click", () => show("viewList"));
  for (const b of document.querySelectorAll("#viewSupport [data-url]")) {
    b.addEventListener("click", () => openUrl(b.dataset.url));
  }
  $("btnCopyBtc").addEventListener("click", async () => {
    const addr = $("btcAddress").textContent.trim();
    try { await navigator.clipboard.writeText(addr); }
    catch (e) { // older browsers: select the text so it can be copied by hand
      const r = document.createRange(); r.selectNodeContents($("btcAddress"));
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    }
    $("btnCopyBtc").textContent = "Copied ✓";
    setTimeout(() => { $("btnCopyBtc").textContent = "Copy"; }, 1800);
  });

  // ---------- site permission (Firefox / Safari ask for it separately) ----------
  async function checkPermission() {
    if (!chrome.permissions || !chrome.permissions.contains) return;
    try {
      const ok = await chrome.permissions.contains({ origins: SITE_ORIGINS });
      $("permBanner").hidden = ok;
    } catch (e) { /* not supported: nothing to show */ }
  }
  $("btnGrant").addEventListener("click", async () => {
    try {
      const ok = await chrome.permissions.request({ origins: SITE_ORIGINS });
      $("permBanner").hidden = ok;
    } catch (e) { /* user closed it */ }
  });

  // ---------- start ----------
  const dl = $("knownServices");
  for (const entry of TG.CANCEL_LINKS) { const o = document.createElement("option"); o.value = entry.name; dl.appendChild(o); }

  load().then(async () => {
    const d = await chrome.storage.local.get({ proPaid: false });
    applyPro(d.proPaid);
    refreshPro();
  });
  checkPermission();
})();
