import type { Env, LiveGitHubIssueDetail, LiveGitHubIssueSummary } from './types';

const SEARCH_CACHE_TTL_SECONDS = 600; // 10 minutes
const DETAIL_CACHE_TTL_SECONDS = 900; // 15 minutes

interface GitHubRateLimitInfo {
  remaining: number | null;
  limit: number | null;
  resetAt: string | null;
  hasServerToken: boolean;
}

interface GitHubIssueApiItem {
  id: number;
  number: number;
  title: string;
  html_url: string;
  repository_url: string;
  state: string;
  comments: number;
  updated_at: string;
  created_at: string;
  body: string | null;
  assignees?: unknown[];
  pull_request?: unknown;
  labels?: Array<{ name?: string } | string>;
}

interface GitHubRepoApiItem {
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  default_branch: string;
  topics?: string[];
  archived?: boolean;
}

function buildHeaders(env: Env): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'First-Contribution-Finder-App',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const token = env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function parseRateLimit(headers: Headers, env: Env): GitHubRateLimitInfo {
  const remainingRaw = headers.get('x-ratelimit-remaining');
  const limitRaw = headers.get('x-ratelimit-limit');
  const resetRaw = headers.get('x-ratelimit-reset');
  return {
    remaining: remainingRaw !== null ? Number(remainingRaw) : null,
    limit: limitRaw !== null ? Number(limitRaw) : null,
    resetAt: resetRaw ? new Date(Number(resetRaw) * 1000).toISOString() : null,
    hasServerToken: Boolean(env.GITHUB_TOKEN?.trim()),
  };
}

function extractLabels(rawLabels: GitHubIssueApiItem['labels']): string[] {
  if (!Array.isArray(rawLabels)) return [];
  return rawLabels
    .map((label) => (typeof label === 'string' ? label : label?.name ?? ''))
    .filter((name) => name.length > 0)
    .slice(0, 8);
}

function parseOwnerRepoFromUrl(repositoryUrl: string, htmlUrl: string): { owner: string; repo: string } {
  const apiMatch = repositoryUrl.match(/\/repos\/([^/]+)\/([^/]+)$/);
  if (apiMatch) return { owner: apiMatch[1], repo: apiMatch[2] };
  const htmlMatch = htmlUrl.match(/github\.com\/([^/]+)\/([^/]+)\/issues\/\d+/);
  if (htmlMatch) return { owner: htmlMatch[1], repo: htmlMatch[2] };
  return { owner: 'unknown', repo: 'unknown' };
}

function makeExcerpt(body: string | null): string {
  if (!body || !body.trim()) {
    return 'No issue description was provided by the author. Open the GitHub issue link to view context and comments.';
  }
  const clean = body
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/```[\s\S]*?```/g, ' [code snippet] ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) {
    return 'Open the issue details to view formatted code blocks and maintainer notes.';
  }
  return clean.length > 210 ? `${clean.slice(0, 207)}...` : clean;
}

async function getCached<T>(db: D1Database, cacheKey: string): Promise<T | null> {
  const now = Math.floor(Date.now() / 1000);
  try {
    const row = await db
      .prepare('SELECT payload_json, expires_at FROM github_cache WHERE cache_key = ? LIMIT 1')
      .bind(cacheKey)
      .first<{ payload_json: string; expires_at: number }>();
    if (!row) return null;
    if (row.expires_at <= now) {
      await db.prepare('DELETE FROM github_cache WHERE cache_key = ?').bind(cacheKey).run();
      return null;
    }
    return JSON.parse(row.payload_json) as T;
  } catch {
    return null;
  }
}

async function setCached(db: D1Database, cacheKey: string, payload: unknown, ttlSeconds: number): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + ttlSeconds;
  try {
    await db
      .prepare(
        `INSERT INTO github_cache (cache_key, payload_json, expires_at, created_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(cache_key) DO UPDATE SET
           payload_json = excluded.payload_json,
           expires_at = excluded.expires_at,
           created_at = excluded.created_at`
      )
      .bind(cacheKey, JSON.stringify(payload), expiresAt, now)
      .run();

    // Opportunistic cleanup of expired entries
    await db.prepare('DELETE FROM github_cache WHERE expires_at < ?').bind(now).run();
  } catch {
    // Cache failures should never break live responses
  }
}

export class GitHubApiError extends Error {
  status: number;
  code: string;
  rateLimit?: GitHubRateLimitInfo;

  constructor(message: string, status: number, code: string, rateLimit?: GitHubRateLimitInfo) {
    super(message);
    this.status = status;
    this.code = code;
    this.rateLimit = rateLimit;
  }
}

async function fetchGitHubJson<T>(url: string, env: Env): Promise<{ data: T; rateLimit: GitHubRateLimitInfo }> {
  let response: Response;
  try {
    response = await fetch(url, { headers: buildHeaders(env) });
  } catch {
    throw new GitHubApiError(
      'Unable to reach GitHub right now. Check your network connection or try again shortly.',
      502,
      'GITHUB_UNREACHABLE'
    );
  }

  const rateLimit = parseRateLimit(response.headers, env);

  if (response.status === 403 || response.status === 429) {
    const resetText = rateLimit.resetAt
      ? ` Rate limit resets around ${new Date(rateLimit.resetAt).toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        })}.`
      : '';
    throw new GitHubApiError(
      `GitHub API rate limit reached.${resetText} ${
        rateLimit.hasServerToken
          ? 'Please wait a moment before searching again.'
          : 'You can still browse the hand-curated issue library, or an admin can add an optional free GITHUB_TOKEN secret.'
      }`,
      429,
      'GITHUB_RATE_LIMITED',
      rateLimit
    );
  }

  if (response.status === 404) {
    throw new GitHubApiError('That GitHub issue or repository could not be found.', 404, 'GITHUB_NOT_FOUND', rateLimit);
  }

  if (!response.ok) {
    throw new GitHubApiError(
      `GitHub returned status ${response.status}. Please try again in a few moments.`,
      502,
      'GITHUB_UPSTREAM_ERROR',
      rateLimit
    );
  }

  const data = (await response.json()) as T;
  return { data, rateLimit };
}

export interface SearchGitHubParams {
  q?: string;
  language?: string;
  label?: string;
  page?: number;
}

export interface SearchGitHubPayload {
  items: LiveGitHubIssueSummary[];
  totalCount: number;
  cached: boolean;
  cachedAt: string;
  queryUsed: string;
  rateLimit: GitHubRateLimitInfo;
}

export async function searchGitHubIssues(env: Env, params: SearchGitHubParams): Promise<SearchGitHubPayload> {
  const q = (params.q ?? '').trim().slice(0, 120);
  const language = (params.language ?? '').trim();
  const label = (params.label ?? 'good first issue').trim();
  const page = Math.max(1, Math.min(5, Number(params.page ?? 1) || 1));

  const cacheKey = `search:v1:${label.toLowerCase()}:${language.toLowerCase()}:${q.toLowerCase()}:${page}`;
  const cached = await getCached<SearchGitHubPayload>(env.DB, cacheKey);
  if (cached) {
    return {
      ...cached,
      cached: true,
      rateLimit: {
        ...cached.rateLimit,
        hasServerToken: Boolean(env.GITHUB_TOKEN?.trim()),
      },
    };
  }

  const terms: string[] = ['is:issue', 'is:open', 'archived:false'];
  if (label && label !== 'all') {
    terms.push(`label:"${label.replace(/"/g, '')}"`);
  } else {
    terms.push('label:"good first issue"');
  }
  if (language && language !== 'all') {
    terms.push(`language:"${language.replace(/"/g, '')}"`);
  }
  if (q) {
    terms.push(q);
  }

  const queryUsed = terms.join(' ');
  const apiUrl = `https://api.github.com/search/issues?q=${encodeURIComponent(
    queryUsed
  )}&sort=updated&order=desc&per_page=15&page=${page}`;

  const { data, rateLimit } = await fetchGitHubJson<{ total_count: number; items: GitHubIssueApiItem[] }>(apiUrl, env);

  const items: LiveGitHubIssueSummary[] = (data.items ?? [])
    .filter((item) => !item.pull_request)
    .map((item) => {
      const { owner, repo } = parseOwnerRepoFromUrl(item.repository_url || '', item.html_url);
      return {
        id: item.id,
        number: item.number,
        owner,
        repo,
        repoFullName: `${owner}/${repo}`,
        title: item.title,
        issueUrl: item.html_url,
        repoUrl: `https://github.com/${owner}/${repo}`,
        language: language && language !== 'all' ? language : 'Multi-language',
        labels: extractLabels(item.labels),
        state: item.state,
        comments: item.comments ?? 0,
        assigneesCount: Array.isArray(item.assignees) ? item.assignees.length : 0,
        updatedAt: item.updated_at,
        excerpt: makeExcerpt(item.body),
      };
    });

  const payload: SearchGitHubPayload = {
    items,
    totalCount: Math.min(data.total_count ?? items.length, 1000),
    cached: false,
    cachedAt: new Date().toISOString(),
    queryUsed,
    rateLimit,
  };

  await setCached(env.DB, cacheKey, payload, SEARCH_CACHE_TTL_SECONDS);
  return payload;
}

export interface LiveIssueResponse {
  issue: LiveGitHubIssueDetail;
  cached: boolean;
  cachedAt: string;
  rateLimit: GitHubRateLimitInfo;
}

export async function fetchGitHubIssueDetail(
  env: Env,
  owner: string,
  repo: string,
  issueNumber: number
): Promise<LiveIssueResponse> {
  const safeOwner = owner.trim();
  const safeRepo = repo.trim();
  const cacheKey = `issue:v1:${safeOwner.toLowerCase()}/${safeRepo.toLowerCase()}#${issueNumber}`;

  const cached = await getCached<LiveIssueResponse>(env.DB, cacheKey);
  if (cached) {
    return {
      ...cached,
      cached: true,
      rateLimit: {
        ...cached.rateLimit,
        hasServerToken: Boolean(env.GITHUB_TOKEN?.trim()),
      },
    };
  }

  const issueUrl = `https://api.github.com/repos/${encodeURIComponent(safeOwner)}/${encodeURIComponent(
    safeRepo
  )}/issues/${issueNumber}`;
  const repoUrl = `https://api.github.com/repos/${encodeURIComponent(safeOwner)}/${encodeURIComponent(safeRepo)}`;

  const [issueRes, repoRes] = await Promise.all([
    fetchGitHubJson<GitHubIssueApiItem>(issueUrl, env),
    fetchGitHubJson<GitHubRepoApiItem>(repoUrl, env),
  ]);

  const item = issueRes.data;
  if (item.pull_request) {
    throw new GitHubApiError('This URL points to a Pull Request rather than an open issue.', 400, 'NOT_AN_ISSUE');
  }

  const repoData = repoRes.data;
  const defaultBranch = repoData.default_branch || 'main';
  let contributionGuideUrl = `${repoData.html_url}/blob/${defaultBranch}/CONTRIBUTING.md`;

  try {
    const check = await fetch(contributionGuideUrl, {
      method: 'HEAD',
      headers: { 'User-Agent': 'First-Contribution-Finder-App' },
    });
    if (!check.ok) {
      contributionGuideUrl = `${repoData.html_url}/blob/${defaultBranch}/README.md`;
    }
  } catch {
    contributionGuideUrl = repoData.html_url;
  }

  const detail: LiveGitHubIssueDetail = {
    id: item.id,
    number: item.number,
    owner: safeOwner,
    repo: safeRepo,
    repoFullName: repoData.full_name || `${safeOwner}/${safeRepo}`,
    title: item.title,
    issueUrl: item.html_url,
    repoUrl: repoData.html_url,
    language: repoData.language || 'Unknown',
    labels: extractLabels(item.labels),
    state: item.state,
    comments: item.comments ?? 0,
    assigneesCount: Array.isArray(item.assignees) ? item.assignees.length : 0,
    updatedAt: item.updated_at,
    createdAt: item.created_at,
    excerpt: makeExcerpt(item.body),
    projectDescription:
      repoData.description?.trim() ||
      `Open-source repository ${repoData.full_name} on GitHub. Check its README for full project context.`,
    githubDescription:
      item.body?.trim() ||
      'No description text was included on this GitHub issue. Open the original GitHub link to inspect comments or linked references.',
    contributionGuideUrl,
    stars: repoData.stargazers_count ?? 0,
    defaultBranch,
    topics: Array.isArray(repoData.topics) ? repoData.topics.slice(0, 6) : [],
  };

  const payload: LiveIssueResponse = {
    issue: detail,
    cached: false,
    cachedAt: new Date().toISOString(),
    rateLimit: issueRes.rateLimit,
  };

  await setCached(env.DB, cacheKey, payload, DETAIL_CACHE_TTL_SECONDS);
  return payload;
}
