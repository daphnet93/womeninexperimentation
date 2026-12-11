import { getCollection, type CollectionEntry } from 'astro:content';

export type EventEntry = CollectionEntry<'events'>;

const DISPLAY_TZ = 'Europe/Amsterdam';
const DAY = 24 * 60 * 60 * 1000;

/**
 * An event counts as upcoming until the end of the day it ends (or starts).
 * Undated events are upcoming unless they are marked `past: true`.
 */
export function isUpcoming(event: EventEntry, now = new Date()): boolean {
  const { start, end, past } = event.data;
  if (past) return false;
  if (!start) return true;
  return (end ?? start).getTime() + DAY > now.getTime();
}

export async function getEvents() {
  const all = (await getCollection('events', ({ data }) => !data.draft));
  const upcoming = all
    .filter((e) => isUpcoming(e))
    // dated events first (soonest first), then undated ones
    .sort((a, b) => (a.data.start?.getTime() ?? Infinity) - (b.data.start?.getTime() ?? Infinity));
  const past = all
    .filter((e) => !isUpcoming(e))
    // newest first; undated past events (no start) go by their dateLabel year, else first
    .sort((a, b) => sortKey(b) - sortKey(a));
  // featured events go first among upcoming ones
  upcoming.sort((a, b) => Number(b.data.featured) - Number(a.data.featured));
  return { all, upcoming, past };
}

/** The year in an undated event's dateLabel, e.g. "2026". */
export const labelYear = (e: EventEntry) => e.data.dateLabel?.match(/\d{4}/)?.[0];

function sortKey(e: EventEntry): number {
  if (e.data.start) return e.data.start.getTime();
  const year = labelYear(e);
  return year ? Date.UTC(Number(year), 11, 31) : Number.MAX_SAFE_INTEGER;
}

export function formatDate(date: Date, opts: Intl.DateTimeFormatOptions = {}) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: DISPLAY_TZ,
    ...opts,
  }).format(date);
}

/** Human date for an event, e.g. "9 July 2025", "9-10 July 2025" or its dateLabel. */
export function eventDateLabel(event: EventEntry): string {
  const { start, end, dateLabel } = event.data;
  if (!start) return dateLabel ?? 'Date to be announced';
  const startStr = formatDate(start);
  if (!end || formatDate(end) === startStr) return startStr;
  return `${formatDate(start, { month: undefined, year: undefined, day: 'numeric' })} – ${formatDate(end)}`;
}

/** Parts for a calendar-style date badge. */
export function dateBadge(event: EventEntry) {
  const { start } = event.data;
  if (!start) return null;
  return {
    day: formatDate(start, { day: 'numeric', month: undefined, year: undefined }),
    month: formatDate(start, { day: undefined, month: 'short', year: undefined }),
    year: formatDate(start, { day: undefined, month: undefined, year: 'numeric' }),
  };
}

export const formatLabel = {
  online: 'Online',
  'in-person': 'In person',
  hybrid: 'Hybrid',
} as const;
