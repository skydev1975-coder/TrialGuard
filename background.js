// TrialGuard - background: checks your trials every hour, shows warnings, keeps the badge count.

// Chrome loads this file alone as a service worker; Firefox loads common.js first (see manifest).
if (typeof TG === "undefined" && typeof importScripts === "function") {
  importScripts("common.js", "ExtPay.js");
}

// ---------- Pro: one-time unlock through ExtensionPay ----------
const EXTPAY_ID = "trialguard";   // must match the extension id on extensionpay.com
const extpay = ExtPay(EXTPAY_ID);
extpay.startBackground();
// Developer unlock: Pro is on when this copy is loaded unpacked (Chrome "Load unpacked",
// Firefox about:debugging "Load Temporary Add-on"). Store installs always report
// installType "normal", so this never unlocks a published copy.
const isDevInstall = () => new Promise(res => {
  try { chrome.management.getSelf(i => res(!!i && i.installType === "development")); } catch (e) { res(false); }
});
// Paid status is saved in storage so everything works offline.
extpay.onPaid.addListener(() => chrome.storage.local.set({ proPaid: true }));
async function refreshPro() {
  if (await isDevInstall()) { await chrome.storage.local.set({ proPaid: true }); return; }
  try {
    const user = await ExtPay(EXTPAY_ID).getUser();
    await chrome.storage.local.set({ proPaid: !!user.paid });
  } catch (e) { /* offline: keep the saved status */ }
}

const CHECK_ALARM = "trialguard-check";

async function getData() {
  const data = await chrome.storage.local.get(["trials", "settings"]);
  return {
    trials: Array.isArray(data.trials) ? data.trials : [],
    settings: Object.assign({}, TG.DEFAULT_SETTINGS, data.settings || {})
  };
}

// Toolbar badge: how many active trials end within 7 days. Red when one ends tomorrow or sooner.
async function updateBadge() {
  const { trials } = await getData();
  let soon = 0, urgent = false;
  for (const t of trials) {
    if (t.status !== "active") continue;
    const d = TG.daysUntil(t.endDate);
    if (d === null || d < 0) continue;
    if (d <= 7) soon++;
    if (d <= 1) urgent = true;
  }
  await chrome.action.setBadgeText({ text: soon ? String(soon) : "" });
  await chrome.action.setBadgeBackgroundColor({ color: urgent ? "#e5484d" : "#f5a524" });
  if (chrome.action.setBadgeTextColor) {
    try { await chrome.action.setBadgeTextColor({ color: "#ffffff" }); } catch (e) { /* older browsers */ }
  }
}

function warningMessage(trial, days) {
  const when = days <= 0 ? "TODAY" : days === 1 ? "TOMORROW" : "in " + days + " days";
  const price = trial.price ? " (" + TG.normalizePrice(trial.price) + ")" : "";
  if (trial.repeat) {
    return {
      title: "⚠ " + trial.service + " renews " + when,
      message: "Next charge " + TG.prettyDay(trial.endDate) + price + ".\nClick here to open the cancel page."
    };
  }
  return {
    title: "⚠ " + trial.service + " will charge you " + when,
    message: (TG.isFullPrice(trial) ? "Full price starts " : "Your free trial ends ") + TG.prettyDay(trial.endDate) + price + ".\nClick here to open the cancel page."
  };
}

// Show a warning. Uses a desktop notification where the browser has them
// (Chrome, Edge, Brave, Opera, Vivaldi, Firefox). Safari has no notification
// API for extensions, so there we open a TrialGuard warning tab instead.
async function showWarning(trial, days) {
  const msg = warningMessage(trial, days);
  const id = "tg|" + trial.id + "|" + Date.now();
  if (chrome.notifications && chrome.notifications.create) {
    const base = { type: "basic", iconUrl: chrome.runtime.getURL("icons/icon128.png"), title: msg.title, message: msg.message };
    try {
      await chrome.notifications.create(id, Object.assign({ priority: 2, requireInteraction: days <= 1 }, base));
      return true;
    } catch (e) {
      try { await chrome.notifications.create(id, base); return true; } // Firefox: no requireInteraction
      catch (e2) { console.warn("TrialGuard: notification failed, opening a tab", e2); }
    }
  }
  try {
    await chrome.tabs.create({ url: chrome.runtime.getURL("warning.html?id=" + encodeURIComponent(trial.id)), active: true });
    return true;
  } catch (e3) {
    console.warn("TrialGuard: could not show warning", e3);
    return false;
  }
}

// Look at every active trial and send the most urgent warning that hasn't been sent yet.
async function checkTrials() {
  const { trials, settings } = await getData();
  const warnDays = (settings.warnDays || []).slice().sort((a, b) => b - a); // e.g. [3, 1, 0]
  let changed = false;

  // Subscriptions (Pro): once a renewal day has passed, move to the next one and warn again.
  for (const t of trials) {
    if (t.status !== "active" || !t.repeat) continue;
    let d = TG.parseDay(t.endDate);
    if (!d || TG.daysUntil(t.endDate) >= 0) continue;
    for (let i = 0; i < 400 && TG.daysUntil(TG.toDayString(d)) < 0; i++) d = TG.addMonths(d, t.repeat === "year" ? 12 : 1);
    t.endDate = TG.toDayString(d);
    t.warned = {};
    changed = true;
  }

  for (const t of trials) {
    if (t.status !== "active") continue;
    const days = TG.daysUntil(t.endDate);
    if (days === null || days < 0) continue;
    t.warned = t.warned || {};

    // All warning levels we've reached, e.g. 2 days left reaches the "3 days" level.
    const due = warnDays.filter(w => days <= w && !t.warned[w]);
    if (!due.length) continue;

    const shown = await showWarning(t, days);
    if (!shown) continue; // try again next hour
    for (const w of due) t.warned[w] = true; // only one popup per check, never repeats
    changed = true;
  }

  if (changed) await chrome.storage.local.set({ trials });
  await updateBadge();
}

// Clicking a warning opens that trial's cancel page.
if (chrome.notifications && chrome.notifications.onClicked) chrome.notifications.onClicked.addListener(async (notificationId) => {
  const parts = notificationId.split("|");
  if (parts[0] !== "tg") return;
  const { trials } = await getData();
  const t = trials.find(x => x.id === parts[1]);
  if (t) {
    const url = t.cancelUrl || TG.searchCancelLink(t.service);
    chrome.tabs.create({ url });
  }
  chrome.notifications.clear(notificationId);
});

// Messages from the page checker and the popup.
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    if (msg && msg.type === "addTrial") {
      const { trials } = await getData();
      const t = msg.trial || {};
      const trial = {
        id: TG.newId(),
        service: String(t.service || "Free trial").slice(0, 60),
        domain: String(t.domain || ""),
        startDate: t.startDate || TG.toDayString(TG.today()),
        endDate: t.endDate,
        price: TG.normalizePrice(String(t.price || "")).slice(0, 30),
        cancelUrl: t.cancelUrl || TG.findCancelLink(t.domain, t.service),
        status: "active",
        warned: {},
        addedFrom: t.addedFrom || "manual",
        kind: t.kind === "full" ? "full" : "trial",
        repeat: t.repeat === "month" || t.repeat === "year" ? t.repeat : ""
      };
      if (!TG.parseDay(trial.endDate)) {
        sendResponse({ ok: false, error: "Missing end date" });
        return;
      }
      trials.push(trial);
      await chrome.storage.local.set({ trials });
      await checkTrials();
      sendResponse({ ok: true, trial });
    } else if (msg && msg.type === "isTracked") {
      const { trials } = await getData();
      // Any page of the same site counts (accounts.shopify.com = admin.shopify.com).
      const base = TG.baseDomain(msg.domain);
      const mine = trials.filter(t => t.status === "active" && t.domain && TG.baseDomain(t.domain) === base);
      sendResponse({
        tracked: mine.length > 0,
        hasFullPrice: mine.some(t => TG.isFullPrice(t)),
        service: (mine.find(t => !TG.isFullPrice(t)) || mine[0] || {}).service || ""
      });
    } else if (msg && msg.type === "recheck") {
      await checkTrials();
      sendResponse({ ok: true });
    }
  })();
  return true; // we answer asynchronously
});

// Keep the badge right whenever trials change (popup edits, deletes, etc.).
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.trials) updateBadge();
});

chrome.alarms.onAlarm.addListener(alarm => {
  if (alarm.name === CHECK_ALARM) checkTrials();
});

async function setup() {
  const existing = await chrome.alarms.get(CHECK_ALARM);
  if (!existing) chrome.alarms.create(CHECK_ALARM, { delayInMinutes: 1, periodInMinutes: 60 });
  await checkTrials();
}

chrome.runtime.onInstalled.addListener(setup);
chrome.runtime.onStartup.addListener(setup);
chrome.runtime.onInstalled.addListener(refreshPro);
chrome.runtime.onStartup.addListener(refreshPro);
setup();
