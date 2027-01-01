import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createRequestRateLimiter,
  DEFAULT_MAX_RATE_LIMIT_KEYS,
  parseMaxRateLimitKeys,
} from '../server/rateLimit.mjs';

test('preserves per-IP sliding-window rate limiting and exact window boundary', () => {
  let now = 1_000;
  const limiter = createRequestRateLimiter({
    windowMs: 60_000,
    maxRequests: 2,
    maxKeys: 100,
    now: () => now,
  });

  limiter.assertAllowed('10.0.0.1');
  now = 1_500;
  limiter.assertAllowed('10.0.0.1');
  assert.throws(() => limiter.assertAllowed('10.0.0.1'), /频繁/);

  // Other IPs are tracked independently.
  limiter.assertAllowed('10.0.0.2');
  assert.equal(limiter.size, 2);

  // Just before the first timestamp expires: still blocked.
  now = 60_999;
  assert.throws(() => limiter.assertAllowed('10.0.0.1'), /频繁/);

  // Exactly at windowMs after the first timestamp: first request expires, allowed again.
  now = 61_000;
  limiter.assertAllowed('10.0.0.1');
  assert.throws(() => limiter.assertAllowed('10.0.0.1'), /频繁/);
});

test('lazily sweeps expired IP keys every windowMs and retains active keys', () => {
  let now = 0;
  const limiter = createRequestRateLimiter({
    windowMs: 60_000,
    maxRequests: 12,
    maxKeys: 10_000,
    now: () => now,
  });

  for (let i = 0; i < 500; i++) {
    limiter.assertAllowed(`198.51.100.${i}`);
  }
  assert.equal(limiter.size, 500);

  // Record a newer active IP halfway through the window.
  now = 30_000;
  limiter.assertAllowed('203.0.113.1');
  assert.equal(limiter.size, 501);

  // Boundary check: at t = 60_000, keys from t = 0 have latest <= now - windowMs (0 <= 0)
  // so they are evicted, while the key from t = 30_000 is retained.
  now = 60_000;
  limiter.assertAllowed('203.0.113.2');
  assert.equal(limiter.size, 2);

  // After another full window, all previous keys expire leaving only the new requester.
  now = 120_000;
  limiter.assertAllowed('203.0.113.3');
  assert.equal(limiter.size, 1);
});

test('enforces maxKeys cap with 频繁 error, preserves existing keys, and frees expired keys under pressure', () => {
  let now = 0;
  const limiter = createRequestRateLimiter({
    windowMs: 60_000,
    maxRequests: 3,
    maxKeys: 3,
    now: () => now,
  });

  limiter.assertAllowed('ip-1');
  now = 10_000;
  limiter.assertAllowed('ip-2');
  now = 20_000;
  limiter.assertAllowed('ip-3');
  assert.equal(limiter.size, 3);

  // Existing keys remain allowed within their own per-IP quota without growing Map size.
  now = 25_000;
  limiter.assertAllowed('ip-1');
  assert.equal(limiter.size, 3);

  // Unknown key when full and nothing expired: rejected with 频繁 (maps to HTTP 400).
  assert.throws(() => limiter.assertAllowed('ip-4'), /频繁/);
  assert.equal(limiter.size, 3);

  // At t = 70_000, ip-2 (latest 10_000) is expired even if periodic sweep already ran at 60_000.
  now = 60_000;
  assert.throws(() => limiter.assertAllowed('ip-4'), /频繁/);
  assert.equal(limiter.size, 3);

  // Capacity pressure at t = 70_000 (< 60_000 + 60_000) must still sweep expired ip-2.
  now = 70_000;
  limiter.assertAllowed('ip-4');
  assert.equal(limiter.size, 3);
  // Map now holds ip-3 (20_000), ip-1 (25_000), ip-4 (70_000); ip-5 is still blocked.
  assert.throws(() => limiter.assertAllowed('ip-5'), /频繁/);
  assert.equal(limiter.size, 3);
});

test('handles backwards clock steps without dropping active keys or leaking expired keys', () => {
  let now = 10_000;
  const limiter = createRequestRateLimiter({
    windowMs: 60_000,
    maxRequests: 1,
    maxKeys: 10,
    now: () => now,
  });

  limiter.assertAllowed('ip-a');
  // Simulated NTP step-back.
  now = 9_000;
  limiter.assertAllowed('ip-b');
  assert.equal(limiter.size, 2);

  // At t = 69_500: ip-b (9_000) expired, ip-a (10_000) still active.
  now = 69_500;
  assert.throws(() => limiter.assertAllowed('ip-a'), /频繁/);
  assert.equal(limiter.size, 1);

  // At t = 130_000: all prior keys expired and cleaned up.
  now = 130_000;
  limiter.assertAllowed('ip-c');
  assert.equal(limiter.size, 1);
});

test('parseMaxRateLimitKeys accepts positive integers and falls back safely on invalid values', () => {
  assert.equal(parseMaxRateLimitKeys(undefined), DEFAULT_MAX_RATE_LIMIT_KEYS);
  assert.equal(parseMaxRateLimitKeys(''), DEFAULT_MAX_RATE_LIMIT_KEYS);
  assert.equal(parseMaxRateLimitKeys('   '), DEFAULT_MAX_RATE_LIMIT_KEYS);
  assert.equal(parseMaxRateLimitKeys('5000'), 5000);
  assert.equal(parseMaxRateLimitKeys(' 250 '), 250);
  assert.equal(parseMaxRateLimitKeys(100), 100);
  for (const invalid of ['0', '-10', '1.5', 'abc', 'Infinity', 0, -1, NaN, Infinity]) {
    assert.equal(parseMaxRateLimitKeys(invalid), DEFAULT_MAX_RATE_LIMIT_KEYS);
  }
});
