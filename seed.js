const bcrypt = require('bcryptjs');
const slugify = require('slugify');
const db = require('./database');

console.log('Starting Stripeline Publication database seeder (XU–Ateneo de Cagayan Demo Data)...');

// Clean existing data in proper foreign key order
db.exec(`
  DELETE FROM media;
  DELETE FROM articles;
  DELETE FROM events;
  DELETE FROM categories;
  DELETE FROM users;
  DELETE FROM editorial_board;
  DELETE FROM sqlite_sequence WHERE name IN ('media', 'articles', 'events', 'categories', 'users', 'editorial_board');
`);

// Insert Users
const insertUser = db.prepare(`
  INSERT INTO users (username, password_hash, display_name, role)
  VALUES (?, ?, ?, ?)
`);
const passwordHash = bcrypt.hashSync('stripeline2024', 10);
insertUser.run('admin', passwordHash, 'Editor-in-Chief (XU CAS)', 'admin');
const reporterUser = insertUser.run('reporter', passwordHash, 'CAS Newsroom Staff', 'reporter');

// Insert the 5 Blueprint Sections
const insertCategory = db.prepare(`
  INSERT INTO categories (name, slug, color, sort_order)
  VALUES (?, ?, ?, ?)
`);
const categoriesData = [
  { name: 'News', slug: 'news', color: '#890F0F', sort_order: 1 },
  { name: 'Feature', slug: 'feature', color: '#890F0F', sort_order: 2 },
  { name: 'Sports', slug: 'sports', color: '#890F0F', sort_order: 3 },
  { name: 'Opinion', slug: 'opinion', color: '#890F0F', sort_order: 4 },
  { name: 'Literary', slug: 'literary', color: '#890F0F', sort_order: 5 }
];

const categoryMap = {};
for (const cat of categoriesData) {
  const result = insertCategory.run(cat.name, cat.slug, cat.color, cat.sort_order);
  categoryMap[cat.slug] = result.lastInsertRowid;
}

// Insert Event / Category groupings scoped strictly to XU–Ateneo de Cagayan
const insertEvent = db.prepare(`
  INSERT INTO events (name, slug, category_id, description, cover_image, sort_order)
  VALUES (?, ?, ?, ?, ?, ?)
`);

const eventsData = [
  { name: 'TXC', slug: 'txc', categorySlug: 'news', description: '[DEMO PREVIEW] Xavier University campus festivities, student assemblies, and cross-college coverage.', cover: '/images/demo-news.svg', sort_order: 1 },
  { name: 'CASS Events', slug: 'cass-events', categorySlug: 'news', description: '[DEMO PREVIEW] College of Arts and Sciences Student Council (CASS) assemblies, resolutions, and org updates.', cover: '/images/demo-news.svg', sort_order: 2 },
  { name: 'GAOT', slug: 'gaot', categorySlug: 'news', description: '[DEMO PREVIEW] General Assembly and Organizational Transitions across XU–Ateneo CAS student orgs.', cover: '/images/demo-news.svg', sort_order: 3 },
  { name: 'STC & Campus Briefs', slug: 'stc-campus-briefs', categorySlug: 'news', description: '[DEMO PREVIEW] Official XU announcements, STC Building updates, and Main Library advisories.', cover: '/images/demo-news.svg', sort_order: 4 },

  { name: 'CAS Org Spotlights', slug: 'cas-org-spotlights', categorySlug: 'feature', description: '[DEMO PREVIEW] Profiles of student organizations, academic societies, and Room 214 newsroom life.', cover: '/images/demo-feature.svg', sort_order: 1 },
  { name: 'Research & Journals', slug: 'research-journals', categorySlug: 'feature', description: '[DEMO PREVIEW] CAS undergraduate colloquia, Kinaadman-inspired campus scholarship, and fieldwork.', cover: '/images/demo-feature.svg', sort_order: 2 },
  { name: 'XU Culture & Arts', slug: 'xu-culture-arts', categorySlug: 'feature', description: '[DEMO PREVIEW] Ateneo Theatre Guild, campus music, and cultural showcases at the Little Theater.', cover: '/images/demo-feature.svg', sort_order: 3 },
  { name: 'Special Reports', slug: 'special-reports', categorySlug: 'feature', description: '[DEMO PREVIEW] Deep-dive reporting on student welfare and campus sustainability at XU–Ateneo.', cover: '/images/demo-feature.svg', sort_order: 4 },

  { name: 'XU Intramurals', slug: 'xu-intramurals', categorySlug: 'sports', description: '[DEMO PREVIEW] CAS Tigers standings, game recaps, and track-and-field highlights at XU.', cover: '/images/demo-sports.svg', sort_order: 1 },
  { name: 'Crusaders & Varsity', slug: 'crusaders-varsity', categorySlug: 'sports', description: '[DEMO PREVIEW] Xavier Ateneo varsity updates and regional collegiate tournaments.', cover: '/images/demo-sports.svg', sort_order: 2 },
  { name: 'CAS Athletics', slug: 'cass-athletics', categorySlug: 'sports', description: '[DEMO PREVIEW] Departmental leagues and student-athlete spotlights in CAS.', cover: '/images/demo-sports.svg', sort_order: 3 },
  { name: 'Mind Games & Esports', slug: 'mind-games-esports', categorySlug: 'sports', description: '[DEMO PREVIEW] XU Chess Club and collegiate esports brackets.', cover: '/images/demo-sports.svg', sort_order: 4 },

  { name: 'Editorial', slug: 'editorial', categorySlug: 'opinion', description: '[DEMO PREVIEW] Official stances of The Stripeline Editorial Board on XU–Ateneo campus issues.', cover: '/images/demo-opinion.svg', sort_order: 1 },
  { name: 'Columns', slug: 'columns', categorySlug: 'opinion', description: '[DEMO PREVIEW] Student commentary from CAS columnists on campus life and governance.', cover: '/images/demo-opinion.svg', sort_order: 2 },
  { name: 'Campus Voices', slug: 'campus-voices', categorySlug: 'opinion', description: '[DEMO PREVIEW] Perspectives from CAS students, faculty, and alumni.', cover: '/images/demo-opinion.svg', sort_order: 3 },
  { name: 'Letters to Room 214', slug: 'letters-room-214', categorySlug: 'opinion', description: '[DEMO PREVIEW] Community responses and open letters from the XU student body.', cover: '/images/demo-opinion.svg', sort_order: 4 },

  { name: 'Poetry', slug: 'poetry', categorySlug: 'literary', description: '[DEMO PREVIEW] Original verse by XU–Ateneo CAS writers in English, Filipino, and Bisaya.', cover: '/images/demo-literary.svg', sort_order: 1 },
  { name: 'Short Fiction', slug: 'short-fiction', categorySlug: 'literary', description: '[DEMO PREVIEW] Campus-set flash fiction and short stories.', cover: '/images/demo-literary.svg', sort_order: 2 },
  { name: 'Creative Nonfiction', slug: 'creative-nonfiction', categorySlug: 'literary', description: '[DEMO PREVIEW] Personal essays reflecting on Ateneo life along Corrales Avenue.', cover: '/images/demo-literary.svg', sort_order: 3 },
  { name: 'Visual Literature', slug: 'visual-literature', categorySlug: 'literary', description: '[DEMO PREVIEW] Student-drawn editorial cartoons, strips, and illustrations.', cover: '/images/demo-literary.svg', sort_order: 4 }
];

const eventMap = {};
for (const ev of eventsData) {
  const catId = categoryMap[ev.categorySlug];
  const res = insertEvent.run(ev.name, ev.slug, catId, ev.description, ev.cover, ev.sort_order);
  eventMap[`${ev.categorySlug}/${ev.slug}`] = res.lastInsertRowid;
}

// Sample Articles scoped strictly to Xavier University – Ateneo de Cagayan
const insertArticle = db.prepare(`
  INSERT INTO articles (title, slug, excerpt, content, image, category_id, event_id, author_id, byline, read_time, pull_quote, is_demo, is_featured, is_highlight, is_published, published_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 1, ?)
`);

const articlesData = [
  {
    title: 'CAS Student Council Opens Second-Semester Transparency & Org Budget Review',
    categorySlug: 'news',
    eventSlug: 'cass-events',
    image: '/images/demo-photo-1.svg',
    byline: 'The Stripeline News Desk (XU–Ateneo CAS)',
    read_time: '4 min read',
    pull_quote: 'Accountability in student governance begins with open ledgers and accessible assembly records.',
    is_featured: 1,
    is_highlight: 1,
    published_at: '2026-12-27 10:00:00',
    excerpt: '[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] Concise demo summary: CASS representatives convene at the STC Building to review student org allocations.',
    content: `
      <p>[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] Student leaders from the College of Arts and Sciences gathered at the Science and Technology Center (STC) to present the mid-year organizational budget review for Xavier University – Ateneo de Cagayan.</p>
      <p>Placeholder body copy: This section is reserved for verified reporting on CASS resolutions, accredited organization grants, and second-semester priorities. Source reference: [INSERT OFFICIAL CASS MINUTES / INTERVIEW NOTES].</p>
      <p>Editors can replace this demo text directly in the /admin panel once final copy and campus photos are approved.</p>
    `
  },
  {
    title: 'TXC Campus Week Highlights Student Orgs Across the XU Quadrangle',
    categorySlug: 'news',
    eventSlug: 'txc',
    image: '/images/demo-photo-2.svg',
    byline: 'Campus Beat Reporter',
    read_time: '3 min read',
    pull_quote: 'Campus traditions thrive when every CAS organization has space to showcase its advocacy.',
    is_featured: 1,
    is_highlight: 1,
    published_at: '2026-12-26 09:30:00',
    excerpt: '[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] Demo deck covering student booths, cultural performances, and cross-department collaborations at XU.',
    content: `
      <p>[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] Academic societies and socio-civic organizations set up interactive booths along the Xavier University quadrangle to welcome new members and showcase community projects.</p>
      <p>Source reference: [INSERT OFFICIAL TXC SCHEDULE & EVENT PHOTOS].</p>
    `
  },
  {
    title: 'STC Building Room 214 Reopens Newsroom Desk for CAS Contributors',
    categorySlug: 'news',
    eventSlug: 'stc-campus-briefs',
    image: '/images/demo-photo-3.svg',
    byline: 'Editorial Secretariat',
    read_time: '3 min read',
    pull_quote: 'Room 214 remains an open newsroom for CAS writers, photographers, and illustrators.',
    is_featured: 1,
    is_highlight: 1,
    published_at: '2026-12-25 14:00:00',
    excerpt: '[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] Announcement on editorial office hours at Room 214, 2F, STC Building, Corrales Avenue.',
    content: `
      <p>[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] The Stripeline Publication announces updated newsroom consultation hours at Room 214, 2F, STC Building for students pitching news tips, opinion columns, and photo essays.</p>
      <p>Source reference: [INSERT OFFICIAL PUBLICATION ADVISORY].</p>
    `
  },
  {
    title: 'GAOT Transition Forum Aligns CAS Organizations for Second Semester',
    categorySlug: 'news',
    eventSlug: 'gaot',
    image: '/images/demo-news.svg',
    byline: 'News Desk',
    read_time: '4 min read',
    pull_quote: 'Clear turnover documents keep student-led initiatives sustainable from one academic year to the next.',
    is_featured: 0,
    is_highlight: 1,
    published_at: '2026-12-24 18:00:00',
    excerpt: '[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] Outgoing and incoming CAS org officers review project calendars and OSA compliance checklists.',
    content: `
      <p>[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] Representatives from accredited College of Arts and Sciences organizations met to finalize activity calendars and turnover guidelines.</p>
      <p>Source reference: [INSERT OSA / CASS TRANSITION BRIEF].</p>
    `
  },
  {
    title: 'CAS Undergraduate Research Colloquium Spotlights Northern Mindanao Fieldwork',
    categorySlug: 'feature',
    eventSlug: 'research-journals',
    image: '/images/demo-feature.svg',
    byline: 'Features & Academics Desk',
    read_time: '6 min read',
    pull_quote: 'Student scholarship at Xavier Ateneo connects laboratory inquiry with local communities.',
    is_featured: 0,
    is_highlight: 0,
    published_at: '2026-12-22 11:00:00',
    excerpt: '[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] Demo feature on CAS thesis presenters sharing community-based studies and journal abstracts.',
    content: `
      <p>[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] Undergraduate researchers from Biology, Chemistry, Sociology, and Development Studies presented thesis abstracts during the annual CAS colloquium.</p>
      <p>Source reference: [INSERT CAS RESEARCH OFFICE PROGRAM & INTERVIEWS].</p>
    `
  },
  {
    title: 'Ateneo Theatre Guild Stages Original Bisaya One-Act Anthology',
    categorySlug: 'feature',
    eventSlug: 'xu-culture-arts',
    image: '/images/demo-feature.svg',
    byline: 'Culture & Arts Desk',
    read_time: '5 min read',
    pull_quote: 'Staging local stories in Bisaya brings regional memory to the heart of campus arts.',
    is_featured: 0,
    is_highlight: 0,
    published_at: '2026-12-21 15:00:00',
    excerpt: '[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] Culture spotlight on student playwrights and performers at the Xavier University Little Theater.',
    content: `
      <p>[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] Student writers, directors, and musicians mounted three original one-act plays exploring everyday life in Cagayan de Oro.</p>
      <p>Source reference: [INSERT PLAYBILL CREDITS & PERFORMANCE PHOTOS].</p>
    `
  },
  {
    title: 'CAS Tigers Advance in Xavier Ateneo Intramurals Basketball & Volleyball Brackets',
    categorySlug: 'sports',
    eventSlug: 'xu-intramurals',
    image: '/images/demo-sports.svg',
    byline: 'Sports Desk',
    read_time: '4 min read',
    pull_quote: 'Discipline on the court mirrors the spirit of Magis across the College of Arts and Sciences.',
    is_featured: 0,
    is_highlight: 0,
    published_at: '2026-12-20 16:30:00',
    excerpt: '[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] Demo recap of CAS Tigers matches at the XU Covered Courts.',
    content: `
      <p>[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] The CAS Tigers secured semifinal berths following back-to-back wins at the Xavier University Covered Courts.</p>
      <p>Source reference: [INSERT OFFICIAL INTRAMURALS BOX SCORES].</p>
    `
  },
  {
    title: 'This Is Not a Christmas Present: Why Campus Transparency Needs Year-Round Vigilance',
    categorySlug: 'opinion',
    eventSlug: 'editorial',
    image: '/images/demo-opinion.svg',
    byline: 'The Stripeline Editorial Board',
    read_time: '5 min read',
    pull_quote: 'This is not a Christmas present — transparency in campus governance is a year-round duty.',
    is_featured: 1,
    is_highlight: 0,
    published_at: '2026-12-19 08:00:00',
    excerpt: '[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] Editorial stance on timely financial disclosures and independent student journalism in CAS.',
    content: `
      <p>[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] Transparency is not a seasonal gesture. Every student in the College of Arts and Sciences deserves timely access to assembly minutes, fee breakdowns, and policy consultations.</p>
      <p>Source reference: [INSERT FINAL EDITORIAL BOARD STATEMENT].</p>
    `
  },
  {
    title: 'Afternoon Rain Over Corrales Avenue: Notes from a First-Year CAS Commuter',
    categorySlug: 'literary',
    eventSlug: 'creative-nonfiction',
    image: '/images/demo-literary.svg',
    byline: 'Literary Desk',
    read_time: '4 min read',
    pull_quote: 'Between the main gate and the STC stairs, every semester writes its own quiet archive.',
    is_featured: 0,
    is_highlight: 0,
    published_at: '2026-12-18 12:00:00',
    excerpt: '[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] Demo creative nonfiction essay set around the XU campus and Corrales Avenue.',
    content: `
      <p>[DEMO PREVIEW — REPLACE BEFORE PUBLISHING] When sudden rain sweeps across Corrales Avenue, students crowd under the covered walkways outside the Science and Technology Center, trading notes before afternoon lectures.</p>
      <p>Source reference: [INSERT STUDENT LITERARY SUBMISSION].</p>
    `
  }
];

const usedSlugs = new Set();
for (const art of articlesData) {
  let slug = slugify(art.title, { lower: true, strict: true });
  while (usedSlugs.has(slug)) slug += '-1';
  usedSlugs.add(slug);

  const catId = categoryMap[art.categorySlug];
  const evId = eventMap[`${art.categorySlug}/${art.eventSlug}`];
  insertArticle.run(
    art.title,
    slug,
    art.excerpt,
    art.content,
    art.image,
    catId,
    evId,
    reporterUser.lastInsertRowid,
    art.byline,
    art.read_time,
    art.pull_quote,
    art.is_featured,
    art.is_highlight,
    art.published_at
  );
}

// Seed demo media items for Multimedia & Admin Media Library
const insertMedia = db.prepare(`
  INSERT INTO media (filename, original_name, mime_type, caption, event_id, uploaded_by, uploaded_at)
  VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
`);

insertMedia.run(
  '/images/demo-photo-1.svg',
  'demo-photo-1.svg',
  'image/svg+xml',
  'STC Building & CAS Quadrangle — Photo by [DEMO CREDIT] / The Stripeline [DEMO MEDIA — REPLACE WITH OFFICIAL XU/STRIPELINE PHOTOS]',
  eventMap['news/cass-events'],
  reporterUser.lastInsertRowid
);
insertMedia.run(
  '/images/demo-photo-2.svg',
  'demo-photo-2.svg',
  'image/svg+xml',
  'Room 214 Newsroom Desk — Photo by [DEMO CREDIT] / The Stripeline [DEMO MEDIA — REPLACE WITH OFFICIAL XU/STRIPELINE PHOTOS]',
  eventMap['news/txc'],
  reporterUser.lastInsertRowid
);
insertMedia.run(
  '/images/demo-photo-3.svg',
  'demo-photo-3.svg',
  'image/svg+xml',
  'XU Covered Courts & CAS Tigers — Photo by [DEMO CREDIT] / The Stripeline [DEMO MEDIA — REPLACE WITH OFFICIAL XU/STRIPELINE PHOTOS]',
  eventMap['sports/xu-intramurals'],
  reporterUser.lastInsertRowid
);

// Seed Official Editorial Board Roster (16 positions in exact order)
const insertBoard = db.prepare(`
  INSERT INTO editorial_board (position, name, initials, photo, sort_order)
  VALUES (?, ?, ?, ?, ?)
`);

const boardRoster = [
  ['Editor-in-Chief', 'Marlon S. Taneo', 'MT'],
  ['Associate Editor', 'Lee Vincent T. Pardilla', 'LP'],
  ['Managing Editor', 'Lebron James L. Ipan', 'LI'],
  ['Executive Editor', 'Micha Biel A. Llanderal', 'ML'],
  ['News Editor', 'Rebecca M. Atad', 'RA'],
  ['Feature Editor', 'Rhianna O. Jaquilmac', 'RJ'],
  ['Sports Editor', 'Jillian Unson', 'JU'],
  ['Literary Editor', 'Mark Baz', 'MB'],
  ['Opinion Editor', 'Jade Jabonga', 'JJ'],
  ['Sci-Tech Editor', 'Anjeloumari Hora', 'AH'],
  ['Editorial Editor', 'Justine Pomarin', 'JP'],
  ['Photography Head', 'Ma. Kassandra D. Daulong', 'MD'],
  ['Social Media Manager', 'Shantal M. Bucane', 'SB'],
  ['Media Head', 'Edmar Lance', 'EL'],
  ['Finance Officer', 'Lei Andrea Samantha S. Antiola', 'LA'],
  ['Creative Head', 'Dianne Bacal', 'DB']
];

boardRoster.forEach(([position, name, initials], idx) => {
  insertBoard.run(position, name, initials, null, idx + 1);
});

console.log('Seeded XU–Ateneo demo data: 2 users, 5 sections, 20 events, 9 articles, 3 media items, and 16 Editorial Board members.');
