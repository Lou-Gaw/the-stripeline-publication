const express = require('express');
const router = express.Router();
const db = require('../database');
const site = require('../config/site');

function render404(res) {
  return res.status(404).render('404', { title: 'Page Not Found' });
}

// GET / - Homepage (PDF pages 2 & 16)
router.get('/', (req, res) => {
  try {
    const baseSelect = `
      SELECT a.*, c.name AS category_name, c.slug AS category_slug,
             e.name AS event_name, e.slug AS event_slug,
             u.display_name AS author_name
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN events e ON a.event_id = e.id
      LEFT JOIN users u ON a.author_id = u.id
      WHERE a.is_published = 1
    `;

    let carouselArticles = db
      .prepare(`${baseSelect} AND a.is_featured = 1 ORDER BY a.published_at DESC LIMIT 4`)
      .all();

    if (carouselArticles.length === 0) {
      carouselArticles = db
        .prepare(`${baseSelect} ORDER BY a.published_at DESC LIMIT 4`)
        .all();
    }

    const recentArticles = db
      .prepare(`${baseSelect} ORDER BY a.published_at DESC LIMIT 3`)
      .all();

    let highlightArticles = db
      .prepare(`${baseSelect} AND a.is_highlight = 1 ORDER BY a.published_at DESC LIMIT 4`)
      .all();

    if (highlightArticles.length < 4) {
      highlightArticles = db
        .prepare(`${baseSelect} ORDER BY a.published_at DESC LIMIT 4`)
        .all();
    }

    const videoHighlight = db
      .prepare(
        `SELECT m.*, e.name AS event_name
         FROM media m
         LEFT JOIN events e ON m.event_id = e.id
         WHERE m.mime_type LIKE 'video/%'
         ORDER BY m.uploaded_at DESC
         LIMIT 1`
      )
      .get();

    res.render('index', {
      title: site.publicationName,
      carouselArticles,
      recentArticles,
      highlightArticles,
      videoHighlight: videoHighlight || null
    });
  } catch (err) {
    console.error('Error loading homepage:', err);
    res.status(500).send('Server Error');
  }
});

// GET /multimedia - Multimedia page (PDF page 7)
router.get('/multimedia', (req, res) => {
  try {
    const photos = db
      .prepare(
        `SELECT m.*, e.name AS event_name
         FROM media m
         LEFT JOIN events e ON m.event_id = e.id
         WHERE m.mime_type LIKE 'image/%' OR m.mime_type IS NULL
         ORDER BY m.uploaded_at DESC
         LIMIT 3`
      )
      .all();

    const video = db
      .prepare(
        `SELECT m.*, e.name AS event_name
         FROM media m
         LEFT JOIN events e ON m.event_id = e.id
         WHERE m.mime_type LIKE 'video/%'
         ORDER BY m.uploaded_at DESC
         LIMIT 1`
      )
      .get();

    const featuredEvent = db
      .prepare(
        `SELECT e.*, c.slug AS category_slug
         FROM events e
         LEFT JOIN categories c ON e.category_id = c.id
         ORDER BY e.sort_order ASC, e.id ASC
         LIMIT 1`
      )
      .get();

    res.render('multimedia', {
      title: 'Multimedia',
      featuredEvent: featuredEvent || null,
      photos,
      video: video || null
    });
  } catch (err) {
    console.error('Error loading multimedia:', err);
    res.status(500).send('Server Error');
  }
});

// GET /search - Search published articles
router.get('/search', (req, res) => {
  try {
    const query = (req.query.q || '').trim();
    const like = `%${query}%`;
    const results = query
      ? db
          .prepare(
            `SELECT a.*, c.name AS category_name, e.name AS event_name, u.display_name AS author_name
             FROM articles a
             LEFT JOIN categories c ON a.category_id = c.id
             LEFT JOIN events e ON a.event_id = e.id
             LEFT JOIN users u ON a.author_id = u.id
             WHERE a.is_published = 1
               AND (a.title LIKE ? OR a.excerpt LIKE ? OR a.content LIKE ? OR a.byline LIKE ?)
             ORDER BY a.published_at DESC`
          )
          .all(like, like, like, like)
      : [];

    res.render('search', {
      title: query ? `Search: ${query}` : 'Search',
      query,
      results
    });
  } catch (err) {
    console.error('Error searching articles:', err);
    res.status(500).send('Server Error');
  }
});

// GET /about - About Us & Editorial Board (PDF page 6)
router.get('/about', (req, res) => {
  try {
    let board = db
      .prepare('SELECT * FROM editorial_board ORDER BY sort_order ASC, id ASC')
      .all();

    if (!board || board.length === 0) {
      board = site.editorialBoard;
    }

    res.render('about', {
      title: 'About Us',
      board
    });
  } catch (err) {
    console.error('Error loading about page:', err);
    res.render('about', {
      title: 'About Us',
      board: site.editorialBoard
    });
  }
});

// GET /privacy & /terms - Legal placeholders linked from footer (PDF pages 2–7)
router.get('/privacy', (req, res) => {
  res.render('legal', {
    title: 'Privacy Policy',
    heading: 'Privacy Policy',
    placeholder: '[CLIENT COPY: Privacy Policy for The Stripeline Publication.]'
  });
});

router.get('/terms', (req, res) => {
  res.render('legal', {
    title: 'Terms of Use',
    heading: 'Terms of Use',
    placeholder: '[CLIENT COPY: Terms of Use & Copyright Notice for The Stripeline Publication.]'
  });
});

// GET /article/:slug - Article Reader (PDF pages 5 & 19)
router.get('/article/:slug', (req, res) => {
  try {
    const article = db
      .prepare(
        `SELECT a.*, c.name AS category_name, c.slug AS category_slug,
                e.name AS event_name, e.slug AS event_slug,
                u.display_name AS author_name
         FROM articles a
         LEFT JOIN categories c ON a.category_id = c.id
         LEFT JOIN events e ON a.event_id = e.id
         LEFT JOIN users u ON a.author_id = u.id
         WHERE a.slug = ? AND a.is_published = 1`
      )
      .get(req.params.slug);

    if (!article) {
      return render404(res);
    }

    const relatedArticles = db
      .prepare(
        `SELECT a.*, c.name AS category_name, c.slug AS category_slug, e.name AS event_name
         FROM articles a
         LEFT JOIN categories c ON a.category_id = c.id
         LEFT JOIN events e ON a.event_id = e.id
         WHERE a.is_published = 1 AND a.id != ?
         ORDER BY a.published_at DESC
         LIMIT 3`
      )
      .all(article.id);

    const mostRead = db
      .prepare(
        `SELECT a.*, c.name AS category_name
         FROM articles a
         LEFT JOIN categories c ON a.category_id = c.id
         WHERE a.is_published = 1
         ORDER BY a.is_featured DESC, a.published_at DESC
         LIMIT 5`
      )
      .all();

    res.render('article', {
      title: article.title,
      article,
      relatedArticles,
      mostRead
    });
  } catch (err) {
    console.error('Error loading article:', err);
    res.status(500).send('Server Error');
  }
});

// GET /:section - Section Landing with 2x2 Event/Category Grid (PDF pages 3 & 17)
router.get('/:section', (req, res, next) => {
  const sectionSlug = req.params.section.toLowerCase();
  if (!site.sections.includes(sectionSlug)) {
    return next();
  }

  try {
    const category = db
      .prepare('SELECT * FROM categories WHERE slug = ?')
      .get(sectionSlug);

    if (!category) {
      return render404(res);
    }

    const events = db
      .prepare(
        `SELECT e.*, COUNT(a.id) AS article_count
         FROM events e
         LEFT JOIN articles a ON a.event_id = e.id AND a.is_published = 1
         WHERE e.category_id = ?
         GROUP BY e.id
         ORDER BY e.sort_order ASC, e.id ASC`
      )
      .all(category.id);

    const sectionArticles = db
      .prepare(
        `SELECT a.*, c.name AS category_name, e.name AS event_name, u.display_name AS author_name
         FROM articles a
         LEFT JOIN categories c ON a.category_id = c.id
         LEFT JOIN events e ON a.event_id = e.id
         LEFT JOIN users u ON a.author_id = u.id
         WHERE a.is_published = 1 AND a.category_id = ?
         ORDER BY a.published_at DESC`
      )
      .all(category.id);

    const latestAll = db
      .prepare(
        `SELECT a.*, c.name AS category_name, e.name AS event_name
         FROM articles a
         LEFT JOIN categories c ON a.category_id = c.id
         LEFT JOIN events e ON a.event_id = e.id
         WHERE a.is_published = 1
         ORDER BY a.published_at DESC
         LIMIT 6`
      )
      .all();

    const dedicatedViews = {
      news: 'section-news',
      sports: 'section-sports',
      opinion: 'section-opinion',
      feature: 'section-feature'
    };

    res.render(dedicatedViews[sectionSlug] || 'section', {
      title: category.name,
      category,
      events,
      sectionArticles,
      latestAll
    });
  } catch (err) {
    console.error('Error loading section:', err);
    res.status(500).send('Server Error');
  }
});

// GET /:section/:event - Event Article List (PDF pages 4 & 18)
router.get('/:section/:event', (req, res, next) => {
  const sectionSlug = req.params.section.toLowerCase();
  if (!site.sections.includes(sectionSlug)) {
    return next();
  }

  try {
    const category = db
      .prepare('SELECT * FROM categories WHERE slug = ?')
      .get(sectionSlug);

    if (!category) {
      return render404(res);
    }

    const event = db
      .prepare('SELECT * FROM events WHERE category_id = ? AND slug = ?')
      .get(category.id, req.params.event);

    if (!event) {
      return render404(res);
    }

    const articles = db
      .prepare(
        `SELECT a.*, u.display_name AS author_name
         FROM articles a
         LEFT JOIN users u ON a.author_id = u.id
         WHERE a.event_id = ? AND a.is_published = 1
         ORDER BY a.published_at DESC`
      )
      .all(event.id);

    res.render('event', {
      title: `${event.name} — ${category.name}`,
      category,
      event,
      articles
    });
  } catch (err) {
    console.error('Error loading event articles:', err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
