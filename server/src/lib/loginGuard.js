import rateLimit from 'express-rate-limit';

// Failed-login protection for both login endpoints.
//
// Two layers, because either one alone is bypassable:
//  1. Per-IP limiter: 10 failed attempts per 15 minutes. Successful logins do not
//     count (skipSuccessfulRequests), so a real user is never pushed out by
//     someone else's guessing. Keyed on req.ip, which is the real client address
//     because the API trusts one proxy hop (Vercel).
//  2. Per-account lockout: 5 failed attempts for the same email in 15 minutes
//     locks that account for 15 minutes, from any IP. This is what stops a
//     distributed attempt, and it also covers requests that reach the Render
//     origin directly instead of through Vercel.

const WINDOW_MS = 15 * 60 * 1000;
const MAX_IP_FAILURES = 10;
const MAX_ACCOUNT_FAILURES = 5;

// The client address, taken from the proxy headers rather than req.ip: behind
// Vercel's rewrite the hop count can vary, which would otherwise split one
// visitor across several counters. Vercel sets x-real-ip to the connecting
// address and puts it first in x-forwarded-for. IPv6 keys collapse to the /64
// so a single host cannot rotate addresses inside its own block.
function clientKey(req) {
  const real = req.headers['x-real-ip'];
  const forwarded = req.headers['x-forwarded-for'];
  let ip =
    (typeof real === 'string' && real.trim()) ||
    (typeof forwarded === 'string' && forwarded.split(',')[0].trim()) ||
    req.ip ||
    'unknown';
  if (ip.includes(':')) ip = `${ip.split(':').slice(0, 4).join(':')}::/64`;
  return ip;
}

export const loginIpLimiter = rateLimit({
  windowMs: WINDOW_MS,
  max: MAX_IP_FAILURES,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: clientKey,
  message: { error: 'Too many login attempts. Please try again in 15 minutes.' },
});

const failures = new Map();

const keyFor = (email) => String(email || '').trim().toLowerCase();

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of failures) {
    const expired = entry.lockedUntil ? entry.lockedUntil <= now : now - entry.firstAt > WINDOW_MS;
    if (expired) failures.delete(key);
  }
}, 60 * 1000).unref?.();

export function accountLockout(req, res, next) {
  const key = keyFor(req.body?.email);
  if (!key) return next();
  const entry = failures.get(key);
  if (entry?.lockedUntil && entry.lockedUntil > Date.now()) {
    const retryAfter = Math.ceil((entry.lockedUntil - Date.now()) / 1000);
    res.set('Retry-After', String(retryAfter));
    return res.status(429).json({
      error: 'Too many failed attempts for this account. Please try again in 15 minutes.',
    });
  }
  return next();
}

export function recordLoginFailure(email) {
  const key = keyFor(email);
  if (!key) return;
  const now = Date.now();
  const entry = failures.get(key) || { count: 0, firstAt: now, lockedUntil: 0 };
  if (now - entry.firstAt > WINDOW_MS) {
    entry.count = 0;
    entry.firstAt = now;
    entry.lockedUntil = 0;
  }
  entry.count += 1;
  if (entry.count >= MAX_ACCOUNT_FAILURES) entry.lockedUntil = now + WINDOW_MS;
  failures.set(key, entry);
}

export function clearLoginFailures(email) {
  const key = keyFor(email);
  if (key) failures.delete(key);
}
