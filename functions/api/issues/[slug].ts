import { getCuratedIssueBySlug } from '../../_lib/curated';
import { errorResponse, jsonResponse } from '../../_lib/http';
import type { Env } from '../../_lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const slug = typeof params.slug === 'string' ? params.slug.trim() : '';
  if (!slug) {
    return errorResponse('Issue slug is required.', 400, 'SLUG_REQUIRED');
  }

  try {
    const issue = await getCuratedIssueBySlug(env.DB, slug);
    if (!issue) {
      return errorResponse('Curated issue guide not found.', 404, 'ISSUE_NOT_FOUND');
    }
    return jsonResponse({ issue });
  } catch (err) {
    return errorResponse(
      err instanceof Error ? err.message : 'Unable to load curated issue guide.',
      500,
      'DB_READ_FAILED'
    );
  }
};
