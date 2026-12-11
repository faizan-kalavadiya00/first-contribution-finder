import { listCuratedIssues, listCuratedLanguages } from '../../_lib/curated';
import { errorResponse, jsonResponse } from '../../_lib/http';
import type { Env } from '../../_lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const url = new URL(request.url);
    const q = url.searchParams.get('q') ?? undefined;
    const language = url.searchParams.get('language') ?? undefined;
    const difficulty = url.searchParams.get('difficulty') ?? undefined;
    const estimatedTime = url.searchParams.get('time') ?? undefined;

    const [issues, languages] = await Promise.all([
      listCuratedIssues(env.DB, { q, language, difficulty, estimatedTime }),
      listCuratedLanguages(env.DB),
    ]);

    return jsonResponse({
      issues,
      languages,
      total: issues.length,
    });
  } catch (err) {
    return errorResponse(
      err instanceof Error ? err.message : 'Unable to load curated issues from D1.',
      500,
      'DB_READ_FAILED'
    );
  }
};
