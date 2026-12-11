import { requireAdminKey } from '../../../_lib/auth';
import { createCuratedIssue, listCuratedIssues } from '../../../_lib/curated';
import { errorResponse, jsonResponse, parseJsonBody, validateCuratedInput } from '../../../_lib/http';
import type { Env } from '../../../_lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const authError = requireAdminKey(request, env);
  if (authError) return authError;

  try {
    const issues = await listCuratedIssues(env.DB, { includeAll: true });
    return jsonResponse({ issues });
  } catch (err) {
    return errorResponse(
      err instanceof Error ? err.message : 'Failed to list curated issues.',
      500,
      'DB_READ_FAILED'
    );
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const authError = requireAdminKey(request, env);
  if (authError) return authError;

  const body = await parseJsonBody<Record<string, unknown>>(request);
  if (!body) {
    return errorResponse('Request body must be valid JSON.', 400, 'INVALID_JSON');
  }

  const validation = validateCuratedInput(body);
  if (!validation.ok) {
    return errorResponse(validation.error, 400, 'VALIDATION_ERROR');
  }

  try {
    const created = await createCuratedIssue(env.DB, validation.data);
    return jsonResponse({ issue: created, message: 'Curated issue guide created.' }, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to create curated issue.';
    if (msg.toLowerCase().includes('unique')) {
      return errorResponse('A curated guide for this GitHub issue URL already exists.', 409, 'DUPLICATE_ISSUE');
    }
    return errorResponse(msg, 500, 'DB_WRITE_FAILED');
  }
};
