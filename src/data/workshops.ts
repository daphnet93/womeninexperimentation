/**
 * WORKSHOPS
 * ---------
 * Every workshop lives in this one list. To add next month's session, copy the
 * whole block between { and }, (including the comma after it), paste it below the
 * last one, and change the details. The page appears at /workshops/<slug>/.
 *
 * status:
 *   'draft'  - page exists for previewing, but is hidden from lists and search engines, no form
 *   'open'   - listed, registration form shown
 *   'closed' - listed, form replaced by "registration is closed"
 *   'past'   - listed under past workshops (sessions also count as past once their end time has passed)
 *
 * Images: put headshots in public/workshops/speakers/ and partner logos in public/workshops/partners/,
 * then set headshot: '/workshops/speakers/name.jpg' or logo: '/workshops/partners/convert.svg'.
 * Leave them out to show a placeholder.
 *
 * Text goes between quotes. If the text itself contains an apostrophe (don't, agent's),
 * use double quotes around it: "Please don't...". Otherwise single quotes are fine.
 *
 * If something is filled in wrong, the build stops with a message saying which field,
 * and the live site stays as it was.
 */

import type { WorkshopInput } from '../lib/workshop-schema';

export const workshops: WorkshopInput[] = [
  {
    slug: 'scaling-tests-to-ai-agents',
    status: 'open',
    title: 'AI and Experimentation from a Data Science Perspective: From Scaling Tests to Working with Agents',
    shortTitle: 'From Scaling Tests to Working with AI Agents',

    // Local start time in the timezone below, as YYYY-MM-DDTHH:MM
    start: '2027-01-26T16:00',
    timezone: 'Europe/London',
    durationMinutes: 60,

    format: 'Remote. A talk, then a hands-on activity in small groups on FigJam, then Q&A.',
    audience: 'Experimentation practitioners, data scientists, analysts and product managers.',

    abstract:
      "Elektra will show you how experimentation scales when it moves from a small central data science team to the product and engineering teams who build the features, and how AI agents change that same lifecycle.\n\nYou'll learn which decisions should stay with people, how to turn a decision rule into a check an agent must pass, and how to judge how much autonomy an automated step has earned. Then you'll try it yourself: in small groups you review an agent's work on a fictional experiment and design the quality check it has to pass.",

    takeaways: [
      'A view of how each stage of the experiment lifecycle changes when agents support it.',
      'A clear sense of which calls stay with people, and why.',
      'A method for turning a decision rule into a check an agent must pass.',
      'A way to decide how much autonomy an automated step has earned.',
    ],

    agenda: [
      { title: 'Welcome and a live poll' },
      {
        title: 'Scaling experimentation',
        detail: 'How testing moved from a central data science team to the teams who build the features.',
      },
      {
        title: 'Where AI agents fit',
        detail: 'How agents change each stage of the experiment lifecycle, and which calls stay with people.',
      },
      {
        title: 'Hands-on in small groups',
        detail: "Review an agent's first pass on a fictional experiment, add context and design the quality gate it has to pass.",
      },
      { title: 'Your questions', detail: 'Open Q&A with Elektra.' },
    ],

    whatToBring: [
      'A free ChatGPT or Claude account for the activity',
      'Your camera and mic on for the group work, if you can',
      "Please don't enter sensitive, customer or confidential data into any AI assistant during the session. All materials use a fictional scenario.",
    ],

    speaker: {
      name: 'Elektra Neocleous',
      role: 'Senior Data Scientist, Growth Data Science',
      company: 'Atlassian',
      bio: 'Elektra works on scaling experimentation, and on where AI agents fit into it. She helped move experimentation at Atlassian from a small central data science team to the product and engineering teams who build the features, including the self-serve platform, metric library and training that made that shift work.',
      headshot: '/workshops/speakers/elektra-neocleous.webp',
    },

    partner: {
      name: 'Convert',
      url: 'https://www.convert.com',
      logo: '/workshops/partners/convert.png',
      description: 'Convert is also the partner behind our annual summit.',
    },

    // Shown next to the opt-in checkbox and saved word-for-word with each registration.
    // Temporary until Convert confirms its wording.
    consentText: 'Yes, send me resources and updates from Convert, our session partner. You can unsubscribe at any time.',

    recordingNote: "This session is recorded. The replay goes to everyone who registers, so sign up even if you can't make it live.",

    // Zoom: fill these in once the Zoom session exists ('meeting' or 'webinar', and its ID).
    // zoomType: 'meeting',
    // zoomId: '',
  },

  // ---------------------------------------------------------------------------
  // Past workshops. Only the basics are needed: no agenda, partner or form.
  // ---------------------------------------------------------------------------
  {
    slug: 'buy-in-up-to-c-level',
    status: 'past',
    title: 'How to get buy-in up to the C-level',
    start: '2026-11-25T17:00',
    timezone: 'Europe/Amsterdam',

    abstract:
      'AI is taking over more of the doing. What makes you valuable now is your judgement about what to bet on, and whether you can get other people to back it, title or no title.',

    takeaways: [
      'Map the stakeholders who actually matter and prioritise who to focus on',
      'Get taken seriously, from your own team all the way to the CEO, without it turning into a fight',
      'Structure your message so your ideas get heard and your work gets credited',
    ],

    speaker: {
      name: 'Ioana Iordache',
      url: 'https://www.linkedin.com/in/ioanaiordache/',
      bio: 'Ioana led product and growth for over a decade at Blinkist, Blacklane, Montblanc and Kia, sometimes with the title and often without. She now runs SHE Leads Accelerator and teaches the influence method she built in high-stakes roles.',
      links: [{ label: 'SHE Leads Accelerator', url: 'https://maven.com/ioana-iordache/she-leads-accelerator' }],
    },
  },
  {
    slug: 'experiment-your-way-to-promotion',
    status: 'past',
    title: 'Experiment your way to promotion',
    start: '2026-12-01T12:00',
    timezone: 'Europe/Amsterdam',

    audience:
      "Mid-to-senior folks who've heard \"not yet\", or who've just stepped up and want the next move to feel less like a coin flip.",

    abstract: `You'd never ship a green button without a hypothesis. So why are you running your career on gut feel and hope?

Promotion decisions don't come round often, so your career is the lowest-traffic site you'll ever optimise. That makes a solid plan even more important.`,

    takeaways: [
      "Which parts of your work the decision-makers aren't seeing (yet)",
      'What your own promotion experimentation plan looks like',
      'How to finally answer "why not me?"',
    ],

    speaker: {
      name: 'Parveen Downer',
      url: 'https://www.linkedin.com/in/parveendowner/',
      bio: 'Parveen spent seven years in product management before becoming a career coach, and she treats promotions the way we treat experiments.',
      links: [{ label: "Parveen's website", url: 'https://www.consultwithparveen.com/links/' }],
    },
  },
];
