import { z } from 'astro/zod';

/** Checks a timezone name like "Europe/London" is real. */
const isTimeZone = (tz: string) => {
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

export const workshopSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes only'),
    status: z.enum(['draft', 'open', 'closed', 'past']),
    title: z.string().min(1),
    /** Shorter title for cards and calendars. Leave out to use the title. */
    shortTitle: z.string().min(1).optional(),
    start: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, 'Use the format YYYY-MM-DDTHH:MM, e.g. 2027-01-26T16:00'),
    timezone: z.string().refine(isTimeZone, 'Unknown timezone, use a name like Europe/London'),
    /** Needed for upcoming workshops (calendar end time). Optional for past ones. */
    durationMinutes: z.number().int().positive().optional(),
    format: z.string().min(1).optional(),
    audience: z.string().min(1).optional(),
    /** One or more paragraphs. Leave an empty line between paragraphs. */
    abstract: z.string().min(1),
    takeaways: z.array(z.string().min(1)).min(1),
    whatToBring: z.array(z.string().min(1)).default([]),
    speaker: z.object({
      name: z.string().min(1),
      role: z.string().min(1).optional(),
      company: z.string().min(1).optional(),
      bio: z.string().min(1),
      headshot: z.string().startsWith('/').optional(),
      /** LinkedIn or website. */
      url: z.url().optional(),
      /** Extra links shown under the bio, e.g. [{ label: 'SHE Leads Accelerator', url: 'https://...' }] */
      links: z.array(z.object({ label: z.string().min(1), url: z.url() })).default([]),
    }),
    partner: z
      .object({
        name: z.string().min(1),
        url: z.url(),
        logo: z.string().startsWith('/').optional(),
        /** One or two sentences about the partner, shown in the partner block. */
        description: z.string().min(1).optional(),
      })
      .optional(),
    /** The partner opt-in text next to the checkbox. Needed when the workshop has a partner and is open. */
    consentText: z.string().min(1).optional(),
    recordingNote: z.string().min(1).optional(),
    /**
     * Crowdcast event link (https://www.crowdcast.io/c/...). When set, the page shows
     * a button to Crowdcast's sign-up in place of the registration form, and the session runs on Crowdcast instead of Zoom.
     */
    crowdcastUrl: z.url().startsWith('https://www.crowdcast.io/').optional(),
    zoomType: z.enum(['meeting', 'webinar']).optional(),
    zoomId: z.string().regex(/^\d*$/, 'Zoom IDs are numbers only, without spaces').optional(),
  })
  .refine((w) => !w.zoomId || w.zoomType, { message: 'Set zoomType when zoomId is filled in', path: ['zoomType'] })
  .refine((w) => w.status !== 'open' || w.durationMinutes, {
    message: 'Open workshops need durationMinutes',
    path: ['durationMinutes'],
  })
  .refine((w) => w.status !== 'open' || !w.partner || w.consentText, {
    message: 'Open workshops with a partner need consentText for the opt-in checkbox',
    path: ['consentText'],
  })
  .transform((w) => ({ ...w, shortTitle: w.shortTitle ?? w.title }));

export type WorkshopInput = z.input<typeof workshopSchema>;
export type Workshop = z.output<typeof workshopSchema>;
