import type { EventEntry } from './events';
import { site } from '../config';

const pad = (n: number) => String(n).padStart(2, '0');
/** 20270126T160000Z */
export const utcStamp = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
const dateStamp = (d: Date) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
const escape = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

/** Long lines must be folded at 75 octets (RFC 5545); 60 characters leaves room for multi-byte characters. */
const fold = (line: string) => {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 60) {
    out.push(rest.slice(0, 60));
    rest = ' ' + rest.slice(60);
  }
  out.push(rest);
  return out.join('\r\n');
};

export interface CalendarItem {
  uid: string;
  title: string;
  description: string;
  location: string;
  url: string;
  start: Date;
  end: Date;
  /** All-day events ignore the time of day. */
  allDay?: boolean;
}

/** Build a single-event .ics calendar file. */
export function buildIcsFile(item: CalendarItem): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Women in Experimentation//Events//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${item.uid}@womeninexperimentation.com`,
    `DTSTAMP:${utcStamp(new Date())}`,
    item.allDay ? `DTSTART;VALUE=DATE:${dateStamp(item.start)}` : `DTSTART:${utcStamp(item.start)}`,
    item.allDay ? `DTEND;VALUE=DATE:${dateStamp(item.end)}` : `DTEND:${utcStamp(item.end)}`,
    `SUMMARY:${escape(item.title)}`,
    `DESCRIPTION:${escape(item.description)}`,
    `LOCATION:${escape(item.location)}`,
    `URL:${item.url}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

/** Build an .ics calendar file for an event that has a start date. */
export function buildIcs(event: EventEntry): string {
  const { title, summary, start, end, time, location, registrationUrl } = event.data;
  if (!start) throw new Error(`Event ${event.id} has no start date`);
  const url = `${site.url}/events/${event.id}/`;
  // Events with a display time are timed events; others are all-day.
  const timed = Boolean(time);
  return buildIcsFile({
    uid: event.id,
    title,
    description: `${summary}\n\n${registrationUrl ?? url}`,
    location: location ?? url,
    url,
    start,
    end: timed
      ? (end ?? new Date(start.getTime() + 2 * 60 * 60 * 1000))
      : new Date((end ?? start).getTime() + 24 * 60 * 60 * 1000),
    allDay: !timed,
  });
}
