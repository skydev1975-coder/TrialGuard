// TrialGuard - page checker: notices free-trial signup pages and offers to track the trial.
// It only reads the page text on your computer. Nothing is sent anywhere.

(function () {
  "use strict";
  if (window.top !== window) return;            // main page only, not ads/iframes
  if (window.__trialGuardLoaded) return;
  window.__trialGuardLoaded = true;

  const host = location.hostname.replace(/^www\./, "");
  const SESSION_KEY = "trialguard-dismissed";
  let shown = false;
  let checks = 0;

  function dismissedThisVisit() {
    try { return sessionStorage.getItem(SESSION_KEY) === "1"; } catch (e) { return false; }
  }
  function rememberDismissed() {
    try { sessionStorage.setItem(SESSION_KEY, "1"); } catch (e) { /* ignore */ }
  }

  function pageLooksLikeSignup(text) {
    if (TG.SIGNUP_URL.test(location.pathname + location.search)) return true;
    if (document.querySelector('input[autocomplete^="cc-"], input[name*="card" i], input[id*="cardnumber" i], iframe[src*="stripe"], iframe[name*="card" i]')) return true;
    const buttons = document.querySelectorAll('button, a[role="button"], input[type="submit"], a[class*="btn" i], a[class*="button" i]');
    for (let i = 0; i < buttons.length && i < 400; i++) {
      const label = (buttons[i].innerText || buttons[i].value || "").trim();
      if (label && label.length < 60 && TG.SIGNUP_BUTTON.test(label)) return true;
    }
    return false;
  }

  async function check() {
    if (shown || dismissedThisVisit()) return;
    checks++;
    const body = document.body;
    if (!body) return;
    const text = (body.innerText || "").slice(0, 200000);
    if (!TG.looksLikeTrial(text)) return;
    if (!pageLooksLikeSignup(text)) return;

    // Skip sites you hid the prompt on, and sites you're already tracking.
    const stored = await chrome.storage.local.get(["ignoredSites", "settings"]);
    const ignored = Array.isArray(stored.ignoredSites) ? stored.ignoredSites : [];
    if (ignored.includes(host) || ignored.includes(TG.baseDomain(host))) return;
    const res = await chrome.runtime.sendMessage({ type: "isTracked", domain: host }).catch(() => null);
    if (shown) return;

    const settings = Object.assign({}, TG.DEFAULT_SETTINGS, stored.settings || {});
    // First charge: an exact date on the page wins, otherwise count the trial length.
    const exact = TG.findTrialEndDate(text);
    const end = exact ? { day: exact, found: true } : TG.trialEndDay(text, settings.defaultTrialDays || 7);
    let price = TG.findPrice(text);

    // A later full-price date ("Renews Mar 10, 2027 ... $39/mo").
    let fullPrice = null;
    const renewal = TG.findRenewal(text);
    if (renewal) {
      const gap = (TG.parseDay(renewal.day) - TG.parseDay(end.day)) / 86400000;
      if (gap > 3) fullPrice = renewal;                          // two-step deal: warn for both
      else if (gap >= -3) { end.day = renewal.day; end.found = true; price = renewal.price || price; } // same charge, exact date
    }

    // Already tracking this site: only speak up if this page reveals a full price we don't have yet.
    if (res && res.tracked) {
      if (!fullPrice || res.hasFullPrice) return;
      showPrompt({ service: res.service || TG.prettyServiceName(host), endDay: end.day, daysFound: true, price, fullPrice, onlyFullPrice: true });
      return;
    }

    const siteName = (document.querySelector('meta[property="og:site_name"]') || {}).content;
    showPrompt({
      service: TG.prettyServiceName(host, siteName),
      endDay: end.day,
      daysFound: end.found,
      price,
      fullPrice
    });
  }

  function showPrompt(info) {
    shown = true;
    const endDay = info.endDay;

    const holder = document.createElement("div");
    holder.id = "trialguard-prompt";
    holder.style.cssText = "all:initial;position:fixed;top:16px;right:16px;z-index:2147483647;";
    const shadow = holder.attachShadow({ mode: "closed" });
    shadow.innerHTML = `
      <style>
        [hidden] { display: none !important; }
        * { box-sizing: border-box; font-family: "Segoe UI", system-ui, -apple-system, Arial, sans-serif; }
        .card { width: 330px; background: #14181f; color: #e8edf3; border: 1px solid #2a3340;
                border-radius: 14px; box-shadow: 0 12px 40px rgba(0,0,0,.45); padding: 14px 16px 16px;
                animation: pop .18s ease-out; }
        @keyframes pop { from { transform: translateY(-8px) } to { transform: none } }
        .top { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
        .top img { width: 22px; height: 22px; }
        .brand { font-weight: 700; font-size: 14px; color: #3ddc97; flex: 1; }
        .x { background: none; border: 0; color: #8a97a8; font-size: 18px; cursor: pointer; line-height: 1; padding: 2px 4px; }
        .x:hover { color: #fff; }
        p { margin: 0 0 10px; font-size: 13px; line-height: 1.45; color: #c5cfdb; }
        label { display: block; font-size: 11px; color: #8a97a8; margin: 8px 0 3px; text-transform: uppercase; letter-spacing: .04em; }
        input { width: 100%; background: #0d1015; color: #e8edf3; border: 1px solid #2a3340; border-radius: 8px;
                padding: 7px 9px; font-size: 13px; color-scheme: dark; }
        input:focus { outline: none; border-color: #3ddc97; }
        .row { display: flex; gap: 8px; }
        .row > div { flex: 1; }
        .hint { font-size: 11px; color: #f5a524; margin-top: 4px; }
        .step2 { margin-top: 10px; padding: 8px 10px 10px; border: 1px solid #5a4516; background: #1d1809; border-radius: 10px; }
        label.chk { display: flex; align-items: center; gap: 7px; text-transform: none; letter-spacing: 0; font-size: 12px;
                    color: #f5d08a; margin: 0 0 2px; cursor: pointer; }
        label.chk input { width: 15px; height: 15px; accent-color: #f5a524; margin: 0; }
        .buttons { display: flex; gap: 8px; margin-top: 14px; }
        button.main { flex: 1; background: #3ddc97; color: #08130d; border: 0; border-radius: 9px; padding: 9px;
                      font-weight: 700; font-size: 13px; cursor: pointer; }
        button.main:hover { background: #5be6aa; }
        button.soft { background: #232b36; color: #c5cfdb; border: 0; border-radius: 9px; padding: 9px 10px;
                      font-size: 12px; cursor: pointer; }
        button.soft:hover { background: #2d3744; }
        .never { display: block; margin: 10px auto 0; background: none; border: 0; color: #6f7c8d; font-size: 11px;
                 cursor: pointer; text-decoration: underline; }
        .done { text-align: center; padding: 6px 0 2px; font-size: 13px; color: #c5cfdb; line-height: 1.5; }
        .done b { color: #3ddc97; font-size: 15px; display: block; margin-bottom: 4px; }
      </style>
      <div class="card" role="dialog" aria-label="TrialGuard">
        <div class="top">
          <img alt="">
          <div class="brand">TrialGuard</div>
          <button class="x" title="Close" aria-label="Close">×</button>
        </div>
        <div class="body">
          <p>Starting a free trial or intro deal here? Track it and I'll warn you <b>before you're charged</b>, with a link to cancel.</p>
          <label>Service</label>
          <input class="service" maxlength="60">
          <div class="row">
            <div><label>Next bill date</label><input class="end" type="date"></div>
            <div><label>Then costs</label><input class="price" placeholder="e.g. $9.99/month" maxlength="30"></div>
          </div>
          <div class="hint" hidden>Couldn't find the trial length on this page, so I guessed. Check the date.</div>
          <div class="step2" hidden>
            <label class="chk"><input type="checkbox" class="step2-on" checked> Also warn me before the full price</label>
            <div class="row">
              <div><label>Full price from</label><input class="step2-end" type="date"></div>
              <div><label>Full price</label><input class="step2-price" maxlength="30"></div>
            </div>
          </div>
          <div class="buttons">
            <button class="main">Track this trial</button>
            <button class="soft later">Not now</button>
          </div>
          <button class="never">Never ask on this site</button>
        </div>
      </div>`;

    const $ = sel => shadow.querySelector(sel);
    $("img").src = chrome.runtime.getURL("icons/icon48.png");
    $(".service").value = info.service;
    $(".end").value = endDay;
    $(".price").value = info.price || "";
    if (!info.daysFound) $(".hint").hidden = false;
    if (info.fullPrice) {
      $(".step2").hidden = false;
      $(".step2-end").value = info.fullPrice.day;
      $(".step2-price").value = info.fullPrice.price || "";
    }
    if (info.onlyFullPrice) {
      // You're already tracking this trial; this page shows the later full price too.
      $("p").textContent = "You're tracking " + info.service + ". This page shows a higher price later on. Add a reminder for it too?";
      $(".service").hidden = true;
      shadow.querySelectorAll(".body > label")[0].hidden = true;
      shadow.querySelector(".body > .row").hidden = true;
      $(".hint").hidden = true;
      $("label.chk").hidden = true;
      $(".main").textContent = "Add reminder";
    }

    const close = () => { holder.remove(); };
    $(".x").addEventListener("click", () => { rememberDismissed(); close(); });
    $(".later").addEventListener("click", () => { rememberDismissed(); close(); });
    $(".never").addEventListener("click", async () => {
      const stored = await chrome.storage.local.get("ignoredSites");
      const list = Array.isArray(stored.ignoredSites) ? stored.ignoredSites : [];
      const site = TG.baseDomain(host);
      if (!list.includes(site)) list.push(site);
      await chrome.storage.local.set({ ignoredSites: list });
      close();
    });
    $(".main").addEventListener("click", async () => {
      const endDate = $(".end").value;
      if (!TG.parseDay(endDate)) { $(".end").focus(); return; }
      const service = $(".service").value.trim() || info.service;
      if (info.onlyFullPrice) {
        const day = $(".step2-end").value;
        if (!TG.parseDay(day)) { $(".step2-end").focus(); return; }
        await chrome.runtime.sendMessage({ type: "addTrial", trial: { service: service + " (full price)", domain: host, endDate: day,
          price: TG.normalizePrice($(".step2-price").value), addedFrom: "page", kind: "full" } }).catch(() => null);
        const done = document.createElement("div");
        done.className = "done";
        const head = document.createElement("b");
        head.textContent = "✓ Reminder added";
        done.append(head, "I'll warn you before the full price starts on", document.createElement("br"), TG.prettyDay(day) + ".");
        $(".body").replaceChildren(done);
        rememberDismissed();
        setTimeout(close, 4500);
        return;
      }
      const res = await chrome.runtime.sendMessage({
        type: "addTrial",
        trial: { service, domain: host, endDate, price: TG.normalizePrice($(".price").value), addedFrom: "page" }
      }).catch(() => null);
      if (!res || !res.ok) { $(".main").textContent = "Couldn't save - try the toolbar button"; return; }

      // Two-step deal: a second reminder before the full price starts.
      const dates = [TG.prettyDay(endDate)];
      const step2End = $(".step2-end").value;
      if (info.fullPrice && $(".step2-on").checked && TG.parseDay(step2End)) {
        await chrome.runtime.sendMessage({
          type: "addTrial",
          trial: { service: service + " (full price)", domain: host, endDate: step2End,
                   price: TG.normalizePrice($(".step2-price").value), addedFrom: "page", kind: "full" }
        }).catch(() => null);
        dates.push(TG.prettyDay(step2End));
      }

      const done = document.createElement("div");
      done.className = "done";
      const head = document.createElement("b");
      head.textContent = "✓ Tracking " + service;
      if (dates.length > 1) {
        done.append(head, "I'll warn you before each charge:", document.createElement("br"), dates[0] + " and " + dates[1] + ".");
      } else {
        done.append(head, "I'll warn you before it charges on", document.createElement("br"), dates[0] + ".");
      }
      $(".body").replaceChildren(done);
      rememberDismissed();
      setTimeout(close, 4500);
    });

    (document.body || document.documentElement).appendChild(holder);
  }


  // Check now, then again as single-page sites change (for up to 2 minutes).
  check();
  let timer = null;
  const observer = new MutationObserver(() => {
    if (shown || checks > 40) { observer.disconnect(); return; }
    clearTimeout(timer);
    timer = setTimeout(check, 1500);
  });
  if (document.body) observer.observe(document.body, { childList: true, subtree: true });
  setTimeout(() => observer.disconnect(), 120000);
})();
