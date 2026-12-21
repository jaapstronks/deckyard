/**
 * The image carries the OpenAPI spec the server answers at
 * `/api/v1/openapi.yaml`. `.dockerignore` keeps the rest of `docs/` out, and
 * Docker applies its rules in order: the exception has to follow the rule it
 * is an exception to, and a bare `docs` excludes the directory for good.
 *
 * Run with: node --test tests/image-openapi-spec.test.js
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('.dockerignore lets docs/openapi.yaml through, and nothing else of docs', () => {
  const rules = readFileSync(
    new URL('../.dockerignore', import.meta.url),
    'utf8',
  )
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^!?\/?docs\b/.test(line));
  assert.deepEqual(rules, ['docs/*', '!docs/openapi.yaml']);
});
