import { errorResponse } from './http';
import type { Env } from './types';

function timingSafeEqualString(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  const maxLen = Math.max(aBytes.length, bBytes.length);
  let diff = aBytes.length ^ bBytes.length;
  for (let i = 0; i < maxLen; i += 1) {
    const aByte = i < aBytes.length ? aBytes[i] : 0;
    const bByte = i < bBytes.length ? bBytes[i] : 0;
    diff |= aByte ^ bByte;
  }
  return diff === 0;
}

export function requireAdminKey(request: Request, env: Env): Response | null {
  const configuredKey = env.ADMIN_KEY?.trim();
  if (!configuredKey) {
    return errorResponse(
      'Admin access is not configured on this server. Set ADMIN_KEY as a Cloudflare Pages secret (or in .dev.vars for local development).',
      503,
      'ADMIN_NOT_CONFIGURED'
    );
  }

  const providedKey = request.headers.get('X-Admin-Key')?.trim() ?? '';
  if (!providedKey) {
    return errorResponse('Admin key header (X-Admin-Key) is required.', 401, 'ADMIN_KEY_MISSING');
  }

  if (!timingSafeEqualString(providedKey, configuredKey)) {
    return errorResponse('Invalid admin key. Double-check your server secret and try again.', 403, 'ADMIN_KEY_INVALID');
  }

  return null;
}
