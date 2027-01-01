const fs = require('fs');
const path = require('path');
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');

// Import routes
const pagesRoutes = require('./routes/pages');
const adminRoutes = require('./routes/admin');
const siteConfig = require('./config/site');

// Ensure database is initialized
require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure public/uploads directory exists on startup
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout'); // default layout for public pages

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Body parsers
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session configuration
app.use(
  session({
    secret: 'stripeline-secret-key-2024',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 // 24 hours
    }
  })
);

// Pass currentPath, session user, and blueprint site config to all views via locals
app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  res.locals.currentUser = req.session && req.session.user ? req.session.user : null;
  res.locals.site = siteConfig;
  next();
});

// Mount routes
app.use('/', pagesRoutes);
app.use('/admin', adminRoutes);

// 404 Catch-all
app.use((req, res) => {
  res.status(404).render('404', { title: 'Page Not Found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`The Stripeline server running on http://localhost:${PORT}`);
});
