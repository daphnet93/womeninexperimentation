/**
 * Fetches the speaker list from the Google Sheet before every build.
 *
 * Writes src/data/speakers.json (public fields only) and the headshots to public/speakers/photos/.
 * Both are generated, ignored by git and never committed: the repository is public.
 *
 * Needs two settings, as GitHub Actions secrets (see README, "Speaker list"):
 *   GOOGLE_SERVICE_ACCOUNT_JSON  the service account's JSON key
 *   SPEAKERS_SHEET_ID            the long ID in the Sheet's URL
 *
 * Without them (on your own computer, for example) it keeps the last speakers.json it made,
 * or writes an empty list, and the speakers page links to the old Airtable list instead.
 * With them, any error stops the build, so the live site keeps its last good version.
 */
import { websiteIsDead } from './link-check.mjs';
import { createSign } from 'node:crypto';
import { mkdir, writeFile, rm, access } from 'node:fs/promises';
import { buildSpeakers } from './speakers-core.mjs';

const OUT_JSON = new URL('../src/data/speakers.json', import.meta.url);
const PHOTO_DIR = new URL('../public/speakers/photos/', import.meta.url);

/** Tab names in the Sheet. */
const TABS = {
  form: process.env.SPEAKERS_FORM_TAB || 'Form Responses 1',
  older: process.env.SPEAKERS_OLDER_TAB || 'Older profiles',
  hidden: process.env.SPEAKERS_HIDDEN_TAB || 'Hidden',
  videos: process.env.SPEAKERS_VIDEOS_TAB || 'Videos',
};

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets.readonly', 'https://www.googleapis.com/auth/drive.readonly'];

async function exists(url) {
  try {
    await access(url);
    return true;
  } catch {
    return false;
  }
}

/** Signs a JWT with the service account key and swaps it for an access token. */
async function accessToken(key) {
  const now = Math.floor(Date.now() / 1000);
  const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
    iss: key.client_email,
    scope: SCOPES.join(' '),
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = createSign('RSA-SHA256').update(unsigned).sign(key.private_key, 'base64url');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
  });
  if (!res.ok) throw new Error(`Google sign-in failed (${res.status}): ${await res.text()}`);
  return (await res.json()).access_token;
}

/** Reads every value of one tab. A tab that doesn't exist gives an empty list (Older profiles, Hidden and Videos are optional). */
async function readTab(token, sheetId, tab, { required = false } = {}) {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${encodeURIComponent(`'${tab}'`)}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (res.status === 400 && !required) {
    console.log(`  No "${tab}" tab, skipping it.`);
    return [];
  }
  if (!res.ok) throw new Error(`Couldn't read the "${tab}" tab (${res.status}): ${await res.text()}`);
  return (await res.json()).values ?? [];
}

/** Downloads a headshot from Drive and saves it as a 480 x 480 WebP. Returns the public path, or undefined. */
async function savePhoto(token, sharp, { slug, driveId }) {
  try {
    const res = await fetch(`https://www.googleapis.com/drive/v3/files/${driveId}?alt=media&supportsAllDrives=true`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`Drive answered ${res.status}`);
    const input = Buffer.from(await res.arrayBuffer());
    const out = await sharp(input).rotate().resize(480, 480, { fit: 'cover', position: 'attention' }).webp({ quality: 80 }).toBuffer();
    await writeFile(new URL(`${slug}.webp`, PHOTO_DIR), out);
    return `/speakers/photos/${slug}.webp`;
  } catch (err) {
    // A missing or unreadable photo shouldn't stop the site: the profile shows initials instead.
    console.warn(`  Photo for ${slug} skipped: ${err.message}`);
    return undefined;
  }
}

async function main() {
  const keyJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  const sheetId = process.env.SPEAKERS_SHEET_ID;

  if (!keyJson || !sheetId) {
    if (await exists(OUT_JSON)) {
      console.log('Speaker list: no Google settings, keeping the existing src/data/speakers.json.');
    } else {
      await writeFile(OUT_JSON, '[]\n');
      console.log('Speaker list: no Google settings, building without speakers (the page links to Airtable).');
    }
    return;
  }

  console.log('Speaker list: reading the Google Sheet...');
  const key = JSON.parse(keyJson);
  const token = await accessToken(key);
  const [form, older, hidden, videos] = await Promise.all([
    readTab(token, sheetId, TABS.form, { required: true }),
    readTab(token, sheetId, TABS.older),
    readTab(token, sheetId, TABS.hidden),
    readTab(token, sheetId, TABS.videos),
  ]);

  const { speakers, photos, skipped, unmatchedVideos } = buildSpeakers({ form, older, hidden, videos });
  const videoCount = speakers.reduce((n, s) => n + s.videos.length, 0);
  if (videos.length > 1) {
    console.log(`  Videos tab: ${videoCount} videos added${unmatchedVideos ? `, ${unmatchedVideos} rows matched nobody on the list` : ''}.`);
  }
  // Counts only: build logs of a public repository are public, so never print who was left out.
  if (skipped.length) {
    const hiddenCount = skipped.filter((s) => s.endsWith('(on the Hidden tab)')).length;
    const notEligible = skipped.filter((s) => s.endsWith('(not eligible)')).length;
    const noConsent = skipped.length - hiddenCount - notEligible;
    console.log(`  Not shown: ${hiddenCount} on the Hidden tab, ${notEligible} not eligible, ${noConsent} without consent.`);
  }

  // Photos: start from an empty folder so removed people's photos disappear too.
  const { default: sharp } = await import('sharp');
  await rm(PHOTO_DIR, { recursive: true, force: true });
  await mkdir(PHOTO_DIR, { recursive: true });
  const bySlug = new Map(speakers.map((s) => [s.slug, s]));
  for (let i = 0; i < photos.length; i += 6) {
    await Promise.all(
      photos.slice(i, i + 6).map(async (p) => {
        const path = await savePhoto(token, sharp, p);
        if (path) bySlug.get(p.slug).photo = path;
      }),
    );
  }

  if (process.env.SPEAKERS_SKIP_LINK_CHECK !== '1') await dropDeadWebsites(speakers);

  await writeFile(OUT_JSON, JSON.stringify(speakers, null, 2) + '\n');
  const olderCount = speakers.filter((s) => s.older).length;
  console.log(
    `  ${speakers.length} speakers (${speakers.length - olderCount} updated, ${olderCount} older profiles), ` +
      `${speakers.filter((s) => s.photo).length} photos.`,
  );
}

/** Drops website links that are clearly dead, so profiles don't send organisers to nowhere. */
async function dropDeadWebsites(speakers) {
  const withSite = speakers.filter((s) => s.website);
  const dropped = [];
  for (let i = 0; i < withSite.length; i += 8) {
    await Promise.all(
      withSite.slice(i, i + 8).map(async (s) => {
        const reason = await websiteIsDead(s.website).catch(() => false);
        if (reason) {
          dropped.push(`${s.slug} (${reason})`);
          s.website = '';
        }
      }),
    );
  }
  // Public names and the reason only: the profile pages are public anyway.
  console.log(`  Websites: ${withSite.length} checked, ${dropped.length} hidden as dead${dropped.length ? `: ${dropped.join(', ')}` : ''}.`);
}

main().catch((err) => {
  console.error(`Speaker list: ${err.message}`);
  process.exit(1);
});
