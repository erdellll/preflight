
import { test } from 'node:test';
import assert from 'node:assert/strict';
import rule from '../../src/rules/stripe-webhook-unverified.js';

const project = (files) => ({
  files: Object.keys(files),
  read: (f) => files[f] ?? '',
  lines: (f) => (files[f] ?? '').split('\n'),
  has: (re) => Object.keys(files).some((f) => re.test(f)),
});

test('flags a Stripe webhook without signature verification', () => {
  const findings = rule.check(project({
    'app/api/webhook/route.ts':
      'export async function POST(req) { if (event.type === "checkout.session.completed") {} }',
  }));

  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, 'app/api/webhook/route.ts');
});

test('does not flag a webhook that verifies its signature', () => {
  assert.deepEqual(rule.check(project({
    'app/api/webhook/route.ts':
      'export async function POST(req) { if (event.type === "checkout.session.completed") {} stripe.webhooks.constructEvent(body, sig, secret); }',
  })), []);
});

test('does not flag when signature verification exists in a shared helper', () => {
  assert.deepEqual(rule.check(project({
    'app/api/webhook/route.ts':
      'export async function POST(req) { if (event.type === "checkout.session.completed") {} }',
    'lib/stripe.ts':
      'stripe.webhooks.constructEvent(b, s, key);',
  })), []);
});

test('does not flag webhook examples in README files', () => {
  assert.deepEqual(rule.check(project({
    'README.md':
      'export async function POST(req) { if (event.type === "checkout.session.completed") {} }',
  })), []);
});
