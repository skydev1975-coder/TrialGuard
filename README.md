# TrialGuard

**⬇ Download:** [Chrome, Edge, Brave, Opera](https://chromewebstore.google.com/detail/hdphegnhffonfnaloapjohhdiemmninn) · [Firefox](https://addons.mozilla.org/addon/trialguard/) · [Zip file (latest release)](https://github.com/skydev1975-coder/TrialGuard/releases/latest)

**Never get charged for a forgotten free trial.**

TrialGuard is a free browser extension. When you start a free trial, it offers to track it. Before the trial turns into a paid subscription, it warns you and gives you a one-click link to the cancel page.

- No account, no sign-up, no bank login
- Your trials never leave your browser: no tracking, no analytics
- Plain, readable code you can check yourself

TrialGuard is live. Install it with one click, and it updates by itself:

- **Chrome, Edge, Brave, Opera, Vivaldi:** [Chrome Web Store](https://chromewebstore.google.com/detail/hdphegnhffonfnaloapjohhdiemmninn)
- **Firefox:** [Firefox Add-ons](https://addons.mozilla.org/addon/trialguard/)

The steps below are only for installing from this page instead, for example to try the newest version before the stores have it.

## Demo

![TrialGuard demo: spotting a trial, tracking both charges, the trial list and the warning](screenshots/TrialGuard_demo.gif)

[Watch the demo in HD (MP4)](screenshots/TrialGuard_demo.mp4)

## Screenshots

TrialGuard on a real two-step checkout (Shopify, in Firefox): it catches the first charge and the later full price:

![TrialGuard on a Shopify checkout](screenshots/shopify-detected.png)

Your trials, with a countdown and a one-click cancel link:

![TrialGuard popup](screenshots/popup.png)

## What it does

| | |
|---|---|
| **Spots trial signups** | On a checkout or signup page that mentions a free trial, a small box asks *"Track this trial?"*. It fills in the service name, the end date and the price for you. |
| **Catches two-step deals** | Deals like "3 days free, then $1/month for 3 months, then $39/month" get two reminders: one before the first charge and one before the full price starts. |
| **Warns you in time** | Warnings 3 days before, 1 day before and on the day you'd be charged. You can change these in Settings. |
| **One-click cancel** | Every warning links straight to that service's cancel or subscription page (Netflix, Spotify, Disney+, Hulu, Amazon Prime, YouTube, Apple, Microsoft/Xbox, Adobe and more). For any other service, it opens a "how to cancel" search. |
| **Countdown list** | Click the shield in your toolbar to see every trial, sorted by which one charges next. The badge on the icon shows how many end this week, and turns red when one ends tomorrow or today. |
| **Add trials yourself** | Started a trial on your phone or in an app? Click **+ Add a trial**. |

## ⭐ TrialGuard Pro

Everything above stays free. Pro is **$2.99 once**: no subscription, yours forever.

| | |
|---|---|
| **Subscriptions** | Track regular bills (Netflix, Spotify, gym) that repeat every month or year. TrialGuard warns you before every renewal and moves to the next date by itself. |
| **Money summary** | See what you'll be charged each month, and what you saved by cancelling. |
| **2 weeks' warning** | An extra warning 14 days before. |
| **Backup** | Copy your whole list as text and paste it back later, or on another computer. |

Click the shield, then **⭐ Pro: track subscriptions too**. Already paid on another browser? Click **Already paid? Restore it** and use the same email.

## Supported browsers

| Browser | Works? | How to install |
|---|---|---|
| Google Chrome | ✅ | Steps A |
| Microsoft Edge | ✅ | Steps A |
| Opera / Opera GX | ✅ | Steps A |
| Brave | ✅ | Steps A |
| Vivaldi | ✅ | Steps A |
| Firefox (Windows, Mac, Linux) | ✅ | Steps B |
| Safari (Mac) | ✅ code ready | Steps C (needs a Mac) |

### Steps A: Chrome, Edge, Opera, Opera GX, Brave, Vivaldi
1. Download **TrialGuard1.0.7.zip** (under **Assets**) from the [latest release](https://github.com/skydev1975-coder/TrialGuard/releases/latest) and unzip it. Don't use the green **Code** button or the "Source code" files: they put everything one folder deeper.
2. Open your browser's extensions page by typing this into the address bar:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Opera / Opera GX: `opera://extensions`
   - Brave: `brave://extensions`
   - Vivaldi: `vivaldi://extensions`
3. Turn on **Developer mode** (a switch at the top right; in Edge it's on the left side).
4. Click **Load unpacked** and pick the unzipped **TrialGuard** folder (the one with `manifest.json` in it).
5. Pin the green shield to your toolbar: click the puzzle-piece icon, then the pin next to TrialGuard. In Opera and Opera GX, click the cube icon instead.

### Steps B: Firefox
1. Download **TrialGuard1.0.7.zip** from the [latest release](https://github.com/skydev1975-coder/TrialGuard/releases/latest) (no need to unzip).
2. Type `about:debugging#/runtime/this-firefox` into the address bar.
3. Click **Load Temporary Add-on...** and pick the zip.
4. Click the TrialGuard icon. If you see a yellow **Allow** box, click it so TrialGuard can spot trials on websites.

Firefox removes temporary add-ons when it closes. For a permanent install, use the [Firefox Add-ons](https://addons.mozilla.org/addon/trialguard/) version instead.

### Steps C: Safari (Mac only)
Safari extensions have to be packaged on a Mac with Xcode:
```
xcrun safari-web-extension-converter /path/to/TrialGuard
```
Then build and run the generated project in Xcode, and turn on TrialGuard in **Safari > Settings > Extensions**. Safari doesn't support desktop notifications for extensions, so there TrialGuard opens a warning tab instead.

## Files

| File | What it is |
|---|---|
| `manifest.json` | Tells the browser what TrialGuard is and what it may do |
| `common.js` | Shared helpers: dates, reading trial length and price from a page, and the **cancel-link list** (add your own services here) |
| `content.js` | Runs on web pages and shows the "Track this trial?" box |
| `background.js` | Checks your trials every hour and sends the warnings |
| `popup.html` / `popup.css` / `popup.js` | The window you see when you click the toolbar icon |
| `warning.html` / `warning.js` | Full-page warning for browsers without notifications (Safari) |
| `icons/` | The shield icon |

## Privacy
Full policy: [PRIVACY.md](PRIVACY.md).

TrialGuard reads page text only on your own computer, to notice free-trial offers. Your trial list is saved in your browser's local storage. Your trials are never sent to any server, and there are no analytics. The only request is the optional Pro check to extensionpay.com.

## Support TrialGuard
TrialGuard is free, with no ads and no tracking. If it saved you money, you can help keep it going:

- ☕ [Buy me a coffee](https://buymeacoffee.com/skydev1975n)
- 💳 [Donate by card](https://square.link/u/V0XEInQx) (secure payment through Square)
- ₿ Bitcoin: `3KTYCLkBbWiJEiszsNtQheNNH8Gmxtk2LE`

You'll find the same links in the extension: click the shield, then **☕ Support TrialGuard**.

Ideas or problems? [Open an issue](https://github.com/skydev1975-coder/TrialGuard/issues).

## License
MIT · Made by skyDev · [Anti Ripple](https://antiripple.github.io)

**[Get more apps on App Hub](https://antiripple.github.io/hub/)**
