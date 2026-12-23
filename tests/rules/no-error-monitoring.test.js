
import { test } from 'node:test';
import assert from 'node:assert/strict';
import rule from '../../src/rules/no-error-monitoring.js';

const project = (files) => ({
  files: Object.keys(files),
  read: (f) => files[f] ?? '',
  lines: (f) => (files[f] ?? '').split('\n'),
  has: (re) => Object.keys(files).some((f) => re.test(f)),
});

test('does not flag a project with Sentry installed', () => {
  assert.deepEqual(
    rule.check(project({
      'package.json': JSON.stringify({
        dependencies: {
          '@sentry/nextjs': '^8.0.0',
        },
      }),
    })),
    [],
  );
});

test('does not flag a project with PostHog installed', () => {
  assert.deepEqual(
    rule.check(project({
      'package.json': JSON.stringify({
        dependencies: {
          'posthog-js': '^1.0.0',
        },
      }),
    })),
    [],
  );
});

test('flags a project without error monitoring once', () => {
  const findings = rule.check(project({
    'package.json': JSON.stringify({
      dependencies: {
        react: '^19.0.0',
      },
    }),
  }));

  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, 'package.json');
});

test('does not flag a project without package.json', () => {
  assert.deepEqual(
    rule.check(project({
      'index.html': '<html></html>',
    })),
    [],
  );
});
