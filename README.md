[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/BendiCooL/bf-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/BendiCooL/bf-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# DealHound — Black Friday Deal Finder 2026

A deal finder for Black Friday and Cyber Monday 2026: 26 real deals, each
checked at its store on Friday 27 November 2026, with search, filters by
category, store and discount, sorting, and a detail page per deal that shows
how its price was checked and why it is (or isn't) really a deal.

- **Site:** `app/` — plain static files, no build step, no network requests.
  Open `app/index.html` in a browser (or serve `app/` with any static
  server). Deals live in `app/deals.js`; `app/app.js` renders, searches,
  filters and sorts them; `app/style.css` is the design.
- **Hand-in:** `main.ts` (Node 22, stdlib only) copies `app/` and
  `screenshots/` to `/output` and writes `/output/dossier.json` with
  `buildDossier` from the kit's `vendor/makefun-frontend.ts`.
- **Screenshots:** `screenshots/` — real renders of the site in a browser.

Every price was read on 27 Nov 2026 in a deals roundup that names the store
(Tom's Guide, The Verge, CNN Underscored, TradingView / Benzinga) or on the
store's own listing (Target). Savings and percents are computed from the
sale and usual prices. Store links open the retailer's own search for each
product, so the live price can be checked before buying.

Entry for the make.fun bounty
[black-friday-deal-finder-01](https://make.fun/bounty/black-friday-deal-finder-01)
— “Build the best real Black Friday deal finder”.
