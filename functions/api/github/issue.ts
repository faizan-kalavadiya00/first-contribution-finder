import { fetchGitHubIssueDetail, GitHubApiError } from '../../_lib/github';
import { errorResponse, jsonResponse } from '../../_lib/http';
import type { Env } from '../../_lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const owner = (url.searchParams.get('owner') ?? '').trim();
  const repo = (url.searchParams.get('repo') ?? '').trim();
  const numberRaw = url.searchParams.get('number') ?? '';
  const issueNumber = Number(numberRaw);

  if (!owner || !repo || !Number.isInteger(issueNumber) || issueNumber <= 0) {
    return errorResponse('Valid owner, repo, and positive integer issue number are required.', 400, 'INVALID_PARAMS');
  }

  try {
    const result = await fetchGitHubIssueDetail(env, owner, repo, issueNumber);
    return jsonResponse(result);
  } catch (err) {
    if (err instanceof GitHubApiError) {
      return errorResponse(err.message, err.status, err.code, {
        rateLimit: err.rateLimit,
      });
    }
    return errorResponse(
      err instanceof Error ? err.message : 'Unable to fetch GitHub issue details.',
      500,
      'GITHUB_DETAIL_ERROR'
    );
  }
};
