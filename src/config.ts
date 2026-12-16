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
  newsletterSubscribers: '1,200+',
  summitParticipants: '1,000+',
  /** The representation goal for women on stages and podcasts */
  speakerGoal: '30%+',
};

/** Awards shown in the hero. */
export const awards = ['Experimentation Culture Award', 'Experimentation Elite Community Award'];

/** All the important links. */
export const links = {
  /** Application form to join the Slack community (women and non-binary people) */
  joinSlack:
    'https://docs.google.com/forms/d/e/1FAIpQLSeycdbuIQjNsT9LKyCDqPqYgHRHa5_Hu7DGgXErhdvZAwIeLA/viewform',
  newsletter: 'https://womeninexperimentation.substack.com/',
  newsletterEmbed: 'https://womeninexperimentation.substack.com/embed',
  /** The old Airtable list. Only used while the website has no speaker data yet. */
  speakerList: 'https://airtable.com/appZmpy6Z73aEjIQr/shrddaTHSkA46Gl1m',
  /**
   * The Google Form speakers fill in to join or update their profile.
   * Paste the form's link (Send -> link icon) between the quotes. While it's empty, the email link below is used.
   */
  speakerForm: 'https://docs.google.com/forms/d/e/1FAIpQLSfXUZ_-xCoi5QJtTMBMOaqlwLZ8OpIN9iYL_iLEXv5taEG5rA/viewform',
  /** Where women can ask to be added to the speaker list (used until speakerForm is filled in) */
  joinSpeakerList:
    "mailto:hello@daphnetideman.com?subject=Join%20the%20WiE%20Speaker%20List&body=Hi%2C%20%0A%0AI'd%20like%20to%20join%20the%20WiE%20speaker%20list.%20%0A%0AThanks!",
  /** Email address for sponsorship and other questions */
  email: 'hello@daphnetideman.com',
  /** Sponsorship enquiry: opens an email with the subject filled in */
  sponsor: 'mailto:hello@daphnetideman.com?subject=Sponsoring%20Women%20in%20Experimentation',
};

/**
 * Member quotes shown in "What our members say".
 * Copied from our Testimonial.to wall. Add new ones in the same format.
 * `highlight` lists the parts of the quote shown in bold. Copy them exactly from the quote.
 */
export const testimonials = [
  {
    quote:
      "I found WiE through my former coworker and I've been grateful ever since. It's become an amazing space to connect with other women working in CRO around the world, something I couldn't find in my local network. Thanks to WiE, I've also met fellow Spanish speakers and international professionals, which has helped me expand my network, deepen my knowledge, and always have someone reliable to turn to with questions.",
    highlight: [
      "It's become an amazing space to connect with other women working in CRO around the world",
      'always have someone reliable to turn to with questions',
    ],
    name: 'Lizette Campechano',
    role: 'Senior Analyst, Speero',
  },
  {
    quote:
      'Following influencing names on LinkedIn led to finding Women in Experimentation and other great people within this amazing community. I have been and am still learning so much from everyone. The annual summit has become my "CRO Coachella" that I look forward to and mark my calendar right after one ends.',
    highlight: ['I have been and am still learning so much from everyone', 'my "CRO Coachella"'],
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

/** Main menu. Every item is its own page, so the menu never jumps around the homepage. */
export const nav = [
  { label: 'Workshops', href: '/workshops/' },
  { label: 'Events', href: '/events/' },
  { label: 'Speakers', href: '/speakers/' },
  { label: 'Newsletter', href: '/newsletter/' },
  { label: 'About', href: '/about/' },
];

/** Link to join or update the speaker list: the Google Form once it's filled in above, otherwise email. */
export const speakerFormHref = links.speakerForm || links.joinSpeakerList;
