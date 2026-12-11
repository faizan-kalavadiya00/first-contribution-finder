import type { CuratedIssueInput, Difficulty, EstimatedTime, IssueStatus } from './types';

const DIFFICULTIES: readonly Difficulty[] = ['Starter', 'Easy', 'Moderate'];
const ESTIMATED_TIMES: readonly EstimatedTime[] = ['< 1 hour', '1-2 hours', '2-4 hours', 'Half day'];
const ISSUE_STATUSES: readonly IssueStatus[] = ['open', 'closed', 'needs-recheck'];

export function jsonResponse(data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export function errorResponse(
  message: string,
  status = 400,
  code = 'BAD_REQUEST',
  details?: Record<string, unknown>
): Response {
  return jsonResponse(
    {
      error: message,
      code,
      ...(details ? { details } : {}),
    },
    status
  );
}

export async function parseJsonBody<T>(request: Request): Promise<T | null> {
  try {
    const text = await request.text();
    if (!text.trim()) return null;
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export function isValidGitHubUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' && parsed.hostname === 'github.com' && parsed.pathname.length > 1;
  } catch {
    return false;
  }
}

export function parseGitHubIssueUrl(raw: string): { owner: string; repo: string; number: number } | null {
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'github.com') return null;
    const match = parsed.pathname.match(/^\/([^/]+)\/([^/]+)\/issues\/(\d+)\/?$/);
    if (!match) return null;
    return {
      owner: match[1],
      repo: match[2],
      number: Number(match[3]),
    };
  } catch {
    return null;
  }
}

export function extractRepoFullName(repoUrl: string, fallbackIssueUrl?: string): string {
  const fromIssue = fallbackIssueUrl ? parseGitHubIssueUrl(fallbackIssueUrl) : null;
  if (fromIssue) return `${fromIssue.owner}/${fromIssue.repo}`;
  try {
    const parsed = new URL(repoUrl.trim());
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length >= 2) return `${parts[0]}/${parts[1]}`;
  } catch {
    // ignore
  }
  return '';
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

function cleanStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter((item) => item.length > 0)
      .slice(0, 15);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .slice(0, 15);
  }
  return [];
}

export function validateCuratedInput(
  raw: Record<string, unknown>
): { ok: true; data: CuratedIssueInput } | { ok: false; error: string } {
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  const issueUrl = typeof raw.issueUrl === 'string' ? raw.issueUrl.trim() : '';
  const repoUrl = typeof raw.repoUrl === 'string' ? raw.repoUrl.trim() : '';
  const projectDescription = typeof raw.projectDescription === 'string' ? raw.projectDescription.trim() : '';
  const language = typeof raw.language === 'string' ? raw.language.trim() : '';
  const difficulty = typeof raw.difficulty === 'string' ? raw.difficulty.trim() : '';
  const estimatedTime = typeof raw.estimatedTime === 'string' ? raw.estimatedTime.trim() : '';
  const githubDescription = typeof raw.githubDescription === 'string' ? raw.githubDescription.trim() : '';
  const beginnerSummary = typeof raw.beginnerSummary === 'string' ? raw.beginnerSummary.trim() : '';
  const setupGuidance = typeof raw.setupGuidance === 'string' ? raw.setupGuidance.trim() : '';
  const contributionGuideUrl =
    typeof raw.contributionGuideUrl === 'string' ? raw.contributionGuideUrl.trim() : '';
  const issueStatus = typeof raw.issueStatus === 'string' ? raw.issueStatus.trim() : 'open';
  const lastCheckedAt =
    typeof raw.lastCheckedAt === 'string' && raw.lastCheckedAt.trim()
      ? raw.lastCheckedAt.trim()
      : new Date().toISOString().slice(0, 10);
  const issueUpdatedAt =
    typeof raw.issueUpdatedAt === 'string' && raw.issueUpdatedAt.trim()
      ? raw.issueUpdatedAt.trim()
      : new Date().toISOString();

  if (title.length < 4 || title.length > 220) {
    return { ok: false, error: 'Title must be between 4 and 220 characters.' };
  }
  if (!parseGitHubIssueUrl(issueUrl)) {
    return {
      ok: false,
      error: 'GitHub issue URL must look like https://github.com/owner/repo/issues/123.',
    };
  }
  if (!isValidGitHubUrl(repoUrl)) {
    return {
      ok: false,
      error: 'Repository URL must be a valid https://github.com/owner/repo URL.',
    };
  }
  if (contributionGuideUrl && !/^https?:\/\//i.test(contributionGuideUrl)) {
    return { ok: false, error: 'Contribution guide URL must start with https:// or http://.' };
  }
  if (projectDescription.length < 10) {
    return { ok: false, error: 'Project description must be at least 10 characters.' };
  }
  if (!language || language.length > 40) {
    return { ok: false, error: 'Language/framework is required (max 40 characters).' };
  }
  if (!DIFFICULTIES.includes(difficulty as Difficulty)) {
    return { ok: false, error: `Difficulty must be one of: ${DIFFICULTIES.join(', ')}.` };
  }
  if (!ESTIMATED_TIMES.includes(estimatedTime as EstimatedTime)) {
    return { ok: false, error: `Estimated time must be one of: ${ESTIMATED_TIMES.join(', ')}.` };
  }
  if (!ISSUE_STATUSES.includes(issueStatus as IssueStatus)) {
    return { ok: false, error: `Issue status must be one of: ${ISSUE_STATUSES.join(', ')}.` };
  }
  if (githubDescription.length < 15) {
    return { ok: false, error: 'GitHub issue description must be at least 15 characters.' };
  }
  if (beginnerSummary.length < 15) {
    return { ok: false, error: 'Beginner-friendly summary must be at least 15 characters.' };
  }
  if (setupGuidance.length < 10) {
    return { ok: false, error: 'Setup guidance must be at least 10 characters.' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(lastCheckedAt)) {
    return { ok: false, error: 'Date last checked must be in YYYY-MM-DD format.' };
  }

  const repoFullName =
    typeof raw.repoFullName === 'string' && raw.repoFullName.trim()
      ? raw.repoFullName.trim()
      : extractRepoFullName(repoUrl, issueUrl);

  return {
    ok: true,
    data: {
      title,
      issueUrl,
      repoUrl,
      repoFullName,
      projectDescription,
      language,
      difficulty: difficulty as Difficulty,
      estimatedTime: estimatedTime as EstimatedTime,
      labels: cleanStringArray(raw.labels),
      githubDescription,
      beginnerSummary,
      setupGuidance,
      suggestedSkills: cleanStringArray(raw.suggestedSkills),
      contributionGuideUrl: contributionGuideUrl || repoUrl,
      issueStatus: issueStatus as IssueStatus,
      lastCheckedAt,
      issueUpdatedAt,
    },
  };
}
