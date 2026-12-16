/** Types for speakers-core.mjs, so the Astro site can import its option lists. */
export declare const OPTIONS: {
  expertise: string[];
  industries: string[];
  formats: string[];
  levels: string[];
  availability: string[];
};
export declare function buildSpeakers(sheets: {
  form: string[][];
  older?: string[][];
  hidden?: string[][];
}): { speakers: unknown[]; photos: { slug: string; driveId: string }[]; skipped: string[] };
