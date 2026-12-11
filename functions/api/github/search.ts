import { GitHubApiError, searchGitHubIssues } from '../../_lib/github';
import { errorResponse, jsonResponse } from '../../_lib/http';
import type { Env } from '../../_lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const q = url.searchParams.get('q') ?? '';
  const language = url.searchParams.get('language') ?? 'all';
  const label = url.searchParams.get('label') ?? 'good first issue';
  const page = Number(url.searchParams.get('page') ?? '1') || 1;

  try {
    const result = await searchGitHubIssues(env, { q, language, label, page });
    return jsonResponse(result);
  } catch (err) {
    if (err instanceof GitHubApiError) {
      return errorResponse(err.message, err.status, err.code, {
        rateLimit: err.rateLimit,
      });
    }
    return errorResponse(
      err instanceof Error ? err.message : 'Unexpected error querying GitHub.',
      500,
      'GITHUB_SEARCH_ERROR'
    );
  }
};
