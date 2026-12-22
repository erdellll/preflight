import { test } from 'node:test';
import assert from 'node:assert/strict';
import rule from '../../src/rules/secret-in-client.js';

// Built at run time so GitHub's secret scanning does not block the push.
const FAKE_KEY = ['sk', 'live', 'x'.repeat(24)].join('_');
const KEY_LINE = `const key = '${FAKE_KEY}';`;

const project = (files) => ({
  files: Object.keys(files),
  read: (f) => files[f] ?? '',
  lines: (f) => (files[f] ?? '').split('\n'),
  has: (re) => Object.keys(files).some((f) => re.test(f)),
});

test('secret-in-client flags a live key in client code once on line 1', () => {
  const findings = rule.check(project({ 'src/pay.js': KEY_LINE }));
  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, 'src/pay.js');
  assert.equal(findings[0].line, 1);
});

test('secret-in-client does not flag the same key in server code', () => {
  assert.deepEqual(rule.check(project({ 'api/pay.js': KEY_LINE })), []);
});

test('secret-in-client does not flag a key read from the environment', () => {
  assert.deepEqual(
    rule.check(project({ 'src/pay.js': 'const key = process.env.STRIPE_SECRET_KEY;' })),
    [],
  );
});

test("secret-in-client does not flag a file that starts with 'use server'", () => {
  assert.deepEqual(rule.check(project({ 'src/pay.js': `'use server';\n${KEY_LINE}` })), []);
});
