-- Migration 0001: Initial schema for First Contribution Finder

CREATE TABLE IF NOT EXISTS curated_issues (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  issue_url TEXT NOT NULL UNIQUE,
  repo_url TEXT NOT NULL,
  repo_full_name TEXT NOT NULL,
  project_description TEXT NOT NULL,
  language TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Starter', 'Easy', 'Moderate')),
  estimated_time TEXT NOT NULL CHECK (estimated_time IN ('< 1 hour', '1-2 hours', '2-4 hours', 'Half day')),
  labels_json TEXT NOT NULL DEFAULT '[]',
  github_description TEXT NOT NULL,
  beginner_summary TEXT NOT NULL,
  setup_guidance TEXT NOT NULL,
  suggested_skills_json TEXT NOT NULL DEFAULT '[]',
  contribution_guide_url TEXT NOT NULL,
  issue_status TEXT NOT NULL DEFAULT 'open' CHECK (issue_status IN ('open', 'closed', 'needs-recheck')),
  last_checked_at TEXT NOT NULL,
  issue_updated_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_curated_issues_language ON curated_issues (language);
CREATE INDEX IF NOT EXISTS idx_curated_issues_difficulty ON curated_issues (difficulty);
CREATE INDEX IF NOT EXISTS idx_curated_issues_status ON curated_issues (issue_status);
CREATE INDEX IF NOT EXISTS idx_curated_issues_updated ON curated_issues (issue_updated_at DESC);

CREATE TABLE IF NOT EXISTS github_cache (
  cache_key TEXT PRIMARY KEY,
  payload_json TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_github_cache_expires ON github_cache (expires_at);
