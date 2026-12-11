# TrialGuard - Store listing (copy and paste)

Upload this zip to every store: `Builds\TrialGuard1.0.7\...\TrialGuard1.0.7.zip`
Privacy policy link: `https://antiripple.github.io/trialguard/privacy.html`
Homepage link: `https://github.com/skydev1975-coder/TrialGuard`
Support link: `https://github.com/skydev1975-coder/TrialGuard/issues`
Donation link (stores that ask): `https://buymeacoffee.com/skydev1975n`

---

## Name
TrialGuard

## Short summary (Chrome "Summary", Firefox "Summary", Opera "Summary", max 132 characters)
Never get charged for a forgotten free trial. Spots trial signups and warns you before the charge, with a link to cancel.

## Category
- Chrome: **Productivity > Tools**
- Firefox: **Shopping** (or **Privacy & Security**)
- Edge: **Productivity**
- Opera: **Productivity**

## Full description
(No brand names in store descriptions: Chrome rejects lists of them as keyword spam.)


Forgot to cancel a free trial again? TrialGuard remembers for you.

When you start a free trial or an intro deal, TrialGuard spots it on the signup page and asks if you want to track it. It fills in the service, the date you'll be charged and the price. Before that day comes, it warns you, with a button that opens the service's cancel page.

WHAT IT DOES
• Spots free-trial and intro-deal signup pages ("7-day free trial", "2 months for $6.99")
• Catches two-step deals too: free, then cheap, then full price. You get a reminder before each charge
• Warns you 3 days before, 1 day before and on the day you'd be charged (you choose)
• One-click link to the cancel page for many popular streaming, music and software services
• Countdown list of all your trials, sorted by which charges next
• Badge on the icon shows how many trials end this week
• Add trials yourself for signups made on your phone or in an app
• Works with $, € and £ prices

YOUR DATA STAYS WITH YOU
• No account and no sign-up
• No bank login
• Nothing is sent anywhere: your trial list is saved only in your browser
• No ads and no tracking
• Free and open source: read the code on GitHub

SUPPORT
TrialGuard is free. If it saved you money, you can buy me a coffee or donate from the "Support TrialGuard" link in the extension.

HOW TO USE IT
1. Start a free trial like you normally do. TrialGuard shows a small box: click "Track this trial".
2. Or click the green shield and choose "+ Add a trial".
3. Before you're charged, you get a warning. Click it to open the cancel page.

---

## Chrome Web Store: Privacy practices tab

**Single purpose**
TrialGuard helps people avoid unwanted charges from free trials. It notices trial signups, saves the date the trial turns paid, and warns the user before that date with a link to cancel.

**Permission justifications**
- `storage`: Saves the user's trial list and settings in the browser. Nothing is sent anywhere.
- `alarms`: Checks once an hour whether a tracked trial is about to charge, so the warning arrives on time.
- `notifications`: Shows the warning before a trial turns into a paid subscription.
- Host permissions (`http://*/*`, `https://*/*`): The page checker reads the text of the page the user is on, on their own computer, to notice free-trial offers and fill in the service name, end date and price. Trial signups can happen on any website, so it cannot be limited to a list. Page text is never stored or sent anywhere.

**Remote code**
No, I am not using remote code.

**Data usage**
Tick: **Website content** (page text is read on the user's device to spot trial offers; only the details the user chooses to track are saved, locally).
Leave everything else unticked.
Tick all three certifications:
- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

**Privacy policy URL**
https://antiripple.github.io/trialguard/privacy.html

---

## Firefox Add-ons (addons.mozilla.org)
- Upload the zip from the `Firefox` folder.
- "Do you need to submit source code?" **No** (the code is not minified or bundled).
- Data collection: already declared in the extension as "none". Nothing is sent anywhere.
- Notes for reviewers:
  > TrialGuard reads page text on the user's device to spot free-trial offers. Trials are saved in storage.local. It makes no network requests. Plain JavaScript, no build step.

## Edge Add-ons (Partner Center)
- Upload the zip from the `Chrome_Edge_Opera_Brave` folder.
- Use the same summary, description and privacy policy link.
- Edge asks for at least one 1280x800 or 640x400 screenshot: use the ones in `Store\images`.

## Opera Add-ons (addons.opera.com)
- Upload the same zip.
- Use the same summary, description and screenshots.
- Opera's reviewers sometimes ask for the source code; the GitHub link covers that.

---

## Images (in `Store\images`)
| File | Size | Use |
|---|---|---|
| `screenshot1-two-step.png` | 1280x800 | All stores: first screenshot |
| `screenshot2-trial-list.png` | 1280x800 | All stores |
| `screenshot3-tracking.png` | 1280x800 | All stores |
| `promo-small-440x280.png` | 440x280 | Chrome "Small promo tile" |
| `icons/icon128.png` (in the extension) | 128x128 | Store icon |
