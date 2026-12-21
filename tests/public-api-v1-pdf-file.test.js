/**
 * GET /api/v1/presentations/:id/export/pdf-slides.pdf: the PDF file on the
 * public API. Pinned here: who gets it (key, export scope, deck access,
 * organization, daily limit), what is in it (language, audience, selection)
 * and that a refused or abandoned request hands out no content.
 *
 * Handler-import level against the database double, like
 * tests/public-api-v1-exports.test.js; the bodies are rendered in Chrome.
 *
 * Run with: node --test tests/public-api-v1-pdf-file.test.js
 */

import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { userIdFor, userRows } from './helpers/identity-fixtures.js';
import { seedRow } from './helpers/theme-seed.js';
import { healthKeys } from './helpers/instance-health.js';

process.env.AUTH_SECRET = ['pdf', 'file', 'test', 'auth']
  .join('-')
  .padEnd(40, '0');
process.env.DEFAULT_ORGANIZATION_ID = '00000000-0000-0000-0000-0000000000aa';
process.env.STORAGE_MODE = 'postgres';

const ORG = process.env.DEFAULT_ORGANIZATION_ID;
const OTHER_ORG = '00000000-0000-0000-0000-0000000000bb';
const KEY_OWNER = 'owner@example.com';
const COLLEAGUE = 'colleague@example.com';
const KEY_ID = 'key-1';

const OWN = 'd0000001-0000-4000-8000-000000000001';
const SHARED = 'd0000002-0000-4000-8000-000000000002';
const PRIVATE = 'd0000003-0000-4000-8000-000000000003';
const OTHER_ORG_DECK = 'd0000004-0000-4000-8000-000000000004';
const UNKNOWN = '00000000-0000-4000-8000-00000000dead';

const { createFakeDb } = await import('./helpers/fake-db.js');
const { __setTestDb } = await import('../server/db/client.js');
const { initializeStorage } = await import('../server/db/lifecycle.js');
const { handlePublicApiV1 } =
  await import('../server/routes/public-api/v1/index.js');
const { handleExports } =
  await import('../server/routes/public-api/v1/exports.js');
const { extractPdfText } = await import('../server/utils/pdf-extract/index.js');
const { closePuppeteerBrowser, resolveChromeExecutablePath } =
  await import('../server/utils/puppeteer-browser.js');

const isCi = /^(1|true|yes)$/i.test(String(process.env.CI || '').trim());
const skip =
  !isCi && !(await resolveChromeExecutablePath())
    ? 'no Chrome/Chromium found'
    : false;

const slides = (word) => [
  { id: 's1', type: 'title-slide', content: { title: `${word} one` } },
  {
    id: 's2',
    type: 'title-slide',
    content: { title: `${word} editors only` },
    visibility: { hideFromViewers: true },
  },
  {
    id: 's3',
    type: 'title-slide',
    content: { title: `${word} not exported` },
    visibility: { hideInExport: true },
  },
  { id: 's4', type: 'title-slide', content: { title: `${word} four` } },
];

function deckRow({ id, owner, visibility = 'private', org = ORG }) {
  return {
    id,
    organization_id: org,
    owner_email: owner,
    created_by: owner,
    updated_by: owner,
    owner_user_id: userIdFor(owner),
    created_by_user_id: userIdFor(owner),
    updated_by_user_id: userIdFor(owner),
    title: 'Export Me',
    description: null,
    theme: '00000000-0000-4000-8000-0000000000ba',
    lang: 'nl',
    visibility,
    revision: 1,
    settings: {},
    i18n: {
      active: 'nl',
      dominant: 'nl',
      versions: {
        nl: { title: 'Export Me', slides: slides('Hallo') },
        'en-GB': { title: 'Export Me', slides: slides('Hello') },
      },
    },
    slides: slides('Hallo'),
    published: null,
    created_at: '2026-07-01T00:00:00.000Z',
    modified_at: '2026-07-01T00:00:00.000Z',
    trashed_at: null,
  };
}

async function installDb({ exportsUsedToday = 0 } = {}) {
  const db = createFakeDb({
    organizations: [
      { id: ORG, name: 'Default', slug: 'default' },
      { id: OTHER_ORG, name: 'Other', slug: 'other' },
    ],
    themes: [await seedRow('amethyst')],
    users: userRows(KEY_OWNER, COLLEAGUE),
    presentations: [
      deckRow({ id: OWN, owner: KEY_OWNER }),
      deckRow({ id: SHARED, owner: COLLEAGUE }),
      deckRow({ id: PRIVATE, owner: COLLEAGUE }),
      deckRow({
        id: OTHER_ORG_DECK,
        owner: COLLEAGUE,
        visibility: 'organization',
        org: OTHER_ORG,
      }),
    ],
    presentation_collaborators: [
      {
        id: 'c-view',
        presentation_id: SHARED,
        user_email: KEY_OWNER,
        user_id: userIdFor(KEY_OWNER),
        permission: 'view',
        status: 'accepted',
        invited_by: COLLEAGUE,
        invited_at: '2026-07-01T00:00:00.000Z',
        accepted_at: '2026-07-01T00:00:00.000Z',
      },
    ],
    api_usage_daily: exportsUsedToday
      ? [
          {
            id: 'usage-1',
            api_key_id: KEY_ID,
            date: new Date().toISOString().split('T')[0],
            request_count: exportsUsedToday,
            ai_request_count: 0,
            export_count: exportsUsedToday,
          },
        ]
      : [],
  });
  __setTestDb(db);
  await initializeStorage(process.cwd());
  return db;
}

const exportCount = (db) =>
  db.__tables.api_usage_daily.find((row) => row.api_key_id === KEY_ID)
    ?.export_count ?? 0;

function makeCtx(id, { query = '', method = 'GET', permissions, gone } = {}) {
  const req = Readable.from([]);
  req.method = method;
  req.headers = {};
  const res = {
    statusCode: null,
    body: null,
    headers: {},
    destroyed: Boolean(gone),
    setHeader(name, value) {
      this.headers[name] = value;
    },
    writeHead(status, headers) {
      this.statusCode = status;
      Object.assign(this.headers, headers);
    },
    end(payload) {
      this.body = payload ?? null;
    },
  };
  return {
    req,
    res,
    url: new URL(
      `http://localhost/api/v1/presentations/${id}/export/pdf-slides.pdf${query}`,
    ),
    repoRoot: process.cwd(),
    storageScope: {
      repoRoot: process.cwd(),
      organizationId: ORG,
      actorUserId: userIdFor(KEY_OWNER),
      actorEmail: KEY_OWNER,
    },
    apiKey: {
      id: KEY_ID,
      tier: 'free',
      ownerEmail: KEY_OWNER,
      permissions: permissions || ['read', 'export'],
      organizationId: ORG,
    },
    authedUser: {
      id: userIdFor(KEY_OWNER),
      email: KEY_OWNER,
      role: 'user',
      organizationId: ORG,
    },
  };
}

async function get(id, options) {
  const ctx = makeCtx(id, options);
  assert.equal(await handleExports(ctx), true);
  return ctx.res;
}

describe('refusals carry the v1 error, no content and no count', () => {
  const cases = [
    ['without the export scope', OWN, { permissions: ['read', 'write'] }, 403],
    ["a colleague's private deck", PRIVATE, {}, 403],
    ['a deck of another organization', OTHER_ORG_DECK, {}, 404],
    ['an unknown deck', UNKNOWN, {}, 404],
    ['an id that is no uuid', 'foo', {}, 404],
    ['an unreadable selection', OWN, { query: '?slides=x' }, 400],
    ['a slide past the end', OWN, { query: '?slides=9' }, 400],
    ['another method', OWN, { method: 'POST' }, 405],
  ];
  for (const [name, id, options, status] of cases) {
    test(`${name}: ${status}`, async () => {
      const db = await installDb();
      const res = await get(id, options);
      assert.equal(res.statusCode, status);
      assert.match(res.headers['Content-Type'], /application\/json/);
      assert.equal(typeof JSON.parse(String(res.body)).error, 'string');
      assert.equal(exportCount(db), 0);
      assert.deepEqual(await healthKeys(db, 'export'), []);
    });
  }

  test('without a key: 401, before any deck is looked up', async () => {
    await installDb();
    const ctx = makeCtx(OWN);
    delete ctx.apiKey;
    delete ctx.authedUser;
    assert.equal(await handlePublicApiV1(ctx), true);
    assert.equal(ctx.res.statusCode, 401);
  });

  test('with the daily limit spent: 429', async () => {
    const db = await installDb({ exportsUsedToday: 50 });
    const res = await get(OWN);
    assert.equal(res.statusCode, 429);
    assert.equal(JSON.parse(String(res.body)).error, 'rate_limited');
    assert.equal(exportCount(db), 50);
  });

  test('a client that already left gets no answer and starts no render', async () => {
    await installDb();
    const res = await get(OWN, { gone: true });
    assert.equal(res.statusCode, null);
    assert.equal(res.body, null);
  });
});

describe('the file', { skip }, () => {
  after(() => closePuppeteerBrowser());

  /** Fetch and read back the text of every page. */
  async function pages(id, options) {
    const res = await get(id, options);
    assert.equal(res.statusCode, 200, String(res.body).slice(0, 200));
    assert.equal(res.headers['Content-Type'], 'application/pdf');
    assert.equal(res.headers['Cache-Control'], 'no-store');
    assert.equal(res.body.subarray(0, 5).toString('latin1'), '%PDF-');
    const text = (await extractPdfText(res.body)).map((page) => page.text);
    return { res, text };
  }

  test('an own deck: every exported slide, selectable, counted once', async () => {
    const db = await installDb();
    const { res, text } = await pages(OWN);
    assert.equal(
      res.headers['Content-Disposition'],
      'attachment; filename="Export-Me.pdf"',
    );
    assert.ok(res.headers['X-RateLimit-Limit']);
    assert.equal(text.length, 3);
    assert.match(text[0], /Hallo one/);
    assert.match(text[1], /Hallo editors only/);
    assert.match(text[2], /Hallo four/);
    assert.equal(exportCount(db), 1);
    assert.deepEqual(await healthKeys(db, 'export'), ['export:pdf-slides']);
  });

  test('a deck the key owner may only read: the reader version', async () => {
    await installDb();
    const { text } = await pages(SHARED);
    assert.equal(text.length, 2);
    assert.doesNotMatch(text.join('\n'), /editors only|not exported/);
  });

  test('?lang= and ?slides= name the language and the slides', async () => {
    await installDb();
    const { res, text } = await pages(OWN, { query: '?lang=en-GB&slides=4' });
    assert.equal(text.length, 1);
    assert.match(text[0], /Hello four/);
    assert.match(res.headers['Content-Disposition'], /slide-04-EN\.pdf"$/);
  });
});
