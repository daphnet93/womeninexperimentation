# Women in Experimentation website

The website for [Women in Experimentation](https://www.womeninexperimentation.com): a fast, static site built with
[Astro](https://astro.build), stored on GitHub and hosted on Cloudflare.

Every change pushed to GitHub is built and published automatically. If a change breaks the build, the previous version
stays live, so you can't take the site down by accident.

---

## Making everyday changes (no coding needed)

You can do all of this in the GitHub website: open the file, click the pencil icon, edit, then **Commit changes**.
The site updates in about a minute.

| I want to…                                      | Edit this file                                    |
| ----------------------------------------------- | ------------------------------------------------- |
| Change a link (Slack form, newsletter, sponsor) | `src/config.ts` → `links`                         |
| Update member / newsletter numbers              | `src/config.ts` → `stats`                         |
| Change the menu                                 | `src/config.ts` → `nav`                           |
| Add or edit a **workshop**                      | `src/data/workshops.ts` (see below)               |
| Add or edit an **event**                        | `src/content/events/` (see below)                 |
| Change the member quotes                        | `src/config.ts` → `testimonials`                  |
| Change who runs WiE                             | `src/config.ts` → `founders` and `team`           |
| Change homepage text                            | `src/pages/index.astro`                           |
| Change the Speakers, Newsletter or About page   | `src/components/sections/` (shared with homepage) |
| Add redirects from old URLs                     | `public/_redirects`                               |

### Adding a workshop

All workshops live in one file: `src/data/workshops.ts`. Each one gets its own page at `/workshops/<slug>/`
as a landing page you can share: the sign-up form sits at the top, with the date, the speaker, the partner and the
fact that it is free. `/workshops/` shows the next workshop large, then past workshops with what people walked away
with. `/events/` and the homepage link to the next workshop too.

1. Open `src/data/workshops.ts`, copy a whole workshop block (from `{` to the matching `},`) and paste it below.
2. Change the fields. The comments in the file explain each one. The most important:
   - `slug`: the web address, lowercase with dashes, e.g. `pricing-experiments`. Must be unique.
   - `status`: `'draft'` (preview page only: not listed, hidden from Google, no form), `'open'` (form shown),
     `'closed'` (listed, but the form says registration has closed) or `'past'`.
   - `start` and `timezone`: e.g. `'2027-03-02T16:00'` and `'Europe/London'`. Visitors also see the time in their own timezone.
   - Past workshops only need the basics: `slug`, `status: 'past'`, `title`, `start`, `timezone`, `abstract`,
     `takeaways` and the `speaker`. The two at the bottom of the file show how.
3. Speaker photo: upload a square image to `public/workshops/speakers/` and set `headshot: '/workshops/speakers/name.jpg'`.
   Partner logo: upload to `public/workshops/partners/` and set `logo: '/workshops/partners/convert.svg'`.
4. Commit. If a field is missing or wrong, the build stops with a message saying which workshop and which field,
   and the live site stays as it was.

Tip: text that contains an apostrophe (`don't`) must be wrapped in double quotes: `"Please don't..."`.

Workshops move to **Past workshops** automatically once they have ended (with the nightly rebuild).

### Workshop registrations (backend: not live yet)

The form, the thank-you message and the calendar buttons are built. The part that receives registrations
(`/api/register`), saves them to a Google Sheet and registers people in Zoom comes next. Until then, submitting the
form shows an error, so keep workshops on `'draft'` or announce them with another sign-up link.

The form sends: `slug`, `firstName`, `lastName`, `company`, `email`, `newsletterOptIn` (WiE newsletter tick box) and
`partnerOptIn` (partner tick box, only shown when the workshop has a partner and `consentText`). Both tick boxes are
optional and unticked by default.

When it's added, it will use the settings listed in `.env.example`:

- **Google Sheet**: create a Google Cloud service account, share the Sheet with its email address as an Editor, and
  add `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL` and `GOOGLE_PRIVATE_KEY` in Cloudflare
  (**Workers & Pages → womeninexperimentation → Settings → Variables and Secrets**, as secrets).
- **Zoom**: off by default. To switch it on, create a Zoom Server-to-Server OAuth app, add `ZOOM_ACCOUNT_ID`,
  `ZOOM_CLIENT_ID` and `ZOOM_CLIENT_SECRET` as secrets, set `ZOOM_ENABLED` to `true`, and give each workshop a
  `zoomType` (`'meeting'` or `'webinar'`) and `zoomId`.

Never put keys or passwords in the repository, only in Cloudflare.

### Adding an event

1. Open `src/content/events/_TEMPLATE.md` and copy everything in it.
2. Create a new file in `src/content/events/` (GitHub: **Add file → Create new file**), named e.g. `2027-03-london-meetup.md`.
   The file name becomes the web address: `/events/2027-03-london-meetup/`.
3. Paste the template, fill in the fields, write the description underneath, and commit.

Each event automatically gets:

- its own page with date, location, price, speakers and a **Register** button (Luma, Eventbrite, Typeform…),
- an **Add to calendar** file (`.ics`) when it has a date,
- a card on the Events page (`featured: true` puts it first),
- event info for Google (structured data) and a proper link preview on LinkedIn/Slack.

Events move to **Past events** automatically after their date (with the nightly rebuild). An event without a
date stays "upcoming" until you add `past: true`.

To add a cover image, upload it to `src/assets/events/` and point to it in the event:
`image: '../../assets/events/my-image.jpg'`. Images are compressed and resized automatically.

---

## How publishing works

The site runs on **Cloudflare Workers** (static assets) in the **Women in Experimentation** Cloudflare account.
GitHub Actions (`.github/workflows/deploy.yml`) builds and deploys it:

- on every push to `main`,
- every night at 03:17 UTC, so past events and workshops move to "Past" on their own,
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
  config.ts            Site-wide links, numbers, testimonials, team and menu
  content.config.ts    Event fields (schema)
  content/events/      One Markdown file per event
  data/workshops.ts    All workshops (validated by lib/workshop-schema.ts)
  lib/                 Event and workshop helpers, .ics calendar generation
  layouts/Base.astro   <head>, SEO tags, header, footer
  components/          Header, Footer, Logo, EventCard, WorkshopCard, WorkshopRegistration
  components/sections/ Speakers, newsletter, about and sponsor blocks (homepage + their own pages)
  pages/               Home, workshops, events, speakers, newsletter, about, .ics endpoints, 404
  styles/global.css    Brand tokens (colours from the logo), typography, buttons
public/                Favicons, social image, _redirects, _headers, robots.txt
```

Brand colours (from the WIE logo): blue `#234AE1`, violet `#7A3BB5`, magenta `#D72850`, orange `#FA7145`,
on navy `#0B0E2E`. Font: Plus Jakarta Sans (self-hosted, no Google Fonts requests).

Accessibility and writing rules for anyone (or any AI tool) changing the site are in `CLAUDE.md`.
