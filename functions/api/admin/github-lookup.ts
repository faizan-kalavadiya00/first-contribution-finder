import { requireAdminKey } from '../../_lib/auth';
import { fetchGitHubIssueDetail, GitHubApiError } from '../../_lib/github';
import { errorResponse, jsonResponse, parseGitHubIssueUrl, parseJsonBody } from '../../_lib/http';
import type { Env } from '../../_lib/types';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const authError = requireAdminKey(request, env);
  if (authError) return authError;

  const body = await parseJsonBody<{ issueUrl?: string }>(request);
  const issueUrl = typeof body?.issueUrl === 'string' ? body.issueUrl.trim() : '';
  const parsed = parseGitHubIssueUrl(issueUrl);
  if (!parsed) {
    return errorResponse(
      'Please enter a valid GitHub issue URL (for example, https://github.com/owner/repo/issues/123).',
      400,
      'INVALID_GITHUB_URL'
    );
  }

  try {
    const result = await fetchGitHubIssueDetail(env, parsed.owner, parsed.repo, parsed.number);
    return jsonResponse({
      issue: result.issue,
      today: new Date().toISOString().slice(0, 10),
    });
  } catch (err) {
    if (err instanceof GitHubApiError) {
      return errorResponse(err.message, err.status, err.code);
    }
    return errorResponse(
      err instanceof Error ? err.message : 'Unable to look up GitHub issue metadata.',
      500,
      'GITHUB_LOOKUP_ERROR'
    );
  }
};
