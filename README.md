# First Contribution Finder

**First Contribution Finder** helps students discover approachable open-source GitHub issues, read plain-language guides based on real project descriptions, and follow a practical step-by-step checklist toward their first pull request—without requiring an account or login.

## Tech Stack (100% Cloudflare Free Plan Compatible)

- **Frontend:** React + TypeScript + Vite (`src/`)
- **Backend API:** Cloudflare Pages Functions (`functions/api/*`)
- **Database & API Cache:** Cloudflare D1 (`migrations/`)
- **Browser Persistence:** `localStorage` for checklist progress and saved favorites (no sign-up needed)
- **Live Issue Source:** GitHub Public REST API (proxied through server-side Pages Functions and cached in D1)

---

## Prerequisites

1. **Node.js 20+** and **npm**
2. **Git** (for cloning and pushing to GitHub)
3. A free **Cloudflare** account (no credit card or paid plan required for Pages, Pages Functions, or D1)
4. *(Optional)* A free **GitHub Personal Access Token** (`public_repo` / read-only public access) if you want higher live GitHub search rate limits

---

## Local Development Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure local server secrets (`.dev.vars`)

Copy the example file:

```bash
cp .dev.vars.example .dev.vars
```

*(On Windows PowerShell: `Copy-Item .dev.vars.example .dev.vars`)*

Edit `.dev.vars`:

```ini
# Required to unlock /admin and protect /api/admin/* endpoints
ADMIN_KEY=choose-a-strong-local-secret

# Optional: free GitHub Personal Access Token (increases API limits)
# GITHUB_TOKEN=ghp_your_optional_token_here
```

> **Security note:** `.dev.vars` is listed in `.gitignore`. Never commit secrets or place `ADMIN_KEY` or `GITHUB_TOKEN` in frontend code or URLs.

### 3. Initialize and seed the local D1 database

Apply both the schema migration (`0001_init.sql`) and verified seed guides (`0002_seed.sql`):

```bash
npm run db:migrate:local
```

This creates a local SQLite-backed D1 database under `.wrangler/state/v3/d1` and seeds it with verified open beginner-friendly GitHub issues.

### 4. Build and run the full-stack app locally

Build the React frontend and start Cloudflare Pages Functions + local D1 together:

```bash
npm run dev:full
```

Or run them in two commands when actively editing frontend files with Vite HMR:

1. Build once (`npm run build`), then start the Pages Functions + D1 backend:
   ```bash
   npm run dev:pages
   ```
2. In a second terminal, start Vite (proxies `/api/*` to `http://127.0.0.1:8788`):
   ```bash
   npm run dev
   ```

Open `http://127.0.0.1:8788` (or `http://localhost:5173` when using the Vite proxy).

- **Home & Issue Finder:** `/`
- **Curated Issue Guide:** `/issue/:slug`
- **Live GitHub Issue Guide:** `/github/:owner/:repo/:number`
- **Curator Admin:** `/admin` (unlocks in-memory using your `ADMIN_KEY`)

---

## Deploying to Cloudflare Pages (Free `pages.dev` Plan)

No custom domain, credit card, or paid plan is required.

### Step 1: Push this repository to GitHub

Create a new GitHub repository and push your project files (ensure `.dev.vars` and `.wrangler/` are **not** tracked—`.gitignore` already excludes them).

### Step 2: Create the production Cloudflare D1 database

Log in to Wrangler once:

```bash
npx wrangler login
```

Create the D1 database on Cloudflare:

```bash
npx wrangler d1 create first_contribution_finder_db
```

Wrangler prints a `database_id` UUID. Paste that UUID into `wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "first_contribution_finder_db"
database_id = "PASTE-YOUR-REAL-D1-DATABASE-ID-HERE"
migrations_dir = "migrations"
```

Commit and push the updated `wrangler.toml`, then initialize and seed your **remote** D1 database:

```bash
npm run db:migrate:remote
```

### Step 3: Create the Cloudflare Pages project connected to GitHub

1. Open the [Cloudflare Dashboard](https://dash.cloudflare.com/) and select **Workers & Pages** -> **Create** -> **Pages** -> **Connect to Git**.
2. Select your GitHub repository.
3. Configure the build settings:
   - **Framework preset:** `Vite` (or `None`)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Click **Save and Deploy** to start the first build.

### Step 4: Bind D1 and configure server secrets in Cloudflare Pages

In your Cloudflare Pages project, go to **Settings**:

1. **Bindings** (or **Functions -> D1 database bindings**):
   - Add a D1 database binding for **Production** (and **Preview** if desired):
   - **Variable name:** `DB`
   - **D1 database:** `first_contribution_finder_db`
2. **Variables and Secrets** (add as **Encrypted / Secret** variables):
   - `ADMIN_KEY`: A strong secret passphrase you will enter on `/admin` to add/edit/delete curated issues.
   - `GITHUB_TOKEN` *(optional, free to create)*: A fine-grained or classic GitHub Personal Access Token with public read-only access. Adding this raises server-side GitHub API limits without exposing any token to visitors.

3. Trigger a **Retry deployment** (under **Deployments**) so the new D1 binding and secrets take effect.

### Step 5: Find your free `.pages.dev` URL

Once deployment finishes, Cloudflare displays your free live address at the top of the **Deployments** tab, in the form:

`https://<your-project-name>.pages.dev`

*(Alternatively, you can also deploy directly from your terminal using `npm run build && npx wrangler pages deploy dist --project-name=first-contribution-finder`.)*

---

## Free-Tier Services & Limits to Know

| Service | Free Plan Allowance | How It Affects This App |
| --- | --- | --- |
| **Cloudflare Pages** | Unlimited sites & bandwidth; 500 builds/month | More than enough for normal updates and student traffic. |
| **Cloudflare Pages Functions** | 100,000 requests/day on the free tier | Each API call (`/api/issues`, `/api/github/search`, `/api/admin/*`) counts as 1 request. |
| **Cloudflare D1** | 5 GB storage, 5 million rows read/day, 100,000 rows written/day | Easily holds thousands of curated guides and search cache entries. |
| **GitHub REST API (no token)** | 60 core requests/hour & 10 search requests/minute per IP | Backend D1 caching (10 min for search, 15 min for issue details) and debounced searches reduce API calls; shared edge IPs can still hit limits during heavy traffic. |
| **GitHub REST API (optional free `GITHUB_TOKEN`)** | 5,000 core requests/hour & 30 search requests/minute | Creating a free read-only GitHub token and saving it as a server secret dramatically improves live search reliability. |

---

## API Overview

- `GET /api/health` — Database and server configuration health check (never leaks secrets)
- `GET /api/issues` — List/filter curated guides from D1 (`q`, `language`, `difficulty`, `time`)
- `GET /api/issues/:slug` — Fetch a single curated guide
- `GET /api/github/search` — Search live open GitHub issues (`q`, `language`, `label`, `page`) with D1 caching
- `GET /api/github/issue` — Fetch live GitHub issue + repo details (`owner`, `repo`, `number`) with D1 caching
- `POST /api/admin/verify` — Verify `X-Admin-Key` header
- `POST /api/admin/github-lookup` — *(Protected)* Prefill curated guide fields from a GitHub issue URL
- `GET / POST /api/admin/issues` — *(Protected)* List all or create a curated guide
- `PUT / DELETE /api/admin/issues/:id` — *(Protected)* Update or remove a curated guide
