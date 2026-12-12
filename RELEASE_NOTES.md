# TrialGuard - Release Notes

## v1.1.0 (2026-12-11)

**New: ⭐ TrialGuard Pro ($2.99 once, no subscription)**
- Track regular subscriptions (every month or every year), with a warning before every renewal. The next date is set by itself
- Money summary at the top: what you'll be charged each month, and what you saved by cancelling
- Extra warning 2 weeks before
- Back up your list (copy as text) and restore it

Everything that was free stays free.

## v1.0.7 (2026-12-08)

**New**
- "☕ Support TrialGuard" in the popup: Buy Me a Coffee, donate by card (Square), and a Bitcoin address with a Copy button
- "Suggest an idea" link to GitHub Issues
- Support section in the README

**Fixed**
- GitHub links in the privacy policy and store listing now point to skydev1975-coder/TrialGuard
- Removed the duplicate build folders from the repository

## v1.0.6 (2026-12-07)

**Store-ready**
- Shorter description (Chrome allows 132 characters)
- Store icon padded to Chrome's size guidelines
- Added a privacy policy (PRIVACY.md) and store listing materials (Store folder)

## v1.0.5 (2026-12-07)

**New**
- Signups that take two pages (like Shopify's email page, then checkout) no longer save the same trial twice. Every page of a site counts as one site
- If you tracked a trial on an earlier page and the checkout shows a higher price later on, a small box offers to add that reminder too

**Changed**
- Full-price reminders now read "Full price from Wed, Mar 10, 2027 · $39/month" instead of "Ends ..."
- README: where to pin TrialGuard in Opera (the cube icon)

**Fixed**
- Hidden parts of the on-page box could still show in some cases

## v1.0.4 (2026-12-07)

**New**
- Two-step deals (free, then cheap, then full price): TrialGuard spots the later full-price date, like "Renews Mar 10, 2027, $39/mo", and offers to warn you before that charge too
- Reads exact dates written on the page ("trial ends on January 5, 2027", "you'll be charged on 1/15/2027") instead of only counting days
- Real screenshots added to the README

## v1.0.3 (2026-12-07)

**Changed**
- The date box is now called "Next bill date", with a short tip to find it on the site's account page, so it's clear to enter the charge date and not the signup date
- Past days are greyed out in the calendar, since a bill can't be in the past

## v1.0.2 (2026-12-07)

**Fixed**
- Firefox: the date picker opened behind the TrialGuard window, so you couldn't pick a day. TrialGuard now has its own calendar that works the same in every browser
- "1 month" and "3 months" buttons now count real calendar months (Dec 7 + 1 month = Jan 7)

## v1.0.1 (2026-12-07)

**New**
- Also catches paid intro deals that switch to full price, like "2 months for $6.99, then $12.99/month"

**Fixed**
- Prices typed without a $ sign now show as "$12.99" (your saved trials too)
- Trials counted in months now end on the right calendar day (2 months from Dec 7 = Feb 7, not Feb 5)

## v1.0.0 (2026-12-06) - First release

**New**
- Spots free-trial signup and checkout pages and asks "Track this trial?", with the service, end date and price filled in from the page
- Warnings 3 days before, 1 day before and on the day you'd be charged (changeable in Settings, plus a 1-week option)
- One-click cancel links for 23 popular services, and a "how to cancel" search for everything else
- Toolbar popup with live countdowns, sorted by which trial charges next
- Badge on the icon: how many trials end this week, red when one ends tomorrow or today
- Add, edit, mark as cancelled, or remove trials by hand
- "Never ask on this site" option, with a list in Settings to undo it
- Green shield-and-clock icon and dark theme

**Browsers**
- Chrome, Edge, Opera, Opera GX, Brave and Vivaldi
- Firefox 142 or newer, with a one-click "Allow" button for site access
- Safari-ready: opens a warning tab, because Safari extensions can't show notifications

**Privacy**
- No account, no tracking, nothing leaves your browser
