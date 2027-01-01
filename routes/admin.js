const fs = require('fs');
const path = require('path');
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const multer = require('multer');
const slugify = require('slugify');

const db = require('../database');
const requireAuth = require('../middleware/auth');

// Multer storage configuration
const uploadsDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext);
    const cleanBase = slugify(base, { lower: true, strict: true }) || 'media';
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${cleanBase}-${uniqueSuffix}${ext}`);
  }
});
const upload = multer({ storage });

// Helper to generate unique article slug
function generateUniqueArticleSlug(title, excludeId = null) {
  const baseSlug = slugify(title || 'untitled', { lower: true, strict: true }) || 'article';
  let slug = baseSlug;
  let counter = 1;
  while (true) {
    const existing = excludeId
      ? db.prepare('SELECT id FROM articles WHERE slug = ? AND id != ?').get(slug, excludeId)
      : db.prepare('SELECT id FROM articles WHERE slug = ?').get(slug);

    if (!existing) break;
    slug = `${baseSlug}-${counter++}`;
  }
  return slug;
}

// -----------------------------------------------------------------------------
// Auth Routes (Public)
// -----------------------------------------------------------------------------

// GET /admin/login - Login page
router.get('/login', (req, res) => {
  if (req.session && req.session.user) {
    return res.redirect('/admin');
  }
  res.render('admin/login', {
    title: 'Admin Login',
    error: null,
    layout: false
  });
});

// POST /admin/login - Verify credentials
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.render('admin/login', {
      title: 'Admin Login',
      error: 'Please enter both username and password',
      layout: false
    });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.render('admin/login', {
      title: 'Admin Login',
      error: 'Invalid username or password',
      layout: false
    });
  }

  req.session.user = {
    id: user.id,
    username: user.username,
    display_name: user.display_name,
    role: user.role
  };

  res.redirect('/admin');
});

// POST /admin/logout - Destroy session
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/admin/login');
  });
});

// Protect all following routes with requireAuth
router.use(requireAuth);

// -----------------------------------------------------------------------------
// Dashboard
// -----------------------------------------------------------------------------

// GET /admin - Dashboard
router.get('/', (req, res) => {
  try {
    const totalArticles = db.prepare('SELECT COUNT(*) as count FROM articles').get().count;
    const published = db.prepare('SELECT COUNT(*) as count FROM articles WHERE is_published = 1').get().count;
    const drafts = db.prepare('SELECT COUNT(*) as count FROM articles WHERE is_published = 0').get().count;
    const categoriesCount = db.prepare('SELECT COUNT(*) as count FROM categories').get().count;
    const mediaCount = db.prepare('SELECT COUNT(*) as count FROM media').get().count;

    const recentArticles = db
      .prepare(
        `SELECT a.*, c.name AS category_name, c.color AS category_color, u.display_name AS author_name
         FROM articles a
         LEFT JOIN categories c ON a.category_id = c.id
         LEFT JOIN users u ON a.author_id = u.id
         ORDER BY a.created_at DESC
         LIMIT 5`
      )
      .all();

    res.render('admin/dashboard', {
      title: 'Dashboard',
      layout: 'admin/layout',
      user: req.session.user,
      stats: {
        totalArticles,
        published,
        drafts,
        categories: categoriesCount,
        media: mediaCount
      },
      recentArticles
    });
  } catch (err) {
    console.error('Error in dashboard:', err);
    res.status(500).send('Server Error');
  }
});

// -----------------------------------------------------------------------------
// Article Management
// -----------------------------------------------------------------------------

// GET /admin/articles - List articles
router.get('/articles', (req, res) => {
  try {
    const articles = db
      .prepare(
        `SELECT a.*, c.name AS category_name, c.color AS category_color, u.display_name AS author_name
         FROM articles a
         LEFT JOIN categories c ON a.category_id = c.id
         LEFT JOIN users u ON a.author_id = u.id
         ORDER BY a.created_at DESC`
      )
      .all();

    const categories = db.prepare('SELECT * FROM categories ORDER BY name ASC').all();

    res.render('admin/articles', {
      title: 'Manage Articles',
      layout: 'admin/layout',
      user: req.session.user,
      articles,
      categories
    });
  } catch (err) {
    console.error('Error fetching articles:', err);
    res.status(500).send('Server Error');
  }
});

// GET /admin/articles/new - New article form
router.get('/articles/new', (req, res) => {
  try {
    const categories = db.prepare('SELECT * FROM categories ORDER BY sort_order ASC, name ASC').all();
    const events = db.prepare('SELECT e.*, c.name AS category_name FROM events e LEFT JOIN categories c ON e.category_id = c.id ORDER BY e.sort_order ASC, e.name ASC').all();
    res.render('admin/edit-article', {
      title: 'New Article',
      layout: 'admin/layout',
      user: req.session.user,
      article: null,
      categories,
      events
    });
  } catch (err) {
    console.error('Error opening new article form:', err);
    res.status(500).send('Server Error');
  }
});

// GET /admin/articles/:id/edit - Edit article form
router.get('/articles/:id/edit', (req, res) => {
  try {
    const article = db.prepare('SELECT * FROM articles WHERE id = ?').get(req.params.id);
    if (!article) {
      return res.redirect('/admin/articles');
    }

    const categories = db.prepare('SELECT * FROM categories ORDER BY sort_order ASC, name ASC').all();
    const events = db.prepare('SELECT e.*, c.name AS category_name FROM events e LEFT JOIN categories c ON e.category_id = c.id ORDER BY e.sort_order ASC, e.name ASC').all();
    res.render('admin/edit-article', {
      title: 'Edit Article',
      layout: 'admin/layout',
      user: req.session.user,
      article,
      categories,
      events
    });
  } catch (err) {
    console.error('Error opening edit article form:', err);
    res.status(500).send('Server Error');
  }
});

// POST /admin/articles - Create article
router.post('/articles', (req, res) => {
  try {
    const title = (req.body.title || '').trim();
    const excerpt = req.body.excerpt || null;
    const content = req.body.content || null;
    const image = req.body.image || null;
    const category_id = req.body.category_id ? parseInt(req.body.category_id, 10) : null;
    const event_id = req.body.event_id ? parseInt(req.body.event_id, 10) : null;
    const byline = (req.body.byline || '').trim() || null;
    const is_featured = req.body.is_featured ? 1 : 0;
    const is_highlight = req.body.is_highlight ? 1 : 0;
    const is_published = req.body.is_published ? 1 : 0;
    const author_id = req.session.user.id;

    const slug = generateUniqueArticleSlug(title);
    const published_at = is_published ? new Date().toISOString() : null;

    db.prepare(
      `INSERT INTO articles (title, slug, excerpt, content, image, category_id, event_id, author_id, byline, is_featured, is_highlight, is_published, published_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`
    ).run(
      title,
      slug,
      excerpt,
      content,
      image,
      category_id,
      event_id,
      author_id,
      byline,
      is_featured,
      is_highlight,
      is_published,
      published_at
    );

    res.redirect('/admin/articles');
  } catch (err) {
    console.error('Error creating article:', err);
    res.status(500).send('Server Error');
  }
});

// POST /admin/articles/:id - Update article
router.post('/articles/:id', (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM articles WHERE id = ?').get(req.params.id);
    if (!existing) {
      return res.redirect('/admin/articles');
    }

    const title = (req.body.title || '').trim();
    const excerpt = req.body.excerpt || null;
    const content = req.body.content || null;
    const image = req.body.image || null;
    const category_id = req.body.category_id ? parseInt(req.body.category_id, 10) : null;
    const event_id = req.body.event_id ? parseInt(req.body.event_id, 10) : null;
    const byline = (req.body.byline || '').trim() || null;
    const is_featured = req.body.is_featured ? 1 : 0;
    const is_highlight = req.body.is_highlight ? 1 : 0;
    const is_published = req.body.is_published ? 1 : 0;

    let slug = existing.slug;
    if (title && title !== existing.title) {
      slug = generateUniqueArticleSlug(title, existing.id);
    }

    let published_at = existing.published_at;
    if (is_published && !published_at) {
      published_at = new Date().toISOString();
    }

    db.prepare(
      `UPDATE articles
       SET title = ?, slug = ?, excerpt = ?, content = ?, image = ?, category_id = ?, event_id = ?, byline = ?, is_featured = ?, is_highlight = ?, is_published = ?, published_at = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`
    ).run(
      title,
      slug,
      excerpt,
      content,
      image,
      category_id,
      event_id,
      byline,
      is_featured,
      is_highlight,
      is_published,
      published_at,
      existing.id
    );

    res.redirect('/admin/articles');
  } catch (err) {
    console.error('Error updating article:', err);
    res.status(500).send('Server Error');
  }
});

// POST /admin/articles/:id/delete - Delete article
router.post('/articles/:id/delete', (req, res) => {
  try {
    db.prepare('DELETE FROM articles WHERE id = ?').run(req.params.id);
    res.redirect('/admin/articles');
  } catch (err) {
    console.error('Error deleting article:', err);
    res.status(500).send('Server Error');
  }
});

// -----------------------------------------------------------------------------
// Category Management
// -----------------------------------------------------------------------------

// GET /admin/categories - List categories with article count
router.get('/categories', (req, res) => {
  try {
    const categories = db
      .prepare(
        `SELECT c.*, COUNT(a.id) AS article_count
         FROM categories c
         LEFT JOIN articles a ON a.category_id = c.id
         GROUP BY c.id
         ORDER BY c.name ASC`
      )
      .all();

    res.render('admin/categories', {
      title: 'Manage Categories',
      layout: 'admin/layout',
      user: req.session.user,
      categories,
      error: req.query.error || null
    });
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).send('Server Error');
  }
});

// POST /admin/categories - Create category
router.post('/categories', (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    const color = (req.body.color || '#C41E3A').trim();

    if (name) {
      const baseSlug = slugify(name, { lower: true, strict: true }) || 'cat';
      let slug = baseSlug;
      let counter = 1;

      while (true) {
        const existing = db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug);
        if (!existing) break;
        slug = `${baseSlug}-${counter++}`;
      }

      db.prepare('INSERT INTO categories (name, slug, color) VALUES (?, ?, ?)').run(name, slug, color);
    }

    res.redirect('/admin/categories');
  } catch (err) {
    console.error('Error creating category:', err);
    res.status(500).send('Server Error');
  }
});

// POST /admin/categories/:id/delete - Delete category (only if no articles reference it)
router.post('/categories/:id/delete', (req, res) => {
  try {
    const row = db.prepare('SELECT COUNT(*) AS count FROM articles WHERE category_id = ?').get(req.params.id);
    if (row && row.count > 0) {
      return res.redirect(
        '/admin/categories?error=' + encodeURIComponent('Cannot delete category with existing articles.')
      );
    }

    db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
    res.redirect('/admin/categories');
  } catch (err) {
    console.error('Error deleting category:', err);
    res.status(500).send('Server Error');
  }
});

// -----------------------------------------------------------------------------
// Event / Category Management (Blueprint Section Sub-Categories)
// -----------------------------------------------------------------------------

router.get('/events', (req, res) => {
  try {
    const events = db
      .prepare(
        `SELECT e.*, c.name AS category_name, c.slug AS category_slug, COUNT(a.id) AS article_count
         FROM events e
         LEFT JOIN categories c ON e.category_id = c.id
         LEFT JOIN articles a ON a.event_id = e.id
         GROUP BY e.id
         ORDER BY c.sort_order ASC, e.sort_order ASC, e.name ASC`
      )
      .all();
    const categories = db.prepare('SELECT * FROM categories ORDER BY sort_order ASC, name ASC').all();

    res.render('admin/events', {
      title: 'Manage Events',
      layout: 'admin/layout',
      user: req.session.user,
      events,
      categories,
      error: req.query.error || null
    });
  } catch (err) {
    console.error('Error fetching events:', err);
    res.status(500).send('Server Error');
  }
});

router.post('/events', (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    const category_id = req.body.category_id ? parseInt(req.body.category_id, 10) : null;
    const description = (req.body.description || '').trim() || null;

    if (name && category_id) {
      const baseSlug = slugify(name, { lower: true, strict: true }) || 'event';
      let slug = baseSlug;
      let counter = 1;
      while (db.prepare('SELECT id FROM events WHERE category_id = ? AND slug = ?').get(category_id, slug)) {
        slug = `${baseSlug}-${counter++}`;
      }
      db.prepare('INSERT INTO events (name, slug, category_id, description) VALUES (?, ?, ?, ?)').run(
        name,
        slug,
        category_id,
        description
      );
    }
    res.redirect('/admin/events');
  } catch (err) {
    console.error('Error creating event:', err);
    res.status(500).send('Server Error');
  }
});

router.post('/events/:id/delete', (req, res) => {
  try {
    const row = db.prepare('SELECT COUNT(*) AS count FROM articles WHERE event_id = ?').get(req.params.id);
    if (row && row.count > 0) {
      return res.redirect('/admin/events?error=' + encodeURIComponent('Cannot delete event with existing articles.'));
    }
    db.prepare('DELETE FROM events WHERE id = ?').run(req.params.id);
    res.redirect('/admin/events');
  } catch (err) {
    console.error('Error deleting event:', err);
    res.status(500).send('Server Error');
  }
});

// -----------------------------------------------------------------------------
// Media Management
// -----------------------------------------------------------------------------

// GET /admin/media - List media
router.get('/media', (req, res) => {
  try {
    const media = db
      .prepare(
        `SELECT m.*, u.display_name AS uploader_name, e.name AS event_name
         FROM media m
         LEFT JOIN users u ON m.uploaded_by = u.id
         LEFT JOIN events e ON m.event_id = e.id
         ORDER BY m.uploaded_at DESC`
      )
      .all();
    const events = db.prepare('SELECT e.*, c.name AS category_name FROM events e LEFT JOIN categories c ON e.category_id = c.id ORDER BY e.name ASC').all();

    res.render('admin/media', {
      title: 'Media Library',
      layout: 'admin/layout',
      user: req.session.user,
      media,
      events
    });
  } catch (err) {
    console.error('Error fetching media:', err);
    res.status(500).send('Server Error');
  }
});

// POST /admin/upload - Upload file via multer
router.post('/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.redirect('/admin/media');
    }

    const filename = req.file.filename;
    const original_name = req.file.originalname;
    const mime_type = req.file.mimetype;
    const caption = req.body.caption || null;
    const event_id = req.body.event_id ? parseInt(req.body.event_id, 10) : null;
    const uploaded_by = req.session.user.id;

    db.prepare(
      `INSERT INTO media (filename, original_name, mime_type, caption, event_id, uploaded_by, uploaded_at)
       VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`
    ).run(filename, original_name, mime_type, caption, event_id, uploaded_by);

    res.redirect('/admin/media');
  } catch (err) {
    console.error('Error uploading media:', err);
    res.status(500).send('Server Error');
  }
});

// POST /admin/media/:id/delete - Delete media record and file
router.post('/media/:id/delete', (req, res) => {
  try {
    const item = db.prepare('SELECT * FROM media WHERE id = ?').get(req.params.id);
    if (item) {
      const filePath = path.join(uploadsDir, item.filename);
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (unlinkErr) {
          console.warn('Could not remove file from disk:', unlinkErr.message);
        }
      }
      db.prepare('DELETE FROM media WHERE id = ?').run(item.id);
    }

    res.redirect('/admin/media');
  } catch (err) {
    console.error('Error deleting media:', err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
