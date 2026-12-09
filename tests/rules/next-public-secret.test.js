import { test } from 'node:test';
import assert from 'node:assert/strict';
import rule from '../../src/rules/next-public-secret.js';

const project = (files) => ({
  files: Object.keys(files),
  read: (f) => files[f] ?? '',
  lines: (f) => (files[f] ?? '').split('\n'),
  has: (re) => Object.keys(files).some((f) => re.test(f)),
});

test('next-public-secret flags a Stripe secret key in .env.local once', () => {
  const findings = rule.check(project({
    '.env.local': 'NEXT_PUBLIC_STRIPE_SECRET_KEY=sk_test_123',
  }));
  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, '.env.local');
  assert.match(findings[0].message, /NEXT_PUBLIC_STRIPE_SECRET_KEY/);
});

test('next-public-secret does not flag a Supabase anon key', () => {
  assert.deepEqual(
    rule.check(project({ '.env.local': 'NEXT_PUBLIC_SUPABASE_ANON_KEY=abc' })),
    [],
  );
});

test('next-public-secret does not flag a Firebase web API key', () => {
  assert.deepEqual(
    rule.check(project({ '.env.local': 'NEXT_PUBLIC_FIREBASE_API_KEY=abc' })),
    [],
  );
});

test('next-public-secret flags an empty service-role key in .env.example once', () => {
  const findings = rule.check(project({
    '.env.example': 'NEXT_PUBLIC_SERVICE_ROLE_KEY=',
  }));
  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, '.env.example');
});

test('next-public-secret flags repeated source references only once', () => {
  const findings = rule.check(project({
    'src/lib/ai.ts': 'const first = process.env.NEXT_PUBLIC_OPENAI_API_KEY;\nconst second = process.env.NEXT_PUBLIC_OPENAI_API_KEY;',
  }));
  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, 'src/lib/ai.ts');
});

test('next-public-secret flags a mixed-case secret name in source', () => {
  const findings = rule.check(project({
    'src/config.ts': 'export const secret = process.env.NEXT_PUBLIC_ApiSecret;',
  }));
  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, 'src/config.ts');
  assert.match(findings[0].message, /NEXT_PUBLIC_ApiSecret/);
});

test('next-public-secret does not flag a mixed-case Stripe publishable key', () => {
  assert.deepEqual(
    rule.check(project({
      'src/config.ts': 'export const key = process.env.NEXT_PUBLIC_StripePublishableKey;',
    })),
    [],
  );
});
