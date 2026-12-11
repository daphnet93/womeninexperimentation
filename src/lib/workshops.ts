import { workshops as rawWorkshops } from '../data/workshops';
import { workshopSchema, type Workshop } from './workshop-schema';
import { buildIcsFile, utcStamp } from './ics';
import { site } from '../config';

export type { Workshop };

/** Validate every entry in src/data/workshops.ts, with a readable error if one is wrong. */
function load(): Workshop[] {
  const seen = new Set<string>();
  return rawWorkshops.map((raw, i) => {
    const result = workshopSchema.safeParse(raw);
    if (!result.success) {
      const issues = result.error.issues.map((iss) => `  - ${iss.path.join('.') || '(entry)'}: ${iss.message}`).join('\n');
      throw new Error(`Workshop #${i + 1} (${raw.slug ?? 'no slug'}) in src/data/workshops.ts is not filled in correctly:\n${issues}`);
    }
    if (seen.has(result.data.slug)) throw new Error(`Two workshops use the slug "${result.data.slug}". Slugs must be unique.`);
    seen.add(result.data.slug);
    return result.data;
  });
}

export const allWorkshops = load();

const UK_TZ = 'Europe/London';

/** How far `tz` is ahead of UTC at `date`, in ms. */
function tzOffsetMs(date: Date, tz: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second')) - date.getTime();
}

/** "2027-01-26T16:00" in "Europe/London" → the exact moment as a Date. */
export function zonedToUtc(local: string, tz: string): Date {
  const [datePart, timePart] = local.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  const [hh, mm] = timePart.split(':').map(Number);
  const wallClock = Date.UTC(y, m - 1, d, hh, mm);
  let guess = wallClock;
  // Two passes settle the offset around daylight-saving changes.
  for (let i = 0; i < 2; i++) guess = wallClock - tzOffsetMs(new Date(guess), tz);
  return new Date(guess);
}

export const startOf = (w: Workshop) => zonedToUtc(w.start, w.timezone);
/** End time. Workshops without a duration count as one hour, only for deciding when they're past. */
export const endOf = (w: Workshop) => new Date(startOf(w).getTime() + (w.durationMinutes ?? 60) * 60_000);

/** Past when marked past, or once the session has ended. */
export const isPast = (w: Workshop, now = new Date()) => w.status === 'past' || endOf(w).getTime() < now.getTime();

/** The form is shown only for open workshops that haven't happened yet. */
export const canRegister = (w: Workshop, now = new Date()) => w.status === 'open' && !isPast(w, now);

export function getListedWorkshops(now = new Date()) {
  const listed = allWorkshops.filter((w) => w.status !== 'draft');
  return {
    upcoming: listed.filter((w) => !isPast(w, now)).sort((a, b) => startOf(a).getTime() - startOf(b).getTime()),
    past: listed.filter((w) => isPast(w, now)).sort((a, b) => startOf(b).getTime() - startOf(a).getTime()),
  };
}

export const workshopUrl = (w: Workshop) => `${site.url}/workshops/${w.slug}/`;

/** The abstract split into paragraphs (on empty lines). */
export const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

/** "Senior Data Scientist, Atlassian", or whichever part is filled in. */
export const speakerLine = (w: Workshop) => [w.speaker.role, w.speaker.company].filter(Boolean).join(', ');

/** "Tuesday 26 January 2027" in UK time. */
export const ukDateLabel = (w: Workshop) =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: UK_TZ }).format(
    startOf(w),
  );

/** "16:00-17:00 GMT" (or BST in summer). Only the start time when there's no duration. */
export function ukTimeLabel(w: Workshop) {
  const time = (d: Date) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: UK_TZ }).format(d);
  const zone =
    new Intl.DateTimeFormat('en-GB', { timeZone: UK_TZ, timeZoneName: 'short' })
      .formatToParts(startOf(w))
      .find((p) => p.type === 'timeZoneName')?.value ?? 'UK';
  if (!w.durationMinutes) return `${time(startOf(w))} ${zone}`;
  return `${time(startOf(w))}–${time(endOf(w))} ${zone}`;
}

/** Short badge parts, e.g. { day: '26', month: 'Jan' } in UK time. */
export function dateBadge(w: Workshop) {
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { ...o, timeZone: UK_TZ }).format(startOf(w));
  return { day: fmt({ day: 'numeric' }), month: fmt({ month: 'short' }) };
}

function calendarDescription(w: Workshop) {
  return `${w.abstract}\n\nYour personal Zoom join link will arrive by email from Zoom before the session.\n\nWorkshop page: ${workshopUrl(w)}`;
}

export function googleCalendarUrl(w: Workshop) {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${w.shortTitle} (Women in Experimentation workshop)`,
    dates: `${utcStamp(startOf(w))}/${utcStamp(endOf(w))}`,
    details: calendarDescription(w),
    location: workshopUrl(w),
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function workshopIcs(w: Workshop) {
  return buildIcsFile({
    uid: `workshop-${w.slug}`,
    title: `${w.shortTitle} (Women in Experimentation workshop)`,
    description: calendarDescription(w),
    location: workshopUrl(w),
    url: workshopUrl(w),
    start: startOf(w),
    end: endOf(w),
  });
}
