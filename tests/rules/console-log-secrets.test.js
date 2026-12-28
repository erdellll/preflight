import { test } from 'node:test';
import assert from 'node:assert/strict';
import rule from '../../src/rules/console-log-secrets.js';

const project = (files) => ({
  files: Object.keys(files),
  read: (f) => files[f] ?? '',
  lines: (f) => (files[f] ?? '').split('\n'),
  has: (re) => Object.keys(files).some((f) => re.test(f)),
});

test('console-log-secrets does not flag a plain message that mentions a password', () => {
  assert.deepEqual(
    rule.check(project({ 'src/auth.js': "console.log('password reset email sent')" })),
    [],
  );
});

test('console-log-secrets flags a logged password property once and names it', () => {
  const findings = rule.check(project({ 'src/auth.js': 'console.log(user.password)' }));
  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, 'src/auth.js');
  assert.match(findings[0].message, /user\.password/);
});

test('console-log-secrets flags a token interpolated into a template literal once', () => {
  const findings = rule.check(project({ 'src/auth.js': 'console.log(`token: ${token}`)' }));
  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, 'src/auth.js');
});

test('console-log-secrets flags a Python print of an API key once', () => {
  const findings = rule.check(project({ 'app.py': 'print(api_key)' }));
  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, 'app.py');
});
