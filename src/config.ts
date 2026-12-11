/**
 * SITE SETTINGS
 * -------------
 * The links and numbers that appear in several places on the website live here,
 * so you only have to change them once.
 *
 * Editing tip: only change the text between the quotes. Keep the commas.
 * If something breaks, Cloudflare keeps the last working version live.
 */

export const site = {
  name: 'Women in Experimentation',
  shortName: 'WiE',
  description:
    'An award-winning, non-profit community led by and for women in experimentation, CRO, growth and personalization. 1,700+ members, monthly workshops and a speaker list for events and podcasts.',
  url: 'https://www.womeninexperimentation.com',
};

/** Numbers shown around the site. Update these as the community grows. */
export const stats = {
  members: '1,700+',
  newsletterSubscribers: 'nearly 1,000',
  summitParticipants: '1,000+',
  /** The representation goal */
  speakerGoal: '30%',
};

/** Awards shown in the hero. */
export const awards = ['Experimentation Culture Award', 'Experimentation Elite Community Award'];

/** All the important links. */
export const links = {
  /** Application form to join the women-only Slack community */
  joinSlack:
    'https://docs.google.com/forms/d/e/1FAIpQLSeycdbuIQjNsT9LKyCDqPqYgHRHa5_Hu7DGgXErhdvZAwIeLA/viewform',
  newsletter: 'https://womeninexperimentation.substack.com/',
  newsletterEmbed: 'https://womeninexperimentation.substack.com/embed',
  /** Public Airtable view of the speaker list */
  speakerList: 'https://airtable.com/appZmpy6Z73aEjIQr/shrddaTHSkA46Gl1m',
  /** Where women can ask to be added to the speaker list */
  joinSpeakerList:
    "mailto:hello@daphnetideman.com?subject=Join%20the%20WiE%20Speaker%20List&body=Hi%2C%20%0A%0AI'd%20like%20to%20join%20the%20WiE%20speaker%20list.%20%0A%0AThanks!",
  /**
   * Personal Brand cohort sign-up.
   * TODO: replace with the real checkout / sign-up link (e.g. Stripe, Lemon Squeezy, Luma or a Typeform).
   */
  personalBrandSignup:
    'mailto:hello@daphnetideman.com?subject=Personal%20Brand%20cohort&body=Hi%2C%0A%0AI%27d%20like%20to%20join%20the%20next%20Personal%20Brand%20cohort.%0A%0AThanks!',
  /** Sponsorship enquiry form */
  sponsor: 'https://docs.google.com/forms/d/16OCkv1ipVQ0cfELc53-9T56Ei1u9_yhWK_i3jOZyiOU/viewform',
};

/**
 * Member quotes shown in "What our members say".
 * Copied from our Testimonial.to wall. Add new ones in the same format.
 */
export const testimonials = [
  {
    quote:
      "I found WiE through my former coworker and I've been grateful ever since. It's become an amazing space to connect with other women working in CRO around the world, something I couldn't find in my local network. Thanks to WiE, I've also met fellow Spanish speakers and international professionals, which has helped me expand my network, deepen my knowledge, and always have someone reliable to turn to with questions.",
    name: 'Lizette Campechano',
    role: 'Senior Analyst, Speero',
  },
  {
    quote:
      'Following influencing names on LinkedIn led to finding Women in Experimentation and other great people within this amazing community. I have been and am still learning so much from everyone. The annual summit has become my "CRO Coachella" that I look forward to and mark my calendar right after one ends.',
    name: 'Müge Lübic Hedegård',
    role: 'Senior CRO Specialist, BESTSELLER - JACK&JONES',
  },
];

const people = {
  daphne: { name: 'Daphne Tideman', linkedin: 'https://uk.linkedin.com/in/daphnetideman' },
  lucia: { name: 'Lucia van den Brink', linkedin: 'https://nl.linkedin.com/in/luciavandenbrink' },
  marcella: { name: 'Marcella Sullivan', linkedin: 'https://uk.linkedin.com/in/marcella-sullivan-474222280' },
};

/** Who started Women in Experimentation. */
export const founders = [people.daphne, people.lucia];

/** Who runs Women in Experimentation today. */
export const team = [people.daphne, people.marcella];

/** Main menu. */
export const nav = [
  { label: 'Community', href: '/#community' },
  { label: 'Workshops', href: '/workshops/' },
  { label: 'Events', href: '/events/' },
  { label: 'Speakers', href: '/#speakers' },
  { label: 'Personal Brand', href: '/personal-brand/' },
  { label: 'About', href: '/#about' },
];
