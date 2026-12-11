---
# ─────────────────────────────────────────────────────────────────────────────
# HOW TO ADD AN EVENT
# 1. Copy this file and give it a new name, e.g. "2027-03-london-meetup.md".
#    The file name becomes the web address: /events/2027-03-london-meetup/
#    (use lowercase letters, numbers and dashes only).
# 2. Fill in the fields below. Lines starting with # are notes and are ignored.
# 3. Write the event description below the second line of dashes (---).
# 4. Save / commit. The site rebuilds automatically in about a minute.
#
# Files starting with an underscore (like this one) never show on the site.
# ─────────────────────────────────────────────────────────────────────────────

title: 'Event name'
summary: 'One or two sentences. Shown on event cards and in link previews.'

# Date. Either a date (2027-03-12) or a date + time + timezone offset
# (2027-03-12T18:30:00+01:00). The event moves to "Past events" after this date.
start: 2027-03-12T18:30:00+01:00
end: 2027-03-12T21:00:00+01:00   # optional

# How the time is shown on the page (optional).
time: '18:30–21:00 CET'

# No date yet? Remove `start` and `end` above and use this instead:
# dateLabel: 'Date TBD · 2027'

type: 'Meetup'              # Summit, Meetup, Workshop, Webinar, Cohort...
format: 'in-person'         # online, in-person or hybrid
location: 'London, UK'      # or 'Online'
price: 'Free'

registrationUrl: 'https://lu.ma/your-event'   # Luma, Eventbrite, Typeform, Zoom...
registrationLabel: 'Register'

partners: []                # e.g. ['Convert']

# Optional cover image. Put the image in src/assets/events/ first.
# image: '../../assets/events/your-image.jpg'
# imageAlt: 'Describe the image for people using screen readers'

# Optional speakers.
speakers:
  - name: 'Speaker Name'
    title: 'Role, Company'
    url: 'https://www.linkedin.com/in/speaker'

featured: false   # true = listed first among upcoming events
past: false       # set to true once an event WITHOUT a date has happened
draft: false      # true = hidden from the site
---

Write the event description here. You can use **bold**, _italics_, [links](https://example.com) and lists:

- Agenda item one
- Agenda item two
