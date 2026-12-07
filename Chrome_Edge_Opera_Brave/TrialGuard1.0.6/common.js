// TrialGuard - shared helpers (used by the background, the page checker and the popup)
// Plain readable JavaScript: no tracking, no network calls, everything stays in your browser.

(function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // Cancel / subscription pages for popular services.
  // "match" is the website address (any subdomain counts). "words" helps match
  // a name you type yourself in the popup. Add your own lines any time.
  // ---------------------------------------------------------------------------
  const CANCEL_LINKS = [
    { name: "Netflix",          match: ["netflix.com"],                 words: ["netflix"],               url: "https://www.netflix.com/cancelplan" },
    { name: "Spotify",          match: ["spotify.com"],                 words: ["spotify"],               url: "https://www.spotify.com/account/subscription/" },
    { name: "Hulu",             match: ["hulu.com"],                    words: ["hulu"],                  url: "https://secure.hulu.com/account/cancel" },
    { name: "Disney+",          match: ["disneyplus.com"],              words: ["disney"],                url: "https://www.disneyplus.com/account/subscription" },
    { name: "Max",              match: ["max.com", "hbomax.com"],       words: ["hbo", "max"],            url: "https://www.max.com/account" },
    { name: "Paramount+",       match: ["paramountplus.com"],           words: ["paramount"],             url: "https://www.paramountplus.com/account/" },
    { name: "Peacock",          match: ["peacocktv.com"],               words: ["peacock"],               url: "https://www.peacocktv.com/account/plans" },
    { name: "Crunchyroll",      match: ["crunchyroll.com"],             words: ["crunchyroll"],           url: "https://www.crunchyroll.com/account/membership" },
    { name: "YouTube Premium",  match: ["youtube.com"],                 words: ["youtube"],               url: "https://www.youtube.com/paid_memberships" },
    { name: "Amazon Prime",     match: ["amazon.com", "primevideo.com"], words: ["amazon", "prime"],      url: "https://www.amazon.com/mc" },
    { name: "Audible",          match: ["audible.com"],                 words: ["audible"],               url: "https://www.audible.com/account/overview" },
    { name: "Apple (App Store, Apple TV+, Music)", match: ["apple.com", "tv.apple.com", "music.apple.com"], words: ["apple", "icloud"], url: "https://apps.apple.com/account/subscriptions" },
    { name: "Google Play",      match: ["play.google.com"],             words: ["google play"],           url: "https://play.google.com/store/account/subscriptions" },
    { name: "Microsoft / Xbox Game Pass", match: ["microsoft.com", "xbox.com"], words: ["microsoft", "xbox", "game pass", "office", "365"], url: "https://account.microsoft.com/services" },
    { name: "Adobe",            match: ["adobe.com"],                   words: ["adobe", "photoshop", "acrobat"], url: "https://account.adobe.com/plans" },
    { name: "Dropbox",          match: ["dropbox.com"],                 words: ["dropbox"],               url: "https://www.dropbox.com/account/plan" },
    { name: "Canva",            match: ["canva.com"],                   words: ["canva"],                 url: "https://www.canva.com/settings/billing-and-teams" },
    { name: "New York Times",   match: ["nytimes.com"],                 words: ["new york times", "nytimes", "nyt"], url: "https://myaccount.nytimes.com/seg/subscription" },
    { name: "Duolingo",         match: ["duolingo.com"],                words: ["duolingo"],              url: "https://www.duolingo.com/settings/subscription" },
    { name: "LinkedIn Premium", match: ["linkedin.com"],                words: ["linkedin"],              url: "https://www.linkedin.com/premium/manage/" },
    { name: "Grammarly",        match: ["grammarly.com"],               words: ["grammarly"],             url: "https://account.grammarly.com/subscription" },
    { name: "Sling TV",         match: ["sling.com"],                   words: ["sling"],                 url: "https://www.sling.com/account" },
    { name: "Discord Nitro",    match: ["discord.com"],                 words: ["discord", "nitro"],      url: "https://discord.com/channels/@me" }
  ];

  // Find the best cancel link for a website address and/or a service name.
  function findCancelLink(domain, serviceName) {
    const host = (domain || "").toLowerCase().replace(/^www\./, "");
    if (host) {
      for (const entry of CANCEL_LINKS) {
        if (entry.match.some(m => host === m || host.endsWith("." + m))) return entry.url;
      }
    }
    const name = (serviceName || "").toLowerCase().trim();
    if (name) {
      for (const entry of CANCEL_LINKS) {
        if (entry.words.some(w => name === w || name.includes(w))) return entry.url;
      }
    }
    return "";
  }

  // When we don't know the cancel page, a search is the next best thing.
  function searchCancelLink(serviceName) {
    const q = "how to cancel " + (serviceName || "subscription") + " free trial";
    return "https://www.google.com/search?q=" + encodeURIComponent(q);
  }

  // ---------------------------------------------------------------------------
  // Dates. Trials are stored as plain "YYYY-MM-DD" days (your local time).
  // ---------------------------------------------------------------------------
  function pad(n) { return String(n).padStart(2, "0"); }

  function toDayString(date) {
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }

  function parseDay(dayString) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayString || "");
    if (!m) return null;
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }

  function today() {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function addDays(date, days) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    d.setDate(d.getDate() + days);
    return d;
  }

  // Same day N calendar months later (Jan 31 + 1 month = last day of February).
  function addMonths(date, months) {
    const end = new Date(date.getFullYear(), date.getMonth() + months, date.getDate());
    if (end.getDate() !== date.getDate()) return new Date(end.getFullYear(), end.getMonth(), 0);
    return end;
  }

  // Whole days from today until the given day (0 = today, negative = past).
  function daysUntil(dayString) {
    const d = parseDay(dayString);
    if (!d) return null;
    return Math.round((d - today()) / 86400000);
  }

  function prettyDay(dayString) {
    const d = parseDay(dayString);
    if (!d) return dayString || "";
    return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  }

  function countdownText(days) {
    if (days === null) return "";
    if (days < 0) return "Trial ended";
    if (days === 0) return "Charges today";
    if (days === 1) return "1 day left";
    return days + " days left";
  }

  // ---------------------------------------------------------------------------
  // Reading a page: trial length and price.
  // ---------------------------------------------------------------------------
  const WORD_NUMBERS = {
    a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
    eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fourteen: 14, thirty: 30, first: 1
  };

  function toNumber(word) {
    if (/^\d+$/.test(word)) return Number(word);
    return WORD_NUMBERS[String(word).toLowerCase()] || null;
  }

  function unitToDays(n, unit) {
    unit = unit.toLowerCase();
    if (unit.startsWith("day")) return n;
    if (unit.startsWith("week")) return n * 7;
    if (unit.startsWith("month")) return n * 30;
    if (unit.startsWith("year")) return n * 365;
    return null;
  }

  const NUM = "(\\d{1,3}|a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fourteen|thirty|first)";
  const UNIT = "(days?|weeks?|months?|years?)";
  const MONEY_ANY = "(?:US)?[$€£]\\s?\\d{1,4}(?:[.,]\\d{2})?";

  // Finds the trial length on a page: { n, unit, days }, or null.
  function findTrialLength(text) {
    const patterns = [
      new RegExp(NUM + "[\\s-]*" + UNIT + "[\\s-]+(?:of\\s+)?(?:free[\\s-]+)?trial", "i"),   // 7-day free trial, 30 days trial
      new RegExp("(?:free\\s+trial|trial)\\s+(?:for|of|lasts?)\\s+" + NUM + "\\s+" + UNIT, "i"), // free trial for 14 days
      new RegExp("free\\s+for\\s+(?:the\\s+)?" + NUM + "\\s+" + UNIT, "i"),                 // free for 30 days
      new RegExp(NUM + "[\\s-]*" + UNIT + "\\s+(?:for\\s+)?free", "i"),                     // 1 month free / first month free
      new RegExp("try\\s+(?:it\\s+)?(?:free\\s+)?for\\s+" + NUM + "\\s+" + UNIT, "i"),       // try free for 7 days
      // Paid intro deals: "$6.99 for 2 months", "2 months for $6.99"
      new RegExp(MONEY_ANY + "\\s*(?:\\/\\s*mo(?:nth)?\\s*)?for\\s+(?:the\\s+first\\s+|your\\s+first\\s+)?" + NUM + "\\s+" + UNIT, "i"),
      new RegExp(NUM + "\\s+" + UNIT + "\\s+(?:of\\s+[\\w+ ]{1,25}?\\s+)?(?:for|at)\\s+(?:only\\s+|just\\s+)?" + MONEY_ANY, "i")
    ];
    for (const re of patterns) {
      const m = re.exec(text);
      if (m) {
        const n = toNumber(m[1]);
        const days = n ? unitToDays(n, m[2]) : null;
        if (days && days > 0 && days <= 400) return { n, unit: m[2].toLowerCase(), days };
      }
    }
    return null;
  }

  // Trial length in days (months count as 30), or null if the page doesn't say.
  function findTrialDays(text) {
    const t = findTrialLength(text);
    return t ? t.days : null;
  }

  // The day the trial ends, counting real calendar months ("2 months" from Dec 7 = Feb 7).
  function trialEndDay(text, fallbackDays) {
    const t = findTrialLength(text);
    const start = today();
    if (!t) return { day: toDayString(addDays(start, fallbackDays || 7)), found: false };
    let end;
    if (t.unit.startsWith("month") || t.unit.startsWith("year")) {
      const months = t.unit.startsWith("year") ? t.n * 12 : t.n;
      end = addMonths(start, months);
    } else {
      end = addDays(start, t.days);
    }
    return { day: toDayString(end), found: true };
  }

  // ---------------------------------------------------------------------------
  // Exact dates written on the page ("Renews Mar 10, 2027", "trial ends on 12/10/2026").
  // ---------------------------------------------------------------------------
  const MONTH_NAMES = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const MON = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?";
  const DATE_TEXT = "(" + MON + "\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?|\\d{1,2}\\s+" + MON + "(?:,?\\s+\\d{4})?|\\d{1,2}\\/\\d{1,2}\\/\\d{2,4}|\\d{4}-\\d{2}-\\d{2})";

  // "Mar 10, 2027" / "10 March" / "12/10/2026" -> "2027-03-10". No year: the next time that day comes.
  function parseDateText(str) {
    str = String(str || "").trim().toLowerCase().replace(/(\d)(st|nd|rd|th)\b/, "$1");
    let y = null, m = null, d = null, mm;
    if ((mm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str))) { y = +mm[1]; m = +mm[2] - 1; d = +mm[3]; }
    else if ((mm = /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/.exec(str))) { m = +mm[1] - 1; d = +mm[2]; y = +mm[3]; if (y < 100) y += 2000; }
    else if ((mm = /^([a-z]+)\.?\s+(\d{1,2}),?(?:\s+(\d{4}))?$/.exec(str))) { m = MONTH_NAMES.indexOf(mm[1].slice(0, 3)); d = +mm[2]; y = mm[3] ? +mm[3] : null; }
    else if ((mm = /^(\d{1,2})\s+([a-z]+)\.?,?(?:\s+(\d{4}))?$/.exec(str))) { d = +mm[1]; m = MONTH_NAMES.indexOf(mm[2].slice(0, 3)); y = mm[3] ? +mm[3] : null; }
    if (m === null || m < 0 || m > 11 || !d || d > 31) return null;
    const now = today();
    if (y === null) {
      y = now.getFullYear();
      if (new Date(y, m, d) < now) y++;
    }
    const date = new Date(y, m, d);
    if (date.getMonth() !== m) return null; // e.g. Feb 31
    return toDayString(date);
  }

  // The first-charge date if the page states it outright.
  function findTrialEndDate(text) {
    const res = [
      new RegExp("trial\\s+(?:ends|expires|is\\s+over)\\s+(?:on\\s+)?" + DATE_TEXT, "i"),
      new RegExp("(?:first|next)\\s+(?:payment|charge|bill|billing\\s+date)\\s+(?:is\\s+|will\\s+be\\s+)?(?:on\\s+)?" + DATE_TEXT, "i"),
      new RegExp("(?:you'll|you\\s+will)\\s+be\\s+(?:charged|billed)\\s+(?:[^\\n]{0,30}?\\s)?on\\s+" + DATE_TEXT, "i"),
      new RegExp("(?:charged|billed)\\s+(?:on|starting)\\s+" + DATE_TEXT, "i")
    ];
    for (const re of res) {
      const m = re.exec(text);
      if (m) { const day = parseDateText(m[1]); if (day && daysUntil(day) >= 0) return day; }
    }
    return null;
  }

  // A later full-price date, e.g. "Renews Mar 10, 2027 on Basic plan, $39/mo".
  function findRenewal(text) {
    const money = "((?:US)?[$€£]\\s?\\d{1,5}(?:[.,]\\d{2})?)";
    const per = "(?:\\s*(?:\\/|per|a)\\s*(month|mo|year|yr|week|wk))?";
    const res = [
      new RegExp("(?:renews|auto-?renews|full\\s+price\\s+(?:starts|from|begins))\\s+(?:on\\s+|from\\s+)?" + DATE_TEXT + "[^$€£\\n]{0,50}?" + money + per, "i"),
      new RegExp("(?:then|after\\s+that)[,:]?\\s+" + money + per + "\\s+(?:starting|from|beginning|on)\\s+" + DATE_TEXT, "i")
    ];
    for (let i = 0; i < res.length; i++) {
      const m = res[i].exec(text);
      if (!m) continue;
      const dateStr = i === 0 ? m[1] : m[3];
      const amount = i === 0 ? m[2] : m[1];
      const unit = ((i === 0 ? m[3] : m[2]) || "").toLowerCase();
      const day = parseDateText(dateStr);
      if (!day || daysUntil(day) < 0) continue;
      let price = amount.replace(/\s+/g, "");
      if (/^(month|mo)$/.test(unit)) price += "/month";
      else if (/^(year|yr)$/.test(unit)) price += "/year";
      else if (/^(week|wk)$/.test(unit)) price += "/week";
      return { day, price };
    }
    return null;
  }

  // Returns a price like "$9.99/month", or "" if none found.
  function findPrice(text) {
    const money = "((?:US)?[$€£]\\s?\\d{1,4}(?:[.,]\\d{2})?|\\d{1,4}(?:[.,]\\d{2})?\\s?(?:USD|EUR|GBP|€))";
    const per = "(?:\\s*(?:\\/|per|a|each)\\s*(month|mo|year|yr|week|wk|annually|monthly))?";
    const afterTrial = new RegExp("(?:then|after(?:\\s+(?:that|the\\s+trial|your\\s+(?:free\\s+)?trial|trial))?|renews\\s+at|billed\\s+at)[,:]?\\s*(?:only\\s+|just\\s+)?" + money + per, "i");
    let m = afterTrial.exec(text);
    if (!m) m = new RegExp(money + "\\s*(?:\\/|per|a)\\s*(month|mo|year|yr|week|wk)", "i").exec(text);
    if (!m) return "";
    let price = m[1].replace(/\s+/g, "");
    const unit = (m[2] || "").toLowerCase();
    if (/^(month|mo|monthly)$/.test(unit)) price += "/month";
    else if (/^(year|yr|annually)$/.test(unit)) price += "/year";
    else if (/^(week|wk)$/.test(unit)) price += "/week";
    return price;
  }

  // Does the page talk about a free trial at all?
  const TRIAL_WORDS = /\b(free[\s-]+trial|trial\s+period|trial\s+ends|start\s+(?:your\s+|my\s+)?(?:free\s+)?trial|try\s+(?:it\s+)?free|\d+[\s-]*(?:day|week|month)s?[\s-]+(?:free[\s-]+)?trial|(?:first|one|1)\s+month\s+free|free\s+for\s+(?:the\s+first\s+)?\d+\s+(?:day|week|month)s?)\b/i;

  // Paid intro deals that turn into full price ("$6.99 for 2 months", "intro offer").
  const INTRO_WORDS = /(?:[$€£]\s?\d{1,4}(?:[.,]\d{2})?\s+for\s+(?:the\s+first\s+|your\s+first\s+)?(?:\d{1,2}|one|two|three|four|six|twelve)\s+(?:month|week)s?\b|\b(?:\d{1,2}|one|two|three|four|six)\s+months?\s+(?:of\s+[\w+ ]{1,25}?\s+)?for\s+(?:only\s+|just\s+)?[$€£]|\bintro(?:ductory)?\s+(?:offer|price|pricing|deal|rate)\b)/i;

  function looksLikeTrial(text) {
    return TRIAL_WORDS.test(text) || INTRO_WORDS.test(text);
  }

  // "12.99" -> "$12.99" so prices always read clearly.
  function normalizePrice(price) {
    const p = String(price || "").trim();
    if (/^\d{1,5}(?:[.,]\d{1,2})?(?:\s*\/\s*\w+)?$/.test(p)) return "$" + p.replace(/\s+/g, "");
    return p;
  }

  // Is this a signup / checkout step (not just an ad that mentions a trial)?
  const SIGNUP_URL = /(checkout|sign-?up|subscribe|subscription|billing|payment|\/trial|free-trial|\/join|register|\/plans?\b|\/pricing|\/buy|\/start|\/order)/i;
  const SIGNUP_BUTTON = /^\s*(start\s+(?:my\s+|your\s+)?(?:free\s+)?trial|try\s+(?:it\s+)?(?:for\s+)?free|start\s+free|subscribe(?:\s+now)?|start\s+membership|start\s+subscription|join\s+now|continue\s+to\s+payment|claim\s+(?:your\s+)?(?:free\s+)?trial|get\s+started\s+free|activate\s+(?:free\s+)?trial)\b/i;

  function prettyServiceName(host, siteName) {
    if (siteName && siteName.length <= 40) return siteName.trim();
    const parts = (host || "").replace(/^www\./, "").split(".");
    let core = parts.length >= 2 ? parts[parts.length - 2] : parts[0] || "";
    if (["co", "com", "org", "net"].includes(core) && parts.length >= 3) core = parts[parts.length - 3];
    return core ? core.charAt(0).toUpperCase() + core.slice(1) : "This site";
  }

  // "accounts.shopify.com" and "admin.shopify.com" -> "shopify.com" (one site). Keeps "bbc.co.uk".
  function baseDomain(host) {
    const parts = String(host || "").toLowerCase().replace(/^www\./, "").split(".").filter(Boolean);
    if (parts.length <= 2) return parts.join(".");
    const second = parts[parts.length - 2];
    const keep = (["co", "com", "org", "net", "ac", "gov", "edu"].includes(second) && parts[parts.length - 1].length === 2) ? 3 : 2;
    return parts.slice(-keep).join(".");
  }

  // The second reminder of a two-step deal (saved as "Service (full price)").
  function isFullPrice(t) {
    return !!t && (t.kind === "full" || / \(full price\)$/.test(t.service || ""));
  }

  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  globalThis.TG = {
    CANCEL_LINKS, findCancelLink, searchCancelLink,
    toDayString, parseDay, today, addDays, addMonths, daysUntil, prettyDay, countdownText,
    findTrialDays, findTrialLength, trialEndDay, findPrice, parseDateText, findTrialEndDate, findRenewal, TRIAL_WORDS, INTRO_WORDS, looksLikeTrial, normalizePrice, SIGNUP_URL, SIGNUP_BUTTON,
    prettyServiceName, newId, baseDomain, isFullPrice,
    DEFAULT_SETTINGS: { warnDays: [3, 1, 0], defaultTrialDays: 7 }
  };
})();
