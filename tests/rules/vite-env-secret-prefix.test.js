import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixtureProject } from '../helpers.js';
import rule from '../../src/rules/vite-env-secret-prefix.js';

test('vite-env-secret-prefix flags Firebase private keys but allows web API keys', async () => {
  const bad = rule.check(await fixtureProject('vite-env-secret-prefix', 'bad'));
  assert.ok(
    bad.some((finding) => finding.message.includes('EXPO_PUBLIC_FIREBASE_PRIVATE_KEY')),
    'a Firebase private key must not use a public env prefix',
  );

  const client = rule.check({
    files: ['src/client.ts'],
    read: () => 'const key = import.meta.env.EXPO_PUBLIC_FIREBASE_PRIVATE_KEY;',
  });
  assert.ok(
    client.some((finding) => finding.message.includes('EXPO_PUBLIC_FIREBASE_PRIVATE_KEY')),
    'client-code references must not inherit the web-key exemption',
  );

  const good = rule.check(await fixtureProject('vite-env-secret-prefix', 'good'));
  assert.deepEqual(good, [], 'Firebase web API keys are public by design');
});
