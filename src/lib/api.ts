import type {
  CuratedIssue,
  CuratedIssueFormValues,
  LiveGitHubIssueDetail,
  LiveGitHubSearchResponse,
  RateLimitInfo,
} from '../types/issue';

export class ApiClientError extends Error {
  status: number;
  code: string;
  rateLimit?: RateLimitInfo;

  constructor(message: string, status: number, code = 'API_ERROR', rateLimit?: RateLimitInfo) {
    super(message);
    this.status = status;
    this.code = code;
    this.rateLimit = rateLimit;
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new ApiClientError('Network request failed. Make sure the local server is running.', 0, 'NETWORK_ERROR');
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await res.json()) as Record<string, unknown>;
  } catch {
    // Non-JSON response (e.g. proxy error)
  }

  if (!res.ok) {
    const message =
      typeof body.error === 'string' && body.error
        ? body.error
        : `Request failed with HTTP ${res.status}.`;
    const code = typeof body.code === 'string' ? body.code : 'HTTP_ERROR';
    const details = body.details as { rateLimit?: RateLimitInfo } | undefined;
    throw new ApiClientError(message, res.status, code, details?.rateLimit);
  }

  return body as T;
}

export async function fetchCuratedIssues(params: {
  q?: string;
  language?: string;
  difficulty?: string;
  time?: string;
}): Promise<{ issues: CuratedIssue[]; languages: string[]; total: number }> {
  const sp = new URLSearchParams();
  if (params.q?.trim()) sp.set('q', params.q.trim());
  if (params.language && params.language !== 'all') sp.set('language', params.language);
  if (params.difficulty && params.difficulty !== 'all') sp.set('difficulty', params.difficulty);
  if (params.time && params.time !== 'all') sp.set('time', params.time);
  const qs = sp.toString();
  return requestJson(`/api/issues${qs ? `?${qs}` : ''}`);
}

export async function fetchCuratedIssue(slug: string): Promise<{ issue: CuratedIssue }> {
  return requestJson(`/api/issues/${encodeURIComponent(slug)}`);
}

export async function searchLiveGitHubIssues(params: {
  q?: string;
  language?: string;
  label?: string;
  page?: number;
}): Promise<LiveGitHubSearchResponse> {
  const sp = new URLSearchParams();
  if (params.q?.trim()) sp.set('q', params.q.trim());
  if (params.language && params.language !== 'all') sp.set('language', params.language);
  if (params.label) sp.set('label', params.label);
  if (params.page && params.page > 1) sp.set('page', String(params.page));
  return requestJson(`/api/github/search?${sp.toString()}`);
}

export async function fetchLiveGitHubIssue(
  owner: string,
  repo: string,
  number: number
): Promise<{ issue: LiveGitHubIssueDetail; cached: boolean; cachedAt: string; rateLimit: RateLimitInfo }> {
  const sp = new URLSearchParams({
    owner,
    repo,
    number: String(number),
  });
  return requestJson(`/api/github/issue?${sp.toString()}`);
}

// Admin API helpers (key passed via X-Admin-Key header, never stored in URL or persistent storage)

export async function verifyAdminKey(adminKey: string): Promise<{ ok: boolean }> {
  return requestJson('/api/admin/verify', {
    method: 'POST',
    headers: {
      'X-Admin-Key': adminKey,
    },
  });
}

export async function adminLookupGitHubIssue(
  adminKey: string,
  issueUrl: string
): Promise<{ issue: LiveGitHubIssueDetail; today: string }> {
  return requestJson('/api/admin/github-lookup', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Key': adminKey,
    },
    body: JSON.stringify({ issueUrl }),
  });
}

export async function adminListCuratedIssues(adminKey: string): Promise<{ issues: CuratedIssue[] }> {
  return requestJson('/api/admin/issues', {
    headers: {
      'X-Admin-Key': adminKey,
    },
  });
}

function toPayload(form: CuratedIssueFormValues) {
  return {
    ...form,
    labels: form.labels
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    suggestedSkills: form.suggestedSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  };
}

export async function adminCreateCuratedIssue(
  adminKey: string,
  form: CuratedIssueFormValues
): Promise<{ issue: CuratedIssue; message: string }> {
  return requestJson('/api/admin/issues', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Key': adminKey,
    },
    body: JSON.stringify(toPayload(form)),
  });
}

export async function adminUpdateCuratedIssue(
  adminKey: string,
  id: number,
  form: CuratedIssueFormValues
): Promise<{ issue: CuratedIssue; message: string }> {
  return requestJson(`/api/admin/issues/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Key': adminKey,
    },
    body: JSON.stringify(toPayload(form)),
  });
}

export async function adminDeleteCuratedIssue(
  adminKey: string,
  id: number
): Promise<{ ok: boolean; message: string }> {
  return requestJson(`/api/admin/issues/${id}`, {
    method: 'DELETE',
    headers: {
      'X-Admin-Key': adminKey,
    },
  });
}
