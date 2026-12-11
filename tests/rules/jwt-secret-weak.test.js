import { test } from 'node:test';
import assert from 'node:assert/strict';
import rule from '../../src/rules/jwt-secret-weak.js';

const project = (files) => ({
  files: Object.keys(files),
  read: (f) => files[f] ?? '',
  lines: (f) => (files[f] ?? '').split('\n'),
  has: (re) => Object.keys(files).some((f) => re.test(f)),
});

test('jwt-secret-weak does not flag a secret read from the environment', () => {
  assert.deepEqual(
    rule.check(project({ 'src/auth.ts': 'jwt.sign(payload, process.env.JWT_SECRET)' })),
    [],
  );
});

test('jwt-secret-weak does not flag a hard-coded secret of 32 characters', () => {
  assert.deepEqual(
    rule.check(project({ 'src/auth.ts': "jwt.sign(payload, 'Xk9mQ2pL7vN4wR8tY3bC6dF1gH5jK0sZ')" })),
    [],
  );
});

test('jwt-secret-weak flags jwt.verify with a placeholder secret once', () => {
  const findings = rule.check(project({ 'src/auth.ts': "jwt.verify(token, 'changeme')" }));
  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, 'src/auth.ts');
  assert.equal(findings[0].line, 1);
});

test('jwt-secret-weak flags a short secret once when the first argument is an array', () => {
  const findings = rule.check(project({ 'src/auth.ts': "jwt.sign([a, b], 'short')" }));
  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, 'src/auth.ts');
});

test('jwt-secret-weak does not flag a secret interpolated into a template literal', () => {
  assert.deepEqual(
    rule.check(project({ 'src/auth.ts': 'jwt.sign(payload, `${process.env.JWT_SECRET}`)' })),
    [],
  );
});
