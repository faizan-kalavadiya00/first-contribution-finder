import { requireAdminKey } from '../../../_lib/auth';
import { deleteCuratedIssue, updateCuratedIssue } from '../../../_lib/curated';
import { errorResponse, jsonResponse, parseJsonBody, validateCuratedInput } from '../../../_lib/http';
import type { Env } from '../../../_lib/types';

function parseId(raw: string | string[] | undefined): number | null {
  if (typeof raw !== 'string') return null;
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export const onRequestPut: PagesFunction<Env> = async ({ request, params, env }) => {
  const authError = requireAdminKey(request, env);
  if (authError) return authError;

  const id = parseId(params.id);
  if (!id) {
    return errorResponse('Invalid curated issue ID.', 400, 'INVALID_ID');
  }

  const body = await parseJsonBody<Record<string, unknown>>(request);
  if (!body) {
    return errorResponse('Request body must be valid JSON.', 400, 'INVALID_JSON');
  }

  const validation = validateCuratedInput(body);
  if (!validation.ok) {
    return errorResponse(validation.error, 400, 'VALIDATION_ERROR');
  }

  try {
    const updated = await updateCuratedIssue(env.DB, id, validation.data);
    if (!updated) {
      return errorResponse('Curated issue guide not found.', 404, 'ISSUE_NOT_FOUND');
    }
    return jsonResponse({ issue: updated, message: 'Curated issue guide updated.' });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to update curated issue.';
    if (msg.toLowerCase().includes('unique')) {
      return errorResponse('Another curated guide already uses that GitHub issue URL.', 409, 'DUPLICATE_ISSUE');
    }
    return errorResponse(msg, 500, 'DB_WRITE_FAILED');
  }
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, params, env }) => {
  const authError = requireAdminKey(request, env);
  if (authError) return authError;

  const id = parseId(params.id);
  if (!id) {
    return errorResponse('Invalid curated issue ID.', 400, 'INVALID_ID');
  }

  try {
    const deleted = await deleteCuratedIssue(env.DB, id);
    if (!deleted) {
      return errorResponse('Curated issue guide not found.', 404, 'ISSUE_NOT_FOUND');
    }
    return jsonResponse({ ok: true, message: 'Curated issue guide deleted.' });
  } catch (err) {
    return errorResponse(
      err instanceof Error ? err.message : 'Failed to delete curated issue.',
      500,
      'DB_DELETE_FAILED'
    );
  }
};
