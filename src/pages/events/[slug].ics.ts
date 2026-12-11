import type { APIRoute, GetStaticPaths } from 'astro';
import { getEvents, type EventEntry } from '../../lib/events';
import { buildIcs } from '../../lib/ics';

export const getStaticPaths = (async () => {
  const { all } = await getEvents();
  return all.filter((e) => e.data.start).map((event) => ({ params: { slug: event.id }, props: { event } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ event: EventEntry }> = ({ props }) =>
  new Response(buildIcs(props.event), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
