/**
 * The speaker list, as fetched from the Google Sheet by scripts/sync-speakers.mjs before the build.
 * The JSON file is generated and never committed. If it's missing, the list is empty and the
 * speakers page links to the old Airtable list.
 */
import { OPTIONS } from '../../scripts/speakers-core.mjs';

export interface Speaker {
  slug: string;
  name: string;
  pronouns: string;
  jobTitle: string;
  company: string;
  country: string;
  city: string;
  bio: string;
  linkedin?: string;
  website?: string;
  photo?: string;
  years: string;
  languages: string[];
  availability: string[];
  industries: string[];
  otherIndustries: string[];
  expertise: string[];
  otherExpertise: string[];
  spokenBefore: string;
  largestAudience: string;
  recentTalks: string;
  topics: string;
  levels: string[];
  formats: string[];
  recording?: string;
  /** Extra talk videos from the Videos tab of the Sheet, for example recordings of WiE events. */
  videos?: { url: string; title: string }[];
  /** Date of the speaker's latest form response, YYYY-MM-DD. Missing for older profiles. */
  updated?: string;
  /** From the original list: the speaker hasn't filled in the new form yet. */
  older: boolean;
}

const files = import.meta.glob<Speaker[]>('../data/speakers.json', { eager: true, import: 'default' });
export const speakers: Speaker[] = Object.values(files)[0] ?? [];

export const speakerOptions = OPTIONS;

/** Values that appear in the list, sorted by how often they appear. */
export function valuesOf(key: 'languages' | 'country', list = speakers) {
  const counts = new Map<string, number>();
  for (const s of list) {
    const values = key === 'country' ? [s.country] : s[key];
    for (const v of values) if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([v]) => v);
}

/** Only options at least one speaker picked, so filters never lead to an empty list. */
export const usedOptions = (key: 'expertise' | 'industries' | 'formats' | 'levels' | 'availability') =>
  speakerOptions[key].filter((o) => speakers.some((s) => s[key].includes(o)));

export const initials = (name: string) =>
  name
    .replace(/^(dr|drs)\.?\s+/i, '')
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

export const roleLine = (s: Speaker) => [s.jobTitle, s.company].filter(Boolean).join(', ');

export const placeLine = (s: Speaker) => [s.city, s.country].filter(Boolean).join(', ');

export const updatedLabel = (s: Speaker) =>
  s.updated
    ? new Date(`${s.updated}T12:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    : undefined;

/** Short format names for chips: "Keynote (20–40m)" -> "Keynote". */
export const shortFormat = (f: string) => f.replace(/\s*\(.*\)$/, '');

/**
 * Largest audience as a number. Form answers are ranges ("301 - 1000") and older profiles have plain numbers
 * ("250"); a range counts as its low end, so the experience filter never overstates anyone.
 */
export function audienceSize(s: Speaker): number | undefined {
  const match = s.largestAudience.replace(/[,.](?=\d{3})/g, '').match(/\d+/);
  return match ? Number(match[0]) : undefined;
}

/**
 * What an organiser can look for: a new voice, someone who has spoken at conferences, or both.
 * New voice: said they haven't spoken at a conference yet, or their largest audience so far is under 100.
 * Has spoken: said yes to speaking at conferences (older profiles: gave an audience size above 0).
 * Someone can be both, for example a conference speaker whose audiences have been small so far.
 */
export function speakerStage(s: Speaker): ('new' | 'spoken')[] {
  const size = audienceSize(s);
  const stage: ('new' | 'spoken')[] = [];
  if (s.spokenBefore === 'No' || (size !== undefined && size < 100)) stage.push('new');
  if (s.spokenBefore === 'Yes' || (s.older && size !== undefined && size > 0)) stage.push('spoken');
  return stage;
}

/** "301 - 1000" -> "301-1,000", "2000" -> "2,000": tidy for display, same answer. */
export const formatAudience = (value: string) =>
  value.replace(/\s*-\s*/g, '-').replace(/\d{4,}/g, (n) => Number(n).toLocaleString('en-GB'));

/** Short facts for a speaker card, so organisers can compare without opening every profile. */
export function cardFacts(s: Speaker): string[] {
  const facts: string[] = [];
  if (s.years) facts.push(`${s.years} years working in the field`);
  if (s.largestAudience) facts.push(`Largest audience ${formatAudience(s.largestAudience)}`);
  if (s.languages.length > 0) {
    const more = s.languages.length - 3;
    facts.push(s.languages.slice(0, 3).join(', ') + (more > 0 ? ` +${more}` : ''));
  }
  const onsite = s.availability.includes('Onsite');
  const remote = s.availability.includes('Remote');
  if (onsite || remote) facts.push(onsite && remote ? 'On site and remote' : onsite ? 'On site' : 'Remote only');
  const videos = talkVideos(s).length;
  if (videos > 0) facts.push(videos === 1 ? 'Talk video on profile' : `${videos} talk videos on profile`);
  return facts;
}

/** First name for "Contact Anna on LinkedIn", skipping a title like "Dr". */
export const firstName = (s: Speaker) => s.name.replace(/^(dr|drs)\.?\s+/i, '').split(' ')[0];

/** Text split on empty lines, for bios with several paragraphs. */
export const paragraphs = (text: string) => text.split(/\n\n/).filter(Boolean);

/** The "Speaking details" list, used on the profile page and in the quick view. */
export function speakerDetails(s: Speaker): [string, string][] {
  const details: [string, string][] = [
    ['Formats', s.formats.join(', ')],
    ['Best for audiences who are', s.levels.join(', ')],
    ['Industries', [...s.industries, ...s.otherIndustries].join(', ')],
    ['Languages', s.languages.join(', ')],
    ['Can speak', s.availability.map((a) => (a === 'Onsite' ? 'On site' : a)).join(' and ')],
    ['Years working in the field', s.years],
    ['Spoken at conferences before', s.spokenBefore],
    ['Largest audience', s.largestAudience && formatAudience(s.largestAudience)],
  ];
  return details.filter((d) => Boolean(d[1]));
}

/** Every talk video of a speaker: the one from their form answer first, then any from the Videos tab. */
export function talkVideos(s: Speaker): { url: string; label: string }[] {
  const first = firstName(s);
  const list = s.recording ? [{ url: s.recording, label: `Watch a talk by ${first}` }] : [];
  for (const v of s.videos ?? []) list.push({ url: v.url, label: v.title || `Watch a talk by ${first}` });
  return list;
}
