# Women in Experimentation website

The website for [Women in Experimentation](https://www.womeninexperimentation.com): a fast, static site built with
[Astro](https://astro.build), stored on GitHub and hosted on Cloudflare.

Every change pushed to GitHub is built and published automatically. If a change breaks the build, the previous version
stays live, so you can't take the site down by accident.

---

## Making everyday changes (no coding needed)

You can do all of this in the GitHub website: open the file, click the ✏️ pencil icon, edit, then **Commit changes**.
The site updates in about a minute.

| I want to…                                      | Edit this file                                    |
| ----------------------------------------------- | ------------------------------------------------- |
| Change a link (Slack form, newsletter, sponsor) | `src/config.ts` → `links`                         |
| Update member / newsletter numbers              | `src/config.ts` → `stats`                         |
| Change the menu                                 | `src/config.ts` → `nav`                           |
| Add or edit an **event**                        | `src/content/events/` (see below)                 |
| Change homepage text                            | `src/pages/index.astro`                           |
| Change the Personal Brand page                  | `src/pages/personal-brand.astro`                  |
| Add redirects from old URLs                     | `public/_redirects`                               |

### Adding an event

1. Open `src/content/events/_TEMPLATE.md` and copy everything in it.
2. Create a new file in `src/content/events/` (GitHub: **Add file → Create new file**), named e.g. `2027-03-london-meetup.md`.
   The file name becomes the web address: `/events/2027-03-london-meetup/`.
3. Paste the template, fill in the fields, write the description underneath, and commit.

Each event automatically gets:

- its own page with date, location, price, speakers and a **Register** button (Luma, Eventbrite, Typeform…),
- an **Add to calendar** file (`.ics`) when it has a date,
- a card on the Events page and, when it's `featured: true`, the big spot on the homepage,
- event info for Google (structured data) and a proper link preview on LinkedIn/Slack.

Events move to **Past events** automatically after their date (see "Nightly rebuild" below).

To add a cover image, upload it to `src/assets/events/` and point to it in the event:
`image: '../../assets/events/my-image.jpg'`. Images are compressed and resized automatically.

---

## How publishing works

The site runs on **Cloudflare Workers** (static assets) in the **Women in Experimentation** Cloudflare account.
GitHub Actions (`.github/workflows/deploy.yml`) builds and deploys it:

- on every push to `main`,
- every night at 03:17 UTC, so past events move to "Past events" on their own,
- on demand: GitHub → **Actions → Deploy → Run workflow**.

You can follow each deploy, or see why one failed, under the repository's **Actions** tab.

### One-time setup

1. In Cloudflare, create an API token: **My Profile → API Tokens → Create Token → Edit Cloudflare Workers** template,
   with **Account Resources** set to *Women in Experimentation*.
2. In GitHub: **Settings → Secrets and variables → Actions → New repository secret**, named `CLOUDFLARE_API_TOKEN`,
   with the token as its value.

The account is fixed in `wrangler.jsonc` (`account_id`), so the site can't end up in another Cloudflare account.
The site is live at `https://womeninexperimentation.women-in-experimentation.workers.dev` until the domain is moved.

### Moving the domain from Squarespace

1. In Cloudflare: **Add a domain** → `womeninexperimentation.com` (Free plan). Cloudflare copies the existing DNS records.
   **Check that any email records (MX, SPF/DKIM TXT) came across** before going further.
2. Cloudflare shows two nameservers. In Squarespace → **Domains → womeninexperimentation.com → DNS → Nameservers**,
   switch to custom nameservers and paste Cloudflare's. This can take a few hours to go live.
3. In **Workers & Pages → womeninexperimentation → Settings → Domains & Routes → Add → Custom domain**, add
   `www.womeninexperimentation.com` and `womeninexperimentation.com`. Cloudflare creates the DNS records and SSL
   certificate for you.
4. Once the new site is live on the domain, cancel the Squarespace website plan, **but keep the domain registration**
   (or transfer it to Cloudflare Registrar later).

Old Squarespace URLs (`/home`, `/join`, `/programs`) are redirected in `public/_redirects`.

---

## For developers

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # type-check + build to dist/
npm run preview   # serve the built site
```

```
src/
  config.ts            Site-wide links, numbers, team and menu
  content.config.ts    Event fields (schema)
  content/events/      One Markdown file per event
  lib/                 Event date helpers + .ics calendar generation
  layouts/Base.astro   <head>, SEO tags, header, footer
  components/          Header, Footer, Logo, EventCard
  pages/               Home, events, event detail, .ics endpoint, personal brand, 404
  styles/global.css    Brand tokens (colours from the logo), typography, buttons
public/                Favicons, social image, _redirects, _headers, robots.txt
```

Brand colours (from the WIE logo): blue `#234AE1` → violet `#7A3BB5` → magenta `#D72850` → orange `#FA7145`,
on navy `#0B0E2E`. Font: Plus Jakarta Sans (self-hosted, no Google Fonts requests).
