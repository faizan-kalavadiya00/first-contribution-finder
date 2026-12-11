import { jsonResponse } from '../_lib/http';
import type { Env } from '../_lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const countRow = await env.DB.prepare('SELECT COUNT(*) AS total FROM curated_issues').first<{ total: number }>();
    return jsonResponse({
      ok: true,
      curatedCount: countRow?.total ?? 0,
      hasGitHubToken: Boolean(env.GITHUB_TOKEN?.trim()),
      adminConfigured: Boolean(env.ADMIN_KEY?.trim()),
    });
  } catch (err) {
    return jsonResponse(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Database health check failed.',
      },
      500
    );
  }
};
