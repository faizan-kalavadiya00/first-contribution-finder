import { requireAdminKey } from '../../_lib/auth';
import { jsonResponse } from '../../_lib/http';
import type { Env } from '../../_lib/types';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const authError = requireAdminKey(request, env);
  if (authError) return authError;

  return jsonResponse({
    ok: true,
    message: 'Admin key verified.',
  });
};
