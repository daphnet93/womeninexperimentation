import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * EVENTS
 * Every Markdown file in src/content/events/ becomes a page at /events/<file-name>/.
 * Files that start with an underscore (like _TEMPLATE.md) are ignored.
 * See src/content/events/_TEMPLATE.md for every available field.
 */
const events = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/events' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** One or two sentences, used on cards and for search engines / link previews. */
      summary: z.string(),
      /** Start date and time, e.g. 2026-06-18T15:00:00+02:00. Leave out if the date is not set yet. */
      start: z.coerce.date().optional(),
      end: z.coerce.date().optional(),
      /** Shown instead of a date when `start` is empty, e.g. "Date TBD · 2026". */
      dateLabel: z.string().optional(),
      /** The time as you want it shown, e.g. "15:00-18:00 CET". Leave out for all-day or date-only events. */
      time: z.string().optional(),
      /** Leave out when you don't know (for old events). */
      format: z.enum(['online', 'in-person', 'hybrid']).optional(),
      /** City / venue, or "Online". */
      location: z.string().optional(),
      price: z.string().optional(),
      /** Type of event, shown as a small label, e.g. "Summit", "Meetup", "Workshop". */
      type: z.string().default('Event'),
      /** Registration link (Luma, Eventbrite, Typeform, Zoom...). */
      registrationUrl: z.url().optional(),
      registrationLabel: z.string().default('Register'),
      /** Partners or hosts, e.g. ["Convert"]. */
      partners: z.array(z.string()).default([]),
      image: image().optional(),
      imageAlt: z.string().default(''),
      speakers: z
        .array(
          z.object({
            name: z.string(),
            title: z.string().optional(),
            url: z.url().optional(),
          }),
        )
        .default([]),
      /** Set to true once an undated event has happened, so it moves to "Past events". Dated events move by themselves. */
      past: z.boolean().default(false),
      /** Featured events are listed first among upcoming events. */
      featured: z.boolean().default(false),
      /** Set to true to hide an event from the site without deleting it. */
      draft: z.boolean().default(false),
    }),
});

export const collections = { events };
