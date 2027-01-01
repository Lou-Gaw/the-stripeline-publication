// Site-wide content from the official blueprint, scoped to Xavier University – Ateneo de Cagayan.
// Values wrapped in [DEMO PREVIEW ...] or [CLIENT ...] should be confirmed before final launch.
module.exports = {
  publicationName: 'The Stripeline',
  intro:
    'Stories. Voices. Perspective — Official Student Publication of Xavier University – Ateneo de Cagayan College of Arts and Sciences. [DEMO PREVIEW — REPLACE BEFORE PUBLISHING]',

  contact: {
    phone: 'Room 214, 2F, STC Building, XU–Ateneo de Cagayan, Corrales Ave, Cagayan de Oro',
    email: 'thestripelinepublication@gmail.com',
    emailNote: '[CONFIRM: replace thestripeline@gmail.com?]',
    emailHref: 'mailto:thestripelinepublication@gmail.com',
    instagramHandle: 'thestripeline',
    instagramUrl: 'https://instagram.com/thestripeline',
    facebookName: 'The Stripeline Publication',
    facebookUrl: 'https://facebook.com'
  },

  // Blueprint nav order (pages 2–7)
  nav: [
    { label: 'News', href: '/news' },
    { label: 'Feature', href: '/feature' },
    { label: 'Sports', href: '/sports' },
    { label: 'Opinion', href: '/opinion' },
    { label: 'Literary', href: '/literary' },
    { label: 'Multimedia', href: '/multimedia' },
    { label: 'About Us', href: '/about' }
  ],

  // Blueprint footer "Menu" column
  footerMenu: [
    { label: 'News', href: '/news' },
    { label: 'Feature', href: '/feature' },
    { label: 'Sports', href: '/sports' },
    { label: 'Multimedia', href: '/multimedia' },
    { label: 'About Us', href: '/about' }
  ],

  about:
    'The Stripeline Publication is the official student publication of the College of Arts and Sciences at Xavier University – Ateneo de Cagayan. Operating from Room 214, 2F, STC Building on Corrales Avenue, Cagayan de Oro, we chronicle campus governance, student organizations, culture, and community perspectives. [DEMO PREVIEW — REPLACE BEFORE PUBLISHING]',

  // Official Editorial Board Roster (fallback if DB table is empty)
  editorialBoard: [
    { position: 'Editor-in-Chief', name: 'Marlon S. Taneo', initials: 'MT', photo: null },
    { position: 'Associate Editor', name: 'Lee Vincent T. Pardilla', initials: 'LP', photo: null },
    { position: 'Managing Editor', name: 'Lebron James L. Ipan', initials: 'LI', photo: null },
    { position: 'Executive Editor', name: 'Micha Biel A. Llanderal', initials: 'ML', photo: null },
    { position: 'News Editor', name: 'Rebecca M. Atad', initials: 'RA', photo: null },
    { position: 'Feature Editor', name: 'Rhianna O. Jaquilmac', initials: 'RJ', photo: null },
    { position: 'Sports Editor', name: 'Jillian Unson', initials: 'JU', photo: null },
    { position: 'Literary Editor', name: 'Mark Baz', initials: 'MB', photo: null },
    { position: 'Opinion Editor', name: 'Jade Jabonga', initials: 'JJ', photo: null },
    { position: 'Sci-Tech Editor', name: 'Anjeloumari Hora', initials: 'AH', photo: null },
    { position: 'Editorial Editor', name: 'Justine Pomarin', initials: 'JP', photo: null },
    { position: 'Photography Head', name: 'Ma. Kassandra D. Daulong', initials: 'MD', photo: null },
    { position: 'Social Media Manager', name: 'Shantal M. Bucane', initials: 'SB', photo: null },
    { position: 'Media Head', name: 'Edmar Lance', initials: 'EL', photo: null },
    { position: 'Finance Officer', name: 'Lei Andrea Samantha S. Antiola', initials: 'LA', photo: null },
    { position: 'Creative Head', name: 'Dianne Bacal', initials: 'DB', photo: null }
  ],

  sections: ['news', 'feature', 'sports', 'opinion', 'literary']
};
