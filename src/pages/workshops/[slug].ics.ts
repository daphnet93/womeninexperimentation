import type { APIRoute, GetStaticPaths } from 'astro';
import { allWorkshops, workshopIcs, isPast, type Workshop } from '../../lib/workshops';

export const getStaticPaths = (() =>
  allWorkshops
    .filter((w) => w.status !== 'draft' && !isPast(w))
    .map((workshop) => ({ params: { slug: workshop.slug }, props: { workshop } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ workshop: Workshop }> = ({ props }) =>
  new Response(workshopIcs(props.workshop), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
