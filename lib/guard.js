import { createHash, timingSafeEqual } from 'crypto';

// A salted hash of the visitor's IP. We never store the raw IP.
export function ipHash(request) {
  const fwd = request.headers.get('x-forwarded-for') || '';
  const ip = fwd.split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown';
  return createHash('sha256').update((process.env.IP_SALT || 'portfolio') + ip).digest('hex').slice(0, 32);
}

// Browsers send Origin on POST. If it is present it must be this site (blocks other sites posting for a visitor).
export function sameOrigin(request) {
  const o = request.headers.get('origin');
  if (!o) return true;
  try { return new URL(o).host === request.headers.get('host'); } catch (_) { return false; }
}

// Constant-time comparison of the admin key (hash first so different lengths never throw).
export function adminOk(request) {
  const want = process.env.ADMIN_KEY;
  const got = request.headers.get('x-admin-key') || '';
  if (!want || want.length < 8) return false;
  const a = createHash('sha256').update(want).digest();
  const b = createHash('sha256').update(got).digest();
  return timingSafeEqual(a, b);
}

// trim, drop control characters, cap the length
export function clean(v, max, keepNewlines = false) {
  const re = keepNewlines ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g;
  return String(v == null ? '' : v).replace(re, '').trim().slice(0, max);
}
