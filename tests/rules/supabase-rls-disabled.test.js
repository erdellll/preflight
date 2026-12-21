import { test } from 'node:test';
import assert from 'node:assert/strict';
import rule from '../../src/rules/supabase-rls-disabled.js';

const project = (files) => ({
  files: Object.keys(files),
  read: (f) => files[f] ?? '',
  lines: (f) => (files[f] ?? '').split('\n'),
  has: (re) => Object.keys(files).some((f) => re.test(f)),
});

test('supabase-rls-disabled flags a table created without row-level security', () => {
  const findings = rule.check(
    project({ 'supabase/migrations/001.sql': 'create table profiles (id uuid);' }),
  );
  assert.equal(findings.length, 1);
  assert.equal(findings[0].line, 1);
  assert.match(findings[0].message, /profiles/);
});

test('supabase-rls-disabled does not flag a table with row-level security enabled', () => {
  assert.deepEqual(
    rule.check(
      project({
        'supabase/migrations/001.sql':
          'create table profiles (id uuid);\nalter table profiles enable row level security;',
      }),
    ),
    [],
  );
});

test('supabase-rls-disabled matches quoted and schema-qualified names across files', () => {
  assert.deepEqual(
    rule.check(
      project({
        'supabase/migrations/001.sql': 'create table public.profiles (id uuid);',
        'supabase/migrations/002.sql':
          'alter table "public"."profiles" enable row level security;',
      }),
    ),
    [],
  );
});

test('supabase-rls-disabled ignores projects that do not use Supabase', () => {
  assert.deepEqual(
    rule.check(project({ 'db/schema.sql': 'create table profiles (id uuid);' })),
    [],
  );
});
