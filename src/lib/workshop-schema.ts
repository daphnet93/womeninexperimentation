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
    shortTitle: z.string().min(1),
    start: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, 'Use the format YYYY-MM-DDTHH:MM, e.g. 2027-01-26T16:00'),
    timezone: z.string().refine(isTimeZone, 'Unknown timezone, use a name like Europe/London'),
    durationMinutes: z.number().int().positive(),
    format: z.string().min(1),
    audience: z.string().min(1),
    abstract: z.string().min(1),
    takeaways: z.array(z.string().min(1)).min(1),
    runningOrder: z.array(z.object({ time: z.string().min(1), item: z.string().min(1) })).min(1),
    whatToBring: z.array(z.string().min(1)).default([]),
    speaker: z.object({
      name: z.string().min(1),
      role: z.string().min(1),
      company: z.string().min(1),
      bio: z.string().min(1),
      headshot: z.string().startsWith('/').optional(),
    }),
    partner: z.object({
      name: z.string().min(1),
      url: z.url(),
      logo: z.string().startsWith('/').optional(),
    }),
    consentText: z.string().min(1),
    recordingNote: z.string().min(1),
    zoomType: z.enum(['meeting', 'webinar']).optional(),
    zoomId: z.string().regex(/^\d*$/, 'Zoom IDs are numbers only, without spaces').optional(),
  })
  .refine((w) => !w.zoomId || w.zoomType, { message: 'Set zoomType when zoomId is filled in', path: ['zoomType'] });

export type WorkshopInput = z.input<typeof workshopSchema>;
export type Workshop = z.output<typeof workshopSchema>;
