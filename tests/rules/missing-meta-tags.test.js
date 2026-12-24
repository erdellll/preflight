import { test } from 'node:test';
import assert from 'node:assert/strict';
import rule from '../../src/rules/missing-meta-tags.js';

const project = (files) => ({
  files: Object.keys(files),
  read: (f) => files[f] ?? '',
  lines: (f) => (files[f] ?? '').split('\n'),
  has: (re) => Object.keys(files).some((f) => re.test(f)),
});

test('missing-meta-tags accepts an HTML page with all three tags', () => {
  const html = '<title>Shop</title><meta name="description" content="A shop"><meta property="og:image" content="/og.png">';
  assert.deepEqual(rule.check(project({ 'index.html': html })), []);
});

test('missing-meta-tags reports both missing tags in one finding', () => {
  const findings = rule.check(project({ 'index.html': '<title>Shop</title>' }));
  assert.equal(findings.length, 1);
  assert.match(findings[0].message, /meta description/);
  assert.match(findings[0].message, /og:image/);
});

test('missing-meta-tags ignores Supabase email templates', () => {
  assert.deepEqual(rule.check(project({ 'supabase/templates/index.html': 'Welcome' })), []);
});

test('missing-meta-tags accepts a Next.js metadata export with a file-based share image', () => {
  const files = {
    'app/layout.tsx': "export const metadata = { title: 'Shop', description: 'A shop' }",
    'app/opengraph-image.png': '',
  };
  assert.deepEqual(rule.check(project(files)), []);
});
