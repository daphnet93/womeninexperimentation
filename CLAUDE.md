# Working on the Women in Experimentation website

Astro static site, deployed to Cloudflare Workers by GitHub Actions on every push to `main`.
Pushing to `main` publishes to production: only do it when the site owner has said OK.

Before you finish a change, run `npm run build` (type-check + build) and fix every error.

The repository is public. Speaker data comes from a Google Sheet at build time (`scripts/sync-speakers.mjs`):
never commit `src/data/speakers.json`, speaker photos or anything else with personal details, and never show
email addresses, gender, ethnicity, other diversity answers or accessibility needs on the site.

## Accessibility: standing rules (WCAG 2.2 AA)

Adapted from Shirley van Haalem's "Prompt It Accessible" guide (Online Dialogue). Apply them to every change.

1. Use semantic HTML first: `button` for actions, `a` for navigation, real lists, `figure`/`blockquote` for quotes.
2. Add ARIA only when HTML can't express it. No ARIA is better than wrong ARIA.
3. Every interactive element has an accessible name. Icon-only controls get a label; decorative icons get `aria-hidden="true"`.
4. Every form field has a visible `label` linked with `for`/`id`. Placeholders are never labels.
5. Say in text which fields are required or optional. Colour or an asterisk alone is not enough.
6. Group related controls with `fieldset` and `legend`.
7. Errors appear as text next to the field, are linked with `aria-describedby`, set `aria-invalid="true"`, and say how to fix them. Move focus to the first invalid field.
8. Images have meaningful `alt` text, or `alt=""` when decorative.
9. One `h1` per page and headings in order, without skipping levels. Never pick a heading level for its size.
10. Use landmarks (`header`, `nav`, `main`, `footer`) and keep the skip link working.
11. Contrast: 4.5:1 for normal text, 3:1 for large text, icons, form field borders and focus indicators. Use the tokens in `src/styles/global.css` (`--magenta-text`, `--accent`, `--line-strong`); `--gradient` and plain `--magenta`/`--orange` are not safe for small text on light backgrounds.
12. Never use colour as the only signal (errors, status, links in text).
13. Everything works with a keyboard, in a logical order, with a visible focus indicator.
14. Dialogs and menus move focus in, trap it while open, close with Escape and return focus.
15. Touch targets are at least 24x24 px (aim for 44x44).
16. Respect `prefers-reduced-motion`; nothing essential depends on animation. Keep `lang="en"`, unique page titles, and make pages reflow at 320 px wide and 200% zoom without horizontal scrolling.

Never claim the site is "fully accessible". Say what was tested.

Check before every release: run axe-core on the built pages (no violations), use the page with the keyboard only,
zoom to 200% and 400%, and check contrast.

## Writing style

The copy should sound like a person from the community, not like AI.

- No eyebrow labels (small capitals above headings) and no uppercase kicker labels.
- No em dashes. Use a full stop, comma or colon.
- Straight quotes and apostrophes (' and "), not curly ones.
- No emoji as decoration, no hype words (game-changer, unlock, elevate, seamless, thriving), no "it's not X, it's Y".
- Avoid lists of three adjectives or phrases for rhythm.
- Don't invent facts, numbers or quotes. Numbers live in `src/config.ts` (`stats`) so they stay consistent.

## Design

- Headlines are solid colour (white on navy, ink on paper). No gradient-filled text and no blurred glow backgrounds.
- Buttons, chips and cards share light rounding (`--radius-sm`, `--radius`). No pill buttons.
- The brand gradient is for small accents only (bars, borders, the experiment card).
- Every main menu item is its own page (Workshops, Events, Speakers, Newsletter, About), never a jump to a homepage section.
  Homepage blocks that also have a page live in `src/components/sections/` so both stay the same.
