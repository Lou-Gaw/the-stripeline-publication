# The Stripeline Publication — Website Guide & Tutorial

## What Is This Website?

**The Stripeline Publication** (`stripeline-publication`) is a full-stack **student news and publication website** with a built-in content management system (CMS). It is built with **Node.js**, **Express**, **EJS** server-side templates, and a local **SQLite** database (`better-sqlite3`).

It has two main parts:

### 1. Public News Website
Readers can browse published stories, filter by topic, view archives, and explore media:
- **Home (`/`)**: Displays a featured headline story, up to 4 top stories, a "Latest News" sidebar, and category navigation.
- **Latest News (`/news`)**: Lists all published articles, with optional category filtering (`/news?category=<slug>`). Default seeded categories include *Campus News*, *Academics*, *Sports*, *Arts & Culture*, *Opinion*, and *Science & Tech*.
- **Article Page (`/news/:slug`)**: Shows the full article along with up to 3 related articles from the same category.
- **Monthly Roundabout (`/roundabout`)**: Groups all published articles into a monthly/yearly archive.
- **Multimedia (`/multimedia`)**: Displays uploaded media items and captions.
- **About Us (`/about`)** & **Contact Us (`/contact`)**: Informational and contact form pages.

### 2. Editorial Admin Panel (`/admin`)
Staff and editors can log in at **`/admin/login`** to manage the publication:
- **Dashboard (`/admin`)**: Shows counts for total articles, published vs. draft articles, categories, and media, plus the 5 most recent articles.
- **Articles (`/admin/articles`)**: Create new articles (`/admin/articles/new`), edit existing ones (`/admin/articles/:id/edit`), toggle published/featured status, and delete articles.
- **Categories (`/admin/categories`)**: Add or remove news categories (with custom badge colors).
- **Media Library (`/admin/media`)**: Upload images/files (saved to `public/uploads/`) and delete media records.

---

## How to Run the Website

### Prerequisites
- **Node.js** (includes `npm`) installed on your computer.

### Step 1: Open a Terminal in the Project Folder
Navigate to the project directory:
```powershell
cd c:\Users\User\Downloads\PubMat
```

### Step 2: Install Dependencies (if needed)
`node_modules` is already in this folder, so you can usually skip this step. If you ever need to install or repair packages, run:
```powershell
npm install
```

### Step 3: (Optional) Seed or Reset the Database
A pre-populated SQLite database (`stripeline.db`) is already included. If you want to reset the database to the default sample articles, categories, and user accounts, run:
```powershell
npm run seed
```
> **Warning:** Running `npm run seed` deletes all existing users, categories, articles, and media records in `stripeline.db` before inserting the sample data.

### Step 4: Start the Server
Run:
```powershell
npm start
```
*(This executes `node server.js`.)*

You should see:
```text
The Stripeline server running on http://localhost:3000
```
*(You can also change the port by setting the `PORT` environment variable before starting.)*

### Step 5: Open the Website in Your Browser
- **Public Website:** [http://localhost:3000](http://localhost:3000)
- **Admin Login:** [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

#### Default Admin Credentials (from `seed.js`)
If you are using the seeded database, you can log in with either of these accounts:

| Username | Password | Display Name | Role |
| :--- | :--- | :--- | :--- |
| `admin` | `stripeline2024` | Editor in Chief | `admin` |
| `reporter` | `stripeline2024` | Sarah Chen | `reporter` |

### Step 6: Stop the Server
When you are done, go back to the terminal and press **`Ctrl + C`**.

---

## Project Structure

- `server.js` — Main Express server entry point, session setup, and route mounting.
- `database.js` — Initializes `stripeline.db` (SQLite) and creates the `users`, `categories`, `articles`, and `media` tables.
- `seed.js` — Populates the database with sample users, categories, and articles.
- `middleware/auth.js` — Session authentication middleware protecting `/admin` routes.
- `routes/pages.js` — Public website routes (`/`, `/news`, `/news/:slug`, `/multimedia`, `/roundabout`, `/about`, `/contact`).
- `routes/admin.js` — Admin login, dashboard, article/category CRUD, and `multer` file upload routes.
- `views/` — EJS templates for public pages (`views/*.ejs`, `views/partials/`) and admin pages (`views/admin/`).
- `public/` — Static assets (`css/`, `js/`, and `uploads/`).
- `stripeline.db` — Local SQLite database file.
