/**
 * Turns the rows of the speaker Google Sheet into the public speaker list for the website.
 *
 * Only public fields are copied. Email addresses, ethnicity, the other diversity answers,
 * accessibility needs and the contact preference are never read, so they can't end up on the site.
 * Gender is read for one thing only: the list is for women and non-binary speakers, so anyone who
 * answered "Man" (or gave he/him as pronouns) is left out. It is never copied into the output.
 *
 * Used by scripts/sync-speakers.mjs. Kept separate (no network code) so it is easy to test.
 */

/** Answer options in the Google Form. Options that contain a comma must be listed here to split correctly. */
export const OPTIONS = {
  expertise: [
    'A/B testing at scale',
    'Experiment design',
    'Statistics, Data & inference',
    'Personalization',
    'UX research',
    'Design / UX',
    'Design systems',
    'Analytics',
    'AI in CRO',
    'Growth',
    'Product',
    'Engineering / development',
    'Privacy / compliance',
  ],
  industries: [
    'eCommerce / Retail',
    'CRO / Experimentation agency',
    'SaaS / Tech',
    'B2B Services / Consulting',
    'Apps / Mobile',
    'Fintech / Banking',
    'Health & Wellness',
    'EdTech / Learning',
    'Healthcare / Pharma',
    'Media / Publishing',
  ],
  formats: ['Keynote (20–40m)', 'Lightning (≤10m)', 'Workshop (1–3h)', 'Panel', 'Podcasts', 'Webinars'],
  levels: ['Beginner', 'Intermediate', 'Advanced'],
  availability: ['Onsite', 'Remote'],
};

/** Focus areas from the original (Notion) list that match an option in the new form. */
const OLDER_FOCUS_TO_EXPERTISE = { growth: 'Growth', personalization: 'Personalization' };

// --- Small helpers ------------------------------------------------------------------------

const clean = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
const cleanText = (v) =>
  String(v ?? '')
    .replace(/\r/g, '')
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n\n');
/** Free-text lists ("Optimization,Conversion") get a space after each comma, numbers like 1,000 stay as they are. */
const listText = (v) => cleanText(v).replace(/,(?=\p{L})/gu, ', ');

const ascii = (s) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '');
export const nameKey = (name) =>
  ascii(clean(name).toLowerCase())
    .replace(/^(dr|drs|mrs|ms)\.?\s+/, '')
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** The part after linkedin.com/in/, lowercased, or undefined. */
export function linkedinKey(url) {
  let u = clean(url).toLowerCase();
  try {
    u = decodeURIComponent(u);
  } catch {}
  const m = u.match(/linkedin\.com\/in\/([^/?#\s]+)/);
  return m ? m[1] : undefined;
}

function linkedinUrl(url) {
  const key = clean(url).match(/linkedin\.com\/in\/([^/?#\s]+)/i);
  return key ? `https://www.linkedin.com/in/${key[1]}/` : undefined;
}

function webUrl(url) {
  let u = clean(url);
  if (!u || /\s/.test(u) || !u.includes('.')) return undefined;
  if (!/^https?:\/\//i.test(u)) u = `https://${u}`;
  try {
    return new URL(u).href;
  } catch {
    return undefined;
  }
}

/** "ana catarina cizilio" -> "Ana Catarina Cizilio". Names with any capital letters are left as written. */
function displayName(name) {
  const n = clean(name);
  if (n !== n.toLowerCase()) return n;
  return n.replace(/(^|[\s'-])(\p{L})/gu, (_, sep, ch) => sep + ch.toUpperCase());
}

/** Capitalise the first letter of an all-lowercase job title. */
function sentenceCase(text) {
  const t = clean(text);
  return t && t === t.toLowerCase() ? t[0].toUpperCase() + t.slice(1) : t;
}

/** Splits a multi-choice answer. Known options can contain commas; anything else is split on commas. */
export function splitChoices(value, known = []) {
  let rest = clean(value);
  const found = [];
  for (const option of [...known].sort((a, b) => b.length - a.length)) {
    const i = rest.toLowerCase().indexOf(option.toLowerCase());
    if (i >= 0) {
      found.push(option);
      rest = rest.slice(0, i) + ',' + rest.slice(i + option.length);
    }
  }
  const other = rest
    .split(/[,;]/)
    .map((s) => s.replace(/^["'\s]+|["'\s]+$/g, ''))
    .filter((s) => s && !/^other$/i.test(s));
  return { found: known.filter((o) => found.includes(o)), other: [...new Set(other)] };
}

function splitLanguages(value) {
  return clean(value)
    .split(/,|;|\/|\band\b|&/i)
    .map((s) => s.replace(/\(.*?\)/g, '').trim())
    .filter(Boolean)
    .map((s) => s[0].toUpperCase() + s.slice(1).toLowerCase());
}

/** Google Forms timestamps look like 2/5/2026 16:00:46 (month/day/year). */
function parseTimestamp(value) {
  const m = clean(value).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (!m) return undefined;
  const [, month, day, year] = m;
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

/** Google Drive file id from a form upload link (https://drive.google.com/open?id=...). */
export function driveId(value) {
  const m = clean(value).match(/[?&]id=([\w-]+)|\/d\/([\w-]+)/);
  return m ? m[1] || m[2] : undefined;
}

function slugify(name, taken) {
  const base =
    ascii(name.toLowerCase())
      .replace(/^(dr|drs)\.?\s+/, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'speaker';
  let slug = base;
  for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;
  taken.add(slug);
  return slug;
}

// --- Reading rows by column heading -------------------------------------------------------

/**
 * Turns [header, ...rows] into a getter per row. Columns are found by the start of their heading
 * (case-insensitive), so small wording changes in the form don't break the site.
 */
function table(values) {
  const [header = [], ...rows] = values ?? [];
  const heads = header.map((h) => clean(h).toLowerCase());
  const find = (start, { exact = false, after } = {}) => {
    const from = after === undefined ? 0 : find(after) + 1;
    for (let i = from; i < heads.length; i++) {
      if (exact ? heads[i] === start.toLowerCase() : heads[i].startsWith(start.toLowerCase())) return i;
    }
    return -1;
  };
  return { rows, find };
}

const cell = (row, i) => (i >= 0 ? row[i] ?? '' : '');

// --- Building the list --------------------------------------------------------------------

/**
 * @param {{ form: string[][], older?: string[][], hidden?: string[][], videos?: string[][] }} sheets Raw values of each tab, header row first.
 * @returns {{ speakers: object[], photos: { slug: string, driveId: string }[], skipped: string[], unmatchedVideos: number }}
 */
export function buildSpeakers({ form, older = [], hidden = [], videos = [] }) {
  const skipped = [];

  // People listed on the Hidden tab, by LinkedIn or name.
  const h = table(hidden);
  const hiddenLi = h.find('linkedin');
  const hiddenName = h.find('full name') >= 0 ? h.find('full name') : h.find('name');
  const hiddenKeys = new Set();
  for (const row of h.rows) {
    const li = linkedinKey(cell(row, hiddenLi));
    if (li) hiddenKeys.add(`li:${li}`);
    const nm = nameKey(cell(row, hiddenName));
    if (nm) hiddenKeys.add(`nm:${nm}`);
  }
  const isHidden = (li, nm) => (li && hiddenKeys.has(`li:${li}`)) || (nm && hiddenKeys.has(`nm:${nm}`));

  // Form responses. Newest response per person wins.
  const f = table(form);
  const col = {
    timestamp: f.find('timestamp'),
    name: f.find('full name'),
    pronouns: f.find('pronouns'),
    pronounsOther: f.find('if', { after: 'pronouns' }),
    gender: f.find('gender'),
    genderOther: f.find('if', { after: 'gender' }),
    jobTitle: f.find('current job title'),
    company: f.find('company', { exact: true }),
    country: f.find('country'),
    city: f.find('current city'),
    bio: f.find('short bio'),
    linkedin: f.find('linkedin'),
    website: f.find('personal website'),
    headshot: f.find('headshot'),
    years: f.find('years of professional experience'),
    languages: f.find('languages'),
    availability: f.find('availability'),
    industries: f.find('industry'),
    expertise: f.find('area of expertise'),
    spokenBefore: f.find('have you spoken'),
    largestAudience: f.find('largest audience'),
    recentTalks: f.find('recent conferences'),
    topics: f.find('topics'),
    levels: f.find('level of audience'),
    formats: f.find('formats'),
    recording: f.find('talk recording'),
    consent: f.find('consent'),
  };
  for (const required of ['name', 'consent']) {
    if (col[required] < 0) throw new Error(`Speaker sheet: no "${required}" column found in the form responses tab.`);
  }

  // The list is for women and non-binary speakers. "She/they" or "he/they" stay in; only a plain
  // "Man" / "Male" answer or "He/him" pronouns leave someone out.
  const isMan = (row) =>
    [cell(row, col.gender), cell(row, col.genderOther)].some((g) => /^\s*(man|male)\s*$/i.test(g)) ||
    /^\s*he\s*\/\s*him\s*$/i.test(cell(row, col.pronouns)) ||
    /^\s*he\s*\/\s*him\s*$/i.test(cell(row, col.pronounsOther));

  const responses = [];
  for (const row of f.rows) {
    const name = clean(cell(row, col.name));
    if (!name) continue;
    const consent = cell(row, col.consent);
    if (!/consent/i.test(consent) || /\b(not|don't|do not)\b/i.test(consent)) {
      skipped.push(`${name} (no consent)`);
      continue;
    }
    const li = linkedinKey(cell(row, col.linkedin));
    const nm = nameKey(name);
    if (isHidden(li, nm)) {
      skipped.push(`${name} (on the Hidden tab)`);
      continue;
    }
    if (isMan(row)) {
      skipped.push(`${name} (not eligible)`);
      // Also keep out any older profile of the same person.
      if (li) hiddenKeys.add(`li:${li}`);
      if (nm) hiddenKeys.add(`nm:${nm}`);
      continue;
    }
    responses.push({ row, li, nm, updated: parseTimestamp(cell(row, col.timestamp)) ?? '' });
  }

  // Responses with the same LinkedIn profile or the same name are one person: keep the newest.
  const group = responses.map((_, i) => i);
  const root = (i) => (group[i] === i ? i : (group[i] = root(group[i])));
  responses.forEach((a, i) =>
    responses.forEach((b, j) => {
      if (j > i && ((a.li && a.li === b.li) || a.nm === b.nm)) group[root(j)] = root(i);
    }),
  );
  const newest = new Map();
  responses.forEach((r, i) => {
    const g = root(i);
    if (!newest.has(g) || newest.get(g).updated <= r.updated) newest.set(g, r);
  });
  const formEntries = [...newest.values()];
  const formLi = new Set(responses.map((e) => e.li).filter(Boolean));
  const formNames = new Set(responses.map((e) => e.nm));

  const taken = new Set();
  const speakers = [];
  const photos = [];

  for (const { row, updated } of formEntries) {
    const name = displayName(cell(row, col.name));
    const slug = slugify(name, taken);
    const expertise = splitChoices(cell(row, col.expertise), OPTIONS.expertise);
    const industries = splitChoices(cell(row, col.industries), OPTIONS.industries);
    const pronouns = clean(cell(row, col.pronouns));
    const photoId = driveId(cell(row, col.headshot));
    if (photoId) photos.push({ slug, driveId: photoId });
    speakers.push({
      slug,
      name,
      pronouns: /self-describe/i.test(pronouns) ? clean(cell(row, col.pronounsOther)) : pronouns,
      jobTitle: sentenceCase(cell(row, col.jobTitle)),
      company: clean(cell(row, col.company)),
      country: clean(cell(row, col.country)),
      city: clean(cell(row, col.city)),
      bio: cleanText(cell(row, col.bio)),
      linkedin: linkedinUrl(cell(row, col.linkedin)),
      website: webUrl(cell(row, col.website)),
      photo: undefined,
      years: clean(cell(row, col.years)),
      languages: splitLanguages(cell(row, col.languages)),
      availability: splitChoices(cell(row, col.availability), OPTIONS.availability).found,
      industries: industries.found,
      otherIndustries: industries.other,
      expertise: expertise.found,
      otherExpertise: expertise.other,
      spokenBefore: clean(cell(row, col.spokenBefore)),
      largestAudience: clean(cell(row, col.largestAudience)),
      recentTalks: listText(cell(row, col.recentTalks)),
      topics: listText(cell(row, col.topics)),
      levels: splitChoices(cell(row, col.levels), OPTIONS.levels).found,
      formats: splitChoices(cell(row, col.formats), OPTIONS.formats).found,
      recording: webUrl(cell(row, col.recording)),
      videos: [],
      updated: updated || undefined,
      older: false,
    });
  }

  // Older profiles: people from the original list who haven't filled in the new form.
  const o = table(older);
  const ocol = {
    name: o.find('full name'),
    linkedin: o.find('linkedin'),
    jobTitle: o.find('current job title'),
    country: o.find('country'),
    focus: o.find('focus area'),
    topics: o.find('topics'),
    largestAudience: o.find('largest audience'),
    recentTalks: o.find('recent conferences'),
  };
  for (const row of o.rows) {
    const rawName = clean(cell(row, ocol.name));
    if (!rawName) continue;
    const li = linkedinKey(cell(row, ocol.linkedin));
    const nm = nameKey(rawName);
    if ((li && formLi.has(li)) || formNames.has(nm)) continue; // they filled in the new form
    if (isHidden(li, nm)) {
      skipped.push(`${rawName} (on the Hidden tab)`);
      continue;
    }
    const name = displayName(rawName);
    const focus = splitChoices(cell(row, ocol.focus)).other;
    speakers.push({
      slug: slugify(name, taken),
      name,
      pronouns: '',
      jobTitle: sentenceCase(cell(row, ocol.jobTitle)),
      company: '',
      country: clean(cell(row, ocol.country)),
      city: '',
      bio: '',
      linkedin: linkedinUrl(cell(row, ocol.linkedin)),
      website: undefined,
      photo: undefined,
      years: '',
      languages: [],
      availability: [],
      industries: [],
      otherIndustries: [],
      expertise: focus.map((x) => OLDER_FOCUS_TO_EXPERTISE[x.toLowerCase()]).filter(Boolean),
      otherExpertise: focus.filter((x) => !OLDER_FOCUS_TO_EXPERTISE[x.toLowerCase()]),
      spokenBefore: '',
      largestAudience: clean(cell(row, ocol.largestAudience)),
      recentTalks: listText(cell(row, ocol.recentTalks)),
      topics: listText(cell(row, ocol.topics)),
      levels: [],
      formats: [],
      recording: undefined,
      videos: [],
      updated: undefined,
      older: true,
    });
  }

  // Talk videos from the Videos tab (for example recordings of WiE events), matched by LinkedIn or name.
  const v = table(videos);
  const vLi = v.find('linkedin');
  const vName = v.find('full name') >= 0 ? v.find('full name') : v.find('name');
  const vUrl = v.find('video') >= 0 ? v.find('video') : v.find('url');
  const vTitle = v.find('title');
  const byKey = new Map();
  for (const sp of speakers) {
    const li = linkedinKey(sp.linkedin ?? '');
    if (li) byKey.set(`li:${li}`, sp);
    byKey.set(`nm:${nameKey(sp.name)}`, sp);
  }
  let unmatchedVideos = 0;
  for (const row of v.rows) {
    const url = webUrl(cell(row, vUrl));
    if (!url) continue;
    const li = linkedinKey(cell(row, vLi));
    const nm = nameKey(cell(row, vName));
    const sp = (li && byKey.get(`li:${li}`)) || (nm && byKey.get(`nm:${nm}`));
    if (!sp) {
      unmatchedVideos++;
      continue;
    }
    if (url !== sp.recording && !sp.videos.some((x) => x.url === url)) {
      sp.videos.push({ url, title: clean(cell(row, vTitle)) });
    }
  }

  // Most recently updated first; older profiles (never updated) at the end, by name.
  speakers.sort(
    (a, b) =>
      Number(a.older) - Number(b.older) ||
      (b.updated ?? '').localeCompare(a.updated ?? '') ||
      a.name.localeCompare(b.name, 'en'),
  );
  return { speakers, photos, skipped, unmatchedVideos };
}
