import { test } from 'node:test';
import assert from 'node:assert/strict';
import rule from '../../src/rules/cors-wildcard.js';

const project = (files) => ({
  files: Object.keys(files),
  read: (f) => files[f] ?? '',
  lines: (f) => (files[f] ?? '').split('\n'),
  has: (re) => Object.keys(files).some((f) => re.test(f)),
});

test('cors-wildcard flags cors() without options once on line 1', () => {
  const findings = rule.check(project({
    'server.js': 'app.use(cors())',
  }));

  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, 'server.js');
  assert.equal(findings[0].line, 1);
});

test('cors-wildcard does not flag an explicit origin list', () => {
  const findings = rule.check(project({
    'server.js': "app.use(cors({ origin: ['https://myapp.com'] }))",
  }));

  assert.deepEqual(findings, []);
});

test('cors-wildcard flags Supabase wildcard headers and suggests corsHeaders', () => {
  const findings = rule.check(project({
    'supabase/functions/hello/index.ts':
      "'Access-Control-Allow-Origin': '*',",
  }));

  assert.equal(findings.length, 1);
  assert.match(findings[0].fix, /corsHeaders/);
});

test('cors-wildcard does not flag CORS examples in README files', () => {
  const findings = rule.check(project({
    'README.md': 'app.use(cors())',
  }));

  assert.deepEqual(findings, []);
});