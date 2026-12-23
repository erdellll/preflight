import { test } from 'node:test';
import assert from 'node:assert/strict';
import rule from '../../src/rules/stripe-webhook-unverified.js';

const project = (files) => ({
  files: Object.keys(files),
  read: (f) => files[f] ?? '',
  lines: (f) => (files[f] ?? '').split('\n'),
  has: (re) => Object.keys(files).some((f) => re.test(f)),
});

const unverifiedHandler =
  "export async function POST(req) { if (event.type === 'checkout.session.completed') {} }";

test('stripe-webhook-unverified flags a webhook without signature verification', () => {
  const findings = rule.check(project({ 'app/api/webhook/route.ts': unverifiedHandler }));

  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, 'app/api/webhook/route.ts');
});

test('stripe-webhook-unverified does not flag a handler that verifies the signature', () => {
  const handler = `${unverifiedHandler}\nstripe.webhooks.constructEvent(body, sig, secret)`;

  assert.deepEqual(rule.check(project({ 'app/api/webhook/route.ts': handler })), []);
});

test('stripe-webhook-unverified does not flag a handler when a shared helper verifies the signature', () => {
  assert.deepEqual(
    rule.check(
      project({
        'app/api/webhook/route.ts': unverifiedHandler,
        'lib/stripe.ts': 'stripe.webhooks.constructEvent(b, s, key)',
      }),
    ),
    [],
  );
});

test('stripe-webhook-unverified ignores webhook-like text in non-code files', () => {
  assert.deepEqual(rule.check(project({ 'README.md': unverifiedHandler })), []);
});
