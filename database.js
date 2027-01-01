const path = require('path');
const Database = require('better-sqlite3');

// DB_PATH lets you point at a test copy without touching the live database.
const dbPath = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, 'stripeline.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    display_name TEXT NOT NULL,
    role TEXT DEFAULT 'editor',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Sections from the blueprint nav: News, Feature, Sports, Opinion, Literary
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    color TEXT DEFAULT '#890F0F',
    sort_order INTEGER DEFAULT 0
  );

  -- "Event / Category" groupings shown on section pages and Multimedia (e.g. TXC, CASS Events, GAOT)
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    category_id INTEGER REFERENCES categories(id),
    description TEXT,
    cover_image TEXT,
    sort_order INTEGER DEFAULT 0,
    UNIQUE(category_id, slug)
  );

  CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    excerpt TEXT,
    content TEXT,
    image TEXT,
    category_id INTEGER REFERENCES categories(id),
    event_id INTEGER REFERENCES events(id),
    author_id INTEGER REFERENCES users(id),
    byline TEXT,
    read_time TEXT,
    pull_quote TEXT,
    is_demo INTEGER DEFAULT 0,
    is_featured INTEGER DEFAULT 0,
    is_highlight INTEGER DEFAULT 0,
    is_published INTEGER DEFAULT 0,
    published_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS media (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    original_name TEXT NOT NULL,
    mime_type TEXT,
    caption TEXT,
    event_id INTEGER REFERENCES events(id),
    uploaded_by INTEGER REFERENCES users(id),
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS editorial_board (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    position TEXT NOT NULL,
    name TEXT NOT NULL,
    initials TEXT NOT NULL,
    photo TEXT,
    sort_order INTEGER DEFAULT 0
  );
`);

// Non-destructive migrations for databases created by the previous version.
function addColumnIfMissing(table, column, definition) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
  if (!cols.includes(column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}
addColumnIfMissing('categories', 'sort_order', 'INTEGER DEFAULT 0');
addColumnIfMissing('articles', 'event_id', 'INTEGER REFERENCES events(id)');
addColumnIfMissing('articles', 'byline', 'TEXT');
addColumnIfMissing('articles', 'read_time', 'TEXT');
addColumnIfMissing('articles', 'pull_quote', 'TEXT');
addColumnIfMissing('articles', 'is_demo', 'INTEGER DEFAULT 0');
addColumnIfMissing('articles', 'is_highlight', 'INTEGER DEFAULT 0');
addColumnIfMissing('media', 'event_id', 'INTEGER REFERENCES events(id)');

module.exports = db;
