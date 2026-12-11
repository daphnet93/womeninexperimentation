import type { EventEntry } from './events';
import { site } from '../config';

const pad = (n: number) => String(n).padStart(2, '0');
const utcStamp = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
const dateStamp = (d: Date) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
const escape = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

/** Build an .ics calendar file for an event that has a start date. */
export function buildIcs(event: EventEntry): string {
  const { title, summary, start, end, time, location, registrationUrl } = event.data;
  if (!start) throw new Error(`Event ${event.id} has no start date`);
  const url = `${site.url}/events/${event.id}/`;
  // Events with a display time are timed events; others are all-day.
  const timed = Boolean(time);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Women in Experimentation//Events//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.id}@womeninexperimentation.com`,
    `DTSTAMP:${utcStamp(new Date())}`,
    timed ? `DTSTART:${utcStamp(start)}` : `DTSTART;VALUE=DATE:${dateStamp(start)}`,
    timed
      ? `DTEND:${utcStamp(end ?? new Date(start.getTime() + 2 * 60 * 60 * 1000))}`
      : `DTEND;VALUE=DATE:${dateStamp(new Date((end ?? start).getTime() + 24 * 60 * 60 * 1000))}`,
    `SUMMARY:${escape(title)}`,
    `DESCRIPTION:${escape(`${summary}\n\n${registrationUrl ?? url}`)}`,
    `LOCATION:${escape(location)}`,
    `URL:${url}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n') + '\r\n';
}
