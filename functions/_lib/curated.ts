import { parseGitHubIssueUrl, slugify } from './http';
import type { CuratedIssueDTO, CuratedIssueInput, CuratedIssueRow } from './types';

function safeParseArray(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function mapRowToDTO(row: CuratedIssueRow): CuratedIssueDTO {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    issueUrl: row.issue_url,
    repoUrl: row.repo_url,
    repoFullName: row.repo_full_name,
    projectDescription: row.project_description,
    language: row.language,
    difficulty: row.difficulty,
    estimatedTime: row.estimated_time,
    labels: safeParseArray(row.labels_json),
    githubDescription: row.github_description,
    beginnerSummary: row.beginner_summary,
    setupGuidance: row.setup_guidance,
    suggestedSkills: safeParseArray(row.suggested_skills_json),
    contributionGuideUrl: row.contribution_guide_url,
    issueStatus: row.issue_status,
    lastCheckedAt: row.last_checked_at,
    issueUpdatedAt: row.issue_updated_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface CuratedFilters {
  q?: string;
  language?: string;
  difficulty?: string;
  estimatedTime?: string;
  includeAll?: boolean;
}

export async function listCuratedIssues(db: D1Database, filters: CuratedFilters = {}): Promise<CuratedIssueDTO[]> {
  const clauses: string[] = [];
  const params: unknown[] = [];

  if (!filters.includeAll) {
    clauses.push("issue_status != 'closed'");
  }
  if (filters.language && filters.language !== 'all') {
    clauses.push('LOWER(language) = LOWER(?)');
    params.push(filters.language.trim());
  }
  if (filters.difficulty && filters.difficulty !== 'all') {
    clauses.push('difficulty = ?');
    params.push(filters.difficulty.trim());
  }
  if (filters.estimatedTime && filters.estimatedTime !== 'all') {
    clauses.push('estimated_time = ?');
    params.push(filters.estimatedTime.trim());
  }
  if (filters.q && filters.q.trim()) {
    const pattern = `%${filters.q.trim().toLowerCase()}%`;
    clauses.push(
      '(LOWER(title) LIKE ? OR LOWER(repo_full_name) LIKE ? OR LOWER(beginner_summary) LIKE ? OR LOWER(language) LIKE ? OR LOWER(labels_json) LIKE ?)'
    );
    params.push(pattern, pattern, pattern, pattern, pattern);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const sql = `SELECT * FROM curated_issues ${whereSql} ORDER BY issue_updated_at DESC, id DESC`;
  const result = await db.prepare(sql).bind(...params).all<CuratedIssueRow>();
  return (result.results ?? []).map(mapRowToDTO);
}

export async function listCuratedLanguages(db: D1Database): Promise<string[]> {
  const result = await db
    .prepare("SELECT DISTINCT language FROM curated_issues WHERE issue_status != 'closed' ORDER BY language ASC")
    .all<{ language: string }>();
  return (result.results ?? []).map((r) => r.language);
}

export async function getCuratedIssueBySlug(db: D1Database, slug: string): Promise<CuratedIssueDTO | null> {
  const row = await db.prepare('SELECT * FROM curated_issues WHERE slug = ? LIMIT 1').bind(slug).first<CuratedIssueRow>();
  return row ? mapRowToDTO(row) : null;
}

export async function getCuratedIssueById(db: D1Database, id: number): Promise<CuratedIssueDTO | null> {
  const row = await db.prepare('SELECT * FROM curated_issues WHERE id = ? LIMIT 1').bind(id).first<CuratedIssueRow>();
  return row ? mapRowToDTO(row) : null;
}

async function generateUniqueSlug(db: D1Database, input: CuratedIssueInput): Promise<string> {
  const parsed = parseGitHubIssueUrl(input.issueUrl);
  const base = parsed
    ? slugify(`${parsed.owner}-${parsed.repo}-${parsed.number}`)
    : slugify(input.title) || `issue-${Date.now()}`;

  let candidate = base;
  let suffix = 2;
  while (true) {
    const existing = await db.prepare('SELECT id FROM curated_issues WHERE slug = ? LIMIT 1').bind(candidate).first();
    if (!existing) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}

export async function createCuratedIssue(db: D1Database, input: CuratedIssueInput): Promise<CuratedIssueDTO> {
  const slug = await generateUniqueSlug(db, input);
  const now = new Date().toISOString();
  const insert = await db
    .prepare(
      `INSERT INTO curated_issues (
        slug, title, issue_url, repo_url, repo_full_name, project_description,
        language, difficulty, estimated_time, labels_json, github_description,
        beginner_summary, setup_guidance, suggested_skills_json, contribution_guide_url,
        issue_status, last_checked_at, issue_updated_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      slug,
      input.title,
      input.issueUrl,
      input.repoUrl,
      input.repoFullName || '',
      input.projectDescription,
      input.language,
      input.difficulty,
      input.estimatedTime,
      JSON.stringify(input.labels),
      input.githubDescription,
      input.beginnerSummary,
      input.setupGuidance,
      JSON.stringify(input.suggestedSkills),
      input.contributionGuideUrl,
      input.issueStatus,
      input.lastCheckedAt,
      input.issueUpdatedAt || now,
      now,
      now
    )
    .run();

  const id = Number(insert.meta.last_row_id);
  const created = await getCuratedIssueById(db, id);
  if (!created) {
    throw new Error('Failed to load newly created curated issue.');
  }
  return created;
}

export async function updateCuratedIssue(
  db: D1Database,
  id: number,
  input: CuratedIssueInput
): Promise<CuratedIssueDTO | null> {
  const existing = await getCuratedIssueById(db, id);
  if (!existing) return null;

  const now = new Date().toISOString();
  await db
    .prepare(
      `UPDATE curated_issues SET
        title = ?,
        issue_url = ?,
        repo_url = ?,
        repo_full_name = ?,
        project_description = ?,
        language = ?,
        difficulty = ?,
        estimated_time = ?,
        labels_json = ?,
        github_description = ?,
        beginner_summary = ?,
        setup_guidance = ?,
        suggested_skills_json = ?,
        contribution_guide_url = ?,
        issue_status = ?,
        last_checked_at = ?,
        issue_updated_at = ?,
        updated_at = ?
      WHERE id = ?`
    )
    .bind(
      input.title,
      input.issueUrl,
      input.repoUrl,
      input.repoFullName || existing.repoFullName,
      input.projectDescription,
      input.language,
      input.difficulty,
      input.estimatedTime,
      JSON.stringify(input.labels),
      input.githubDescription,
      input.beginnerSummary,
      input.setupGuidance,
      JSON.stringify(input.suggestedSkills),
      input.contributionGuideUrl,
      input.issueStatus,
      input.lastCheckedAt,
      input.issueUpdatedAt || existing.issueUpdatedAt,
      now,
      id
    )
    .run();

  return getCuratedIssueById(db, id);
}

export async function deleteCuratedIssue(db: D1Database, id: number): Promise<boolean> {
  const result = await db.prepare('DELETE FROM curated_issues WHERE id = ?').bind(id).run();
  return (result.meta.changes ?? 0) > 0;
}
