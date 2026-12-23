import { test } from 'node:test';
import assert from 'node:assert/strict';
import rule from '../../src/rules/no-privacy-policy.js';

const project = (files) => ({
  files: Object.keys(files),
  read: (f) => files[f] ?? '',
  lines: (f) => (files[f] ?? '').split('\n'),
  has: (re) => Object.keys(files).some((f) => re.test(f)),
});

const signup = { 'src/Signup.tsx': 'supabase.auth.signUp({ email, password })' };

test('no-privacy-policy flags the signup file once when there is no policy', () => {
  const findings = rule.check(project(signup));
  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, 'src/Signup.tsx');
});

test('no-privacy-policy accepts a local privacy page', () => {
  const app = project({ ...signup, 'app/privacy/page.tsx': '<h1>Privacy policy</h1>' });
  assert.deepEqual(rule.check(app), []);
});

test('no-privacy-policy still flags signup with only an Apple privacy manifest', () => {
  const app = project({ ...signup, 'ios/PrivacyInfo.xcprivacy': '<plist />' });
  const findings = rule.check(app);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, 'src/Signup.tsx');
});

test('no-privacy-policy accepts a policy linked from a separate footer', () => {
  const app = project({
    ...signup,
    'src/Footer.tsx': '<a href="https://example.com/privacy">Privacy</a>',
  });
  assert.deepEqual(rule.check(app), []);
});
