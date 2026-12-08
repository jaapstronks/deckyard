/**
 * One deck translate on three writers (B610).
 *
 * The editor's `POST /api/presentations/:id/translate` (and its
 * `/translate/missing`), the public `POST /api/v1/presentations/:id/translate`
 * and the translate queue worker each seeded the source version, resolved the
 * language pair, called the model and wrote the deck back on their own, and
 * differed where nobody looked: the editor and the worker guessed a missing
 * `to` and replaced an unknown `from` with the active language, the worker
 * skipped the size limit and threw bare `Error`s, only v1 wrote the
 * `i18n.translation` marker. Now all of them ask `translatePresentation`
 * (`server/services/translate.js`) and only parse and answer (A7.4,
 * D252–D256).
 *
 * The store: OWNER's Dutch deck with a complete German version, shared with
 * COLLAB at `edit`, and nobody else's. The model is the one way out, so the
 * provider's `fetch` is swapped for a double that answers one translation
 * (ids echoed, titles in the target), following tests/service-layer-presentation-create.test.js.
 * Every refusal is asserted against the store and the model call count, not
 * read off the status code alone.
 *
 * Run with: node --test tests/service-layer-presentation-translate.test.js
 */

import { fencedData } from './helpers/fenced-data.js';
import { createMockRes } from './helpers/http-mocks.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Readable } from 'node:stream';
import { parse as parseYaml } from 'yaml';
import { userIdFor, userRows } from './helpers/identity-fixtures.js';

process.env.AUTH_SECRET = ['deckyard', 'test', 'b610']
  .join('-')
  .padEnd(40, '0');
process.env.DEFAULT_ORGANIZATION_ID = '00000000-0000-0000-0000-0000000000aa';
process.env.STORAGE_MODE = 'postgres';
process.env.APP_URL = 'https://deck.example';
process.env.LLM_VENDOR = 'openai';
process.env.OPENAI_API = 'test-key';
process.env.OPENAI_MODEL = 'test-model';
delete process.env.SANDBOX_MODE;
delete process.env.AI_ENABLED;
delete process.env.DISABLE_AI;

const { translationFieldKey, translationFieldStatus, translationSource } =
  await import('../shared/translation-provenance.js');

const ORG = process.env.DEFAULT_ORGANIZATION_ID;
const OWNER_EMAIL = 'owner@example.com';
const COLLAB_EMAIL = 'collab@example.com';
const OUTSIDER_EMAIL = 'outsider@example.com';
const DECK_ID = 'd0000610-0000-4000-8000-000000000001';

const { createFakeDb } = await import('./helpers/fake-db.js');
const { __setTestDb } = await import('../server/db/client.js');
const { initializeStorage } = await import('../server/db/lifecycle.js');
const { createStorageScope } = await import('../server/utils/context.js');
const { handlePresentations: handleInternalPresentations } =
  await import('../server/routes/api/presentations/index.js');
const { handleTranslation: handleV1Translation } =
  await import('../server/routes/public-api/v1/translate.js');
const { processTranslateJob } =
  await import('../server/jobs/queue/workers/translate-worker.js');

const actor = (email) => ({
  id: userIdFor(email),
  email,
  name: email.split('@')[0],
  role: 'user',
  organizationId: ORG,
});
const OWNER = actor(OWNER_EMAIL);
const COLLAB = actor(COLLAB_EMAIL);
const OUTSIDER = actor(OUTSIDER_EMAIL);

// --- The store ----------------------------------------------------------------

const slide = (id, title, type) => ({ id, type, content: { title } });

const NL = {
  title: 'Roadmap',
  slides: [
    slide('slide-1', 'Hoi', 'title-slide'),
    slide('slide-2', 'Twee', 'content-slide'),
  ],
};
const DE = {
  title: 'Fahrplan',
  slides: [
    slide('slide-1', 'Hallo', 'title-slide'),
    slide('slide-2', 'Zwei', 'content-slide'),
  ],
};

/**
 * @param {Object} [opts]
 * @param {string} [opts.active='nl'] - The stored active language.
 * @param {Object} [opts.de=DE] - The German version (`null` for none).
 */
async function installDb({ active = 'nl', de = DE, nl = NL } = {}) {
  const db = createFakeDb({
    organizations: [{ id: ORG, name: 'Default', slug: 'default' }],
    users: userRows(OWNER_EMAIL, COLLAB_EMAIL, OUTSIDER_EMAIL),
    presentations: [
      {
        id: DECK_ID,
        organization_id: ORG,
        owner_email: OWNER_EMAIL,
        created_by: OWNER_EMAIL,
        updated_by: OWNER_EMAIL,
        owner_user_id: userIdFor(OWNER_EMAIL),
        created_by_user_id: userIdFor(OWNER_EMAIL),
        updated_by_user_id: userIdFor(OWNER_EMAIL),
        title: nl.title,
        description: null,
        theme: 'default',
        lang: 'nl',
        visibility: 'private',
        is_view_only: false,
        revision: 1,
        settings: {},
        i18n: {
          dominant: 'nl',
          active,
          versions: {
            nl: structuredClone(nl),
            ...(de ? { de: structuredClone(de) } : {}),
          },
        },
        slides: structuredClone(nl.slides),
        published: null,
        created_at: '2026-07-01T00:00:00.000Z',
        modified_at: '2026-07-01T00:00:00.000Z',
        trashed_at: null,
      },
    ],
    presentation_collaborators: [
      {
        id: 'collab-1',
        presentation_id: DECK_ID,
        organization_id: ORG,
        user_email: COLLAB_EMAIL,
        user_id: null,
        permission: 'edit',
        invited_by: OWNER_EMAIL,
        invited_at: '2026-08-05T00:00:00.000Z',
        accepted_at: '2026-08-05T00:00:00.000Z',
        revoked_at: null,
        created_at: '2026-08-05T00:00:00.000Z',
      },
    ],
    activity_events: [],
    api_usage_daily: [],
  });
  __setTestDb(db);
  await initializeStorage(process.cwd());
  return db;
}

const storedDeck = (db) =>
  db.__tables.presentations.find((row) => row.id === DECK_ID);

/** The presentation writes since `from` in the query log, by kind. */
function presentationWrites(db, from = 0) {
  const writes = db.__queryLog
    .slice(from)
    .filter((q) => q.table === 'presentations' && q.op !== 'select');
  return {
    inserts: writes.filter((q) => q.op === 'insert').length,
    updates: writes.filter((q) => q.op === 'update').length,
  };
}

const titles = (version) => version.slides.map((s) => s.content.title);

// --- The model ----------------------------------------------------------------

/**
 * One translation, whichever prompt asks: the deck's ids, French titles, and
 * the per-path field map translate/missing asks for (its one gap is slide-2's
 * title, `f0`).
 */
const MODEL_ANSWER = JSON.stringify({
  translations: { f0: 'Deux' },
  title: 'Feuille de route',
  slides: [
    { id: 'slide-1', type: 'title-slide', content: { title: 'Bonjour' } },
    { id: 'slide-2', type: 'content-slide', content: { title: 'Deux' } },
  ],
});

/** Swap the provider's `fetch` for a double for one test; counts the calls. */
function stubModel(t, answer = MODEL_ANSWER) {
  const saved = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (_url, opts = {}) => {
    calls.push(opts);
    return new Response(
      JSON.stringify({ choices: [{ message: { content: answer } }] }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  };
  t.after(() => {
    globalThis.fetch = saved;
  });
  return calls;
}

/** Pause the provider call so a test can save a concurrent edit. */
function stubDelayedModel(t, answer = MODEL_ANSWER) {
  const saved = globalThis.fetch;
  let modelStarted;
  let releaseModel;
  const started = new Promise((resolve) => {
    modelStarted = resolve;
  });
  const released = new Promise((resolve) => {
    releaseModel = resolve;
  });
  globalThis.fetch = async () => {
    modelStarted();
    await released;
    return new Response(
      JSON.stringify({ choices: [{ message: { content: answer } }] }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  };
  t.after(() => {
    globalThis.fetch = saved;
  });
  return { started, release: () => releaseModel() };
}

// --- The three writers --------------------------------------------------------

function makeReq(body) {
  const req = Readable.from(
    body === undefined ? [] : [Buffer.from(JSON.stringify(body))],
  );
  req.method = 'POST';
  req.headers = { host: 'deck.example', 'content-type': 'application/json' };
  req.socket = { remoteAddress: '203.0.113.9' };
  return req;
}

/** The editor's translate (or `translate/missing`), as `as`. */
async function editorPost(as, body, path = 'translate') {
  const res = createMockRes();
  await handleInternalPresentations({
    repoRoot: process.cwd(),
    storageScope: createStorageScope(as, { repoRoot: process.cwd() }),
    req: makeReq(body),
    res,
    url: new URL(`http://deck.example/api/presentations/${DECK_ID}/${path}`),
    authedUser: as,
  });
  return res;
}

/** A v1 translate with `as`'s AI-capable key already authenticated. */
async function v1Post(as, body) {
  const res = createMockRes();
  await handleV1Translation({
    req: makeReq(body),
    res,
    url: new URL(
      `http://deck.example/api/v1/presentations/${DECK_ID}/translate`,
    ),
    repoRoot: process.cwd(),
    storageScope: {
      repoRoot: process.cwd(),
      organizationId: ORG,
      actorUserId: as.id,
      actorEmail: as.email,
    },
    apiKey: {
      id: 'key-1',
      name: 'Test key',
      tier: 'free',
      ownerEmail: as.email,
      permissions: ['read', 'write', 'ai'],
      organizationId: ORG,
    },
    authedUser: as,
  });
  return res;
}

/** The queue worker's handler with a job double, as `as`. */
function workerJob(as, data) {
  return processTranslateJob({
    id: 'job-1',
    data: {
      presentationId: DECK_ID,
      organizationId: ORG,
      repoRoot: process.cwd(),
      actorEmail: as.email,
      ...data,
    },
    updateProgress: async () => {},
  });
}

/** v1 spells the pair its own way; the other two share the service's. */
const v1Body = ({ from, to, ...rest }) => ({
  ...(from !== undefined ? { sourceLang: from } : {}),
  ...(to !== undefined ? { targetLang: to } : {}),
  ...rest,
});
const V1_FIELD = { from: 'sourceLang', to: 'targetLang' };

/**
 * One translate per contract, answered as `{ status, field, result }`: the
 * HTTP status (worker: the thrown error's), the refused field if any, and
 * the contract's own success payload.
 */
const CONTRACTS = {
  editor: async (as, body) => {
    const res = await editorPost(as, body);
    return {
      status: res.statusCode,
      field: res.json()?.details?.field ?? null,
      error: res.json()?.error ?? null,
      result: res.json(),
    };
  },
  v1: async (as, body) => {
    const res = await v1Post(as, v1Body(body));
    return {
      status: res.statusCode,
      field: res.json()?.details?.field ?? null,
      error: res.json()?.error ?? null,
      result: res.json(),
    };
  },
  worker: async (as, body) => {
    try {
      const result = await workerJob(as, body);
      return { status: 200, field: null, error: null, result };
    } catch (err) {
      return {
        status: err.statusCode ?? 500,
        field: err.details?.field ?? null,
        error: err.code ?? null,
        result: null,
        message: err.message,
      };
    }
  },
};

/** Run `fn` with the hard slide limit at `limit`. */
async function withSlideLimit(limit, fn) {
  const previous = process.env.PRESENTATION_HARD_SLIDE_LIMIT;
  process.env.PRESENTATION_HARD_SLIDE_LIMIT = String(limit);
  try {
    return await fn();
  } finally {
    if (previous === undefined)
      delete process.env.PRESENTATION_HARD_SLIDE_LIMIT;
    else process.env.PRESENTATION_HARD_SLIDE_LIMIT = previous;
  }
}

// =============================================================================
// One translate: the same version, marker and trail on every contract
// =============================================================================

test('every contract: the owner translates nl → fr in one write; the version and the marker land, the other versions stay', async (t) => {
  for (const [name, translate] of Object.entries(CONTRACTS)) {
    const db = await installDb();
    const calls = stubModel(t);
    const from = db.__queryLog.length;

    const answer = await translate(OWNER, { from: 'nl', to: 'fr' });
    assert.equal(answer.status, 200, `${name}: ${JSON.stringify(answer)}`);
    assert.equal(calls.length, 1, `${name}: one model call`);
    assert.deepEqual(
      presentationWrites(db, from),
      { inserts: 0, updates: 1 },
      `${name}: one write`,
    );

    const row = storedDeck(db);
    assert.equal(row.i18n.versions.fr.title, 'Feuille de route', name);
    assert.deepEqual(titles(row.i18n.versions.fr), ['Bonjour', 'Deux'], name);
    assert.deepEqual(
      row.i18n.versions.fr.slides.map((s) => s.id),
      ['slide-1', 'slide-2'],
      `${name}: the ids are the deck's`,
    );
    assert.deepEqual(
      row.i18n.versions.fr.translationSources[
        translationFieldKey('slide-1', ['title'])
      ],
      translationSource('nl', 'Hoi'),
      name,
    );
    assert.deepEqual(
      row.i18n.versions.fr.translationSources[
        translationFieldKey(null, ['title'])
      ],
      translationSource('nl', 'Roadmap'),
      name,
    );
    assert.equal(row.i18n.translation.fr.status, 'done', `${name}: marker`);
    assert.equal(row.i18n.translation.fr.from, 'nl', `${name}: marker`);
    assert.deepEqual(titles(row.i18n.versions.nl), ['Hoi', 'Twee'], name);
    assert.deepEqual(titles(row.i18n.versions.de), ['Hallo', 'Zwei'], name);
    assert.equal(row.title, 'Roadmap', `${name}: top-level stays dominant`);
    assert.equal(row.revision, 2, name);
  }
});

test('the contracts answer in their own envelope', async (t) => {
  const db = await installDb();
  stubModel(t);

  const editor = await editorPost(OWNER, { from: 'nl', to: 'fr' });
  assert.equal(editor.statusCode, 200);
  assert.equal(editor.json().ok, true);
  assert.equal(editor.json().from, 'nl');
  assert.equal(editor.json().to, 'fr');
  assert.equal(
    editor.json().presentation.i18n.versions.fr.title,
    'Feuille de route',
  );

  const v1 = await v1Post(OWNER, { targetLang: 'es' });
  assert.equal(v1.statusCode, 200, JSON.stringify(v1.json()));
  assert.equal(v1.json().translated, true);
  assert.equal(v1.json().from, 'nl', 'the active version is the source');
  assert.equal(v1.json().to, 'es');
  assert.deepEqual(Object.keys(v1.json().presentation).sort(), [
    'i18n',
    'id',
    'revision',
    'title',
  ]);
  assert.equal(v1.json().presentation.revision, storedDeck(db).revision);

  const job = await workerJob(OWNER, { from: 'nl', to: 'it' });
  assert.deepEqual(job, {
    from: 'nl',
    to: 'it',
    heldBack: 0,
    presentationId: DECK_ID,
    success: true,
    ownerEmail: OWNER_EMAIL,
  });
});

// =============================================================================
// Who may translate: the same answer on every contract
// =============================================================================

test('every contract: an edit collaborator translates; an outsider is refused with 403, no model call, nothing written', async (t) => {
  for (const [name, translate] of Object.entries(CONTRACTS)) {
    const db = await installDb();
    const calls = stubModel(t);

    const collab = await translate(COLLAB, { from: 'nl', to: 'fr' });
    assert.equal(collab.status, 200, `${name}: ${JSON.stringify(collab)}`);
    assert.equal(storedDeck(db).i18n.versions.fr.title, 'Feuille de route');

    const before = structuredClone(storedDeck(db));
    const from = db.__queryLog.length;
    const outsider = await translate(OUTSIDER, { from: 'nl', to: 'es' });
    assert.equal(outsider.status, 403, name);
    assert.equal(calls.length, 1, `${name}: the outsider cost no model call`);
    assert.deepEqual(presentationWrites(db, from), { inserts: 0, updates: 0 });
    assert.deepEqual(storedDeck(db), before, `${name}: nothing written`);
  }
});

// =============================================================================
// Refused before the model call, naming the field, on every contract
// =============================================================================

test('every contract: a bad pair or flag is 400 invalid naming the field, before any model call', async (t) => {
  const cases = [
    [
      { to: undefined },
      'to',
      'no target (the editor and the worker used to guess the other of nl/en-GB)',
    ],
    [{ to: 'zz' }, 'to', 'an unknown target'],
    [
      { from: 'zz', to: 'fr' },
      'from',
      'an unknown source (used to fall back to the active language)',
    ],
    [{ from: 'fr', to: 'de' }, 'from', 'a source the deck has no version of'],
    [{ from: 'nl', to: 'nl' }, 'to', 'source equal to target'],
    [
      { to: 'de', fillMissing: false },
      'to',
      'an existing target without overwrite',
    ],
    [{ to: 'fr', overwrite: 'yes' }, 'overwrite', 'a non-boolean flag'],
    [{ to: 'fr', fillMissing: 1 }, 'fillMissing', 'a non-boolean flag'],
  ];
  for (const [name, translate] of Object.entries(CONTRACTS)) {
    for (const [body, field, why] of cases) {
      const db = await installDb();
      const calls = stubModel(t);
      const before = structuredClone(storedDeck(db));

      const answer = await translate(OWNER, body);
      const expectedField = name === 'v1' ? (V1_FIELD[field] ?? field) : field;
      assert.equal(
        answer.status,
        400,
        `${name}: ${why}: ${JSON.stringify(answer)}`,
      );
      assert.equal(answer.error, 'invalid', `${name}: ${why}`);
      assert.equal(answer.field, expectedField, `${name}: ${why}`);
      assert.equal(calls.length, 0, `${name}: ${why}: the model was called`);
      assert.deepEqual(
        storedDeck(db),
        before,
        `${name}: ${why}: nothing written`,
      );
    }
  }
});

test('an absent source is the active version when the deck carries it, else the source version', async (t) => {
  // Active 'de' with a German version: a translate from "whatever is on screen".
  const db = await installDb({ active: 'de' });
  const calls = stubModel(t);
  const res = await editorPost(OWNER, { to: 'fr' });
  assert.equal(res.statusCode, 200, JSON.stringify(res.json()));
  assert.equal(res.json().from, 'de');
  assert.equal(calls.length, 1);
  assert.equal(storedDeck(db).i18n.translation.fr.from, 'de');

  // Active names a version the deck does not have: the dominant one.
  const db2 = await installDb({ active: 'de', de: null });
  const res2 = await editorPost(OWNER, { to: 'fr' });
  assert.equal(res2.statusCode, 200, JSON.stringify(res2.json()));
  assert.equal(res2.json().from, 'nl');
  assert.equal(storedDeck(db2).i18n.translation.fr.from, 'nl');
});

// =============================================================================
// The write is consistent with the seam: no version is overwritten
// =============================================================================

test('translating from a non-dominant version keeps that version (the seam reads top-level as the active buffer)', async (t) => {
  const db = await installDb();
  stubModel(t);

  const res = await editorPost(OWNER, { from: 'de', to: 'fr' });
  assert.equal(res.statusCode, 200, JSON.stringify(res.json()));

  const row = storedDeck(db);
  // Every writer used to set `active = from` and write the loaded deck back,
  // whose top-level fields hold the dominant (Dutch) text; the seam then
  // stored that text as the German version.
  assert.equal(row.i18n.versions.de.title, 'Fahrplan');
  assert.deepEqual(titles(row.i18n.versions.de), ['Hallo', 'Zwei']);
  assert.deepEqual(titles(row.i18n.versions.nl), ['Hoi', 'Twee']);
  assert.deepEqual(titles(row.i18n.versions.fr), ['Bonjour', 'Deux']);
  assert.equal(row.i18n.dominant, 'nl', 'the source version does not move');
  assert.equal(row.title, 'Roadmap');
  assert.deepEqual(titles({ slides: row.slides }), ['Hoi', 'Twee']);
});

// =============================================================================
// The size limit is a save's limit, on every contract
// =============================================================================

test('every contract: a translation over the size limit is 409 limit_exceeded and nothing is written (the worker used to skip the limit)', async (t) => {
  for (const [name, translate] of Object.entries(CONTRACTS)) {
    const db = await installDb();
    stubModel(t);
    const before = structuredClone(storedDeck(db));

    const answer = await withSlideLimit(1, () =>
      translate(OWNER, { from: 'nl', to: 'fr' }),
    );
    assert.equal(answer.status, 409, `${name}: ${JSON.stringify(answer)}`);
    assert.equal(answer.error, 'limit_exceeded', name);
    assert.deepEqual(storedDeck(db), before, `${name}: nothing written`);
  }
});

// =============================================================================
// translate/missing: the gaps only, with the running → done marker
// =============================================================================

const DE_WITH_GAP = {
  title: 'Fahrplan',
  slides: [
    slide('slide-1', 'Hallo', 'title-slide'),
    slide('slide-2', '', 'content-slide'),
  ],
};

test('translate/missing (wait): fills the gap only, marks running then done in two writes; nothing missing is no model call', async (t) => {
  const db = await installDb({ de: DE_WITH_GAP });
  const calls = stubModel(t);
  const from = db.__queryLog.length;

  const res = await editorPost(
    OWNER,
    { from: 'nl', to: 'de' },
    'translate/missing',
  );
  assert.equal(res.statusCode, 200, JSON.stringify(res.json()));
  assert.equal(res.json().updated, true);
  assert.equal(res.json().started, false);
  assert.equal(res.json().missingCount, 1);
  assert.equal(calls.length, 1, 'one model call');
  assert.deepEqual(
    presentationWrites(db, from),
    { inserts: 0, updates: 2 },
    'the running marker, then the result',
  );

  const row = storedDeck(db);
  assert.equal(row.i18n.versions.de.slides[0].content.title, 'Hallo', 'kept');
  assert.equal(row.i18n.versions.de.slides[1].content.title, 'Deux', 'filled');
  assert.deepEqual(
    row.i18n.versions.de.translationSources[
      translationFieldKey('slide-2', ['title'])
    ],
    translationSource('nl', 'Twee'),
  );
  assert.equal(
    row.i18n.versions.de.translationSources[
      translationFieldKey('slide-1', ['title'])
    ],
    undefined,
    'untouched existing text has no invented history',
  );
  assert.equal(row.i18n.translation.de.status, 'done');
  assert.equal(row.i18n.translation.de.missingCount, 0);
  assert.equal(res.json().presentation.i18n.translation.de.status, 'done');

  // Nothing left to fill: answered without the model and without a write.
  const again = await editorPost(
    OWNER,
    { from: 'nl', to: 'de' },
    'translate/missing',
  );
  assert.equal(again.statusCode, 200, JSON.stringify(again.json()));
  assert.deepEqual(again.json(), {
    ok: true,
    from: 'nl',
    to: 'de',
    updated: false,
    missingCount: 0,
  });
  assert.equal(calls.length, 1, 'no second model call');
});

test('translate/missing (background): answers with the count and the fill lands after the response', async (t) => {
  const db = await installDb({ de: DE_WITH_GAP });
  const calls = stubModel(t);

  const res = await editorPost(
    OWNER,
    { from: 'nl', to: 'de', mode: 'background' },
    'translate/missing',
  );
  assert.equal(res.statusCode, 200, JSON.stringify(res.json()));
  assert.deepEqual(res.json(), {
    ok: true,
    from: 'nl',
    to: 'de',
    updated: true,
    started: true,
    missingCount: 1,
  });

  const deadline = Date.now() + 2000;
  while (storedDeck(db).i18n?.translation?.de?.status !== 'done') {
    assert.ok(Date.now() < deadline, 'the background fill never landed');
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  assert.equal(calls.length, 1);
  assert.equal(storedDeck(db).i18n.versions.de.slides[1].content.title, 'Deux');
  assert.deepEqual(
    storedDeck(db).i18n.versions.de.translationSources[
      translationFieldKey('slide-2', ['title'])
    ],
    translationSource('nl', 'Twee'),
  );
});

test('translate/missing preserves a translation accepted while the model is running', async (t) => {
  const db = await installDb({
    de: {
      ...DE_WITH_GAP,
      slides: [
        slide('slide-1', '', 'title-slide'),
        slide('slide-2', '', 'content-slide'),
      ],
    },
  });
  // Two gaps, so two fields: slide-1's title (`f0`), slide-2's (`f1`).
  const model = stubDelayedModel(
    t,
    JSON.stringify({ translations: { f0: 'Bonjour', f1: 'Deux' } }),
  );

  const translating = editorPost(
    OWNER,
    { from: 'nl', to: 'de' },
    'translate/missing',
  );
  await model.started;
  const current = storedDeck(db);
  current.i18n.versions.de.slides[0].content.title = 'Servus';
  current.i18n.versions.nl.slides[1].content.title = 'Drie';
  current.i18n.versions.de.translationSources = {
    [translationFieldKey('slide-1', ['title'])]: translationSource('nl', 'Hoi'),
  };

  model.release();
  const res = await translating;
  assert.equal(res.statusCode, 200, JSON.stringify(res.json()));
  const target = storedDeck(db).i18n.versions.de;
  assert.equal(target.slides[0].content.title, 'Servus');
  assert.deepEqual(
    target.translationSources[translationFieldKey('slide-1', ['title'])],
    translationSource('nl', 'Hoi'),
  );
  assert.equal(target.slides[1].content.title, 'Deux');
  assert.deepEqual(
    target.translationSources[translationFieldKey('slide-2', ['title'])],
    translationSource('nl', 'Twee'),
  );
  assert.equal(
    translationFieldStatus(
      { source: 'Drie', target: 'Deux' },
      'nl',
      target.translationSources[translationFieldKey('slide-2', ['title'])],
    ),
    'changed',
  );
});

test('translate/missing does not restore a target version deleted during the model call', async (t) => {
  const db = await installDb({ de: DE_WITH_GAP });
  const model = stubDelayedModel(t);
  const translating = editorPost(
    OWNER,
    { from: 'nl', to: 'de' },
    'translate/missing',
  );
  await model.started;
  delete storedDeck(db).i18n.versions.de;
  model.release();
  const res = await translating;
  assert.equal(res.statusCode, 200, JSON.stringify(res.json()));
  assert.equal(res.json().updated, false);
  assert.equal(storedDeck(db).i18n.versions.de, undefined);
  assert.equal(storedDeck(db).i18n.translation.de, undefined);
});

test('translate/missing does not restore an item removed during the model call', async (t) => {
  const source = {
    title: 'Roadmap',
    slides: [
      {
        id: 'nested',
        type: 'text-blocks-slide',
        content: {
          title: 'Plan',
          rows: [{ title: 'Rij', blocks: [{ title: 'Blok', body: 'Tekst' }] }],
        },
      },
    ],
  };
  const target = structuredClone(source);
  target.slides[0].content.rows[0].blocks[0].title = '';
  const db = await installDb({ de: target });
  const row = storedDeck(db);
  row.title = source.title;
  row.slides = structuredClone(source.slides);
  row.i18n.versions.nl = source;
  // The one gap, `rows[0].blocks[0].title`, is field `f0`.
  const answer = JSON.stringify({ translations: { f0: 'Block' } });
  const model = stubDelayedModel(t, answer);
  const translating = editorPost(
    OWNER,
    { from: 'nl', to: 'de' },
    'translate/missing',
  );
  await model.started;
  storedDeck(db).i18n.versions.de.slides[0].content.rows[0].blocks = [];
  model.release();
  const res = await translating;
  assert.equal(res.statusCode, 200, JSON.stringify(res.json()));
  const storedTarget = storedDeck(db).i18n.versions.de;
  assert.deepEqual(storedTarget.slides[0].content.rows[0].blocks, []);
  assert.equal(
    storedTarget.translationSources?.[
      translationFieldKey('nested', ['rows', 0, 'blocks', 0, 'title'])
    ],
    undefined,
  );
});

test('translate/missing: an outsider is refused with 403 before any work, a missing target is 400 invalid naming `to`', async (t) => {
  const db = await installDb({ de: DE_WITH_GAP });
  const calls = stubModel(t);
  const before = structuredClone(storedDeck(db));

  const outsider = await editorPost(
    OUTSIDER,
    { from: 'nl', to: 'de' },
    'translate/missing',
  );
  assert.equal(outsider.statusCode, 403);

  const noTarget = await editorPost(
    OWNER,
    { from: 'nl', mode: 'background' },
    'translate/missing',
  );
  assert.equal(noTarget.statusCode, 400);
  assert.equal(noTarget.json().error, 'invalid');
  assert.equal(noTarget.json().details.field, 'to');

  assert.equal(calls.length, 0);
  assert.deepEqual(storedDeck(db), before);
});

// =============================================================================
// The worker acts as someone
// =============================================================================

test('worker: a job without an actorEmail is refused, not run as the operator', async (t) => {
  const db = await installDb();
  const calls = stubModel(t);
  const before = structuredClone(storedDeck(db));
  await assert.rejects(
    () =>
      processTranslateJob({
        id: 'job-2',
        data: {
          presentationId: DECK_ID,
          organizationId: ORG,
          from: 'nl',
          to: 'fr',
        },
        updateProgress: async () => {},
      }),
    /actorEmail/,
  );
  assert.equal(calls.length, 0);
  assert.deepEqual(storedDeck(db), before);
});

/** The vendor refuses responses above a small token ceiling. */
function stubBudgetedModel(
  t,
  {
    failAt = 0,
    beforeResponse = async () => {},
    answerFor = (answer) => answer,
  } = {},
) {
  const saved = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async (_url, options) => {
    calls += 1;
    const user = JSON.parse(options.body).messages.find(
      (m) => m.role === 'user',
    ).content;
    const source = JSON.parse(fencedData(user));
    const answer = JSON.stringify(
      answerFor(
        {
          title: 'Translated roadmap',
          slides: source.slides.map((s) => ({
            id: s.id,
            type: s.type,
            content: { title: `Translated ${s.content.title}` },
          })),
        },
        calls,
      ),
    );
    await beforeResponse(calls);
    if (calls === failAt || answer.length > 1200) {
      return new Response(
        JSON.stringify({ choices: [{ message: { content: '{' } }] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }
    return new Response(
      JSON.stringify({ choices: [{ message: { content: answer } }] }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  };
  t.after(() => {
    globalThis.fetch = saved;
  });
  return {
    count: () => calls,
    resume: () => {
      failAt = 0;
    },
  };
}

const LARGE_NL = {
  title: 'Roadmap',
  slides: Array.from({ length: 80 }, (_, index) =>
    slide(`slide-${index}`, `Titel ${index}`, 'title-slide'),
  ),
};

for (const [name, translate] of [
  ['editor', (body) => editorPost(OWNER, body)],
  ['v1', (body) => v1Post(OWNER, v1Body(body))],
  ['worker', (body) => workerJob(OWNER, body)],
]) {
  test(`${name}: 80 slides translate below the vendor response ceiling`, async (t) => {
    const db = await installDb({ nl: LARGE_NL, de: null });
    const vendor = stubBudgetedModel(t);
    const result = await translate({ from: 'nl', to: 'en-GB' });
    if (name !== 'worker') assert.equal(result.statusCode, 200);
    const target = storedDeck(db).i18n.versions['en-GB'];
    assert.equal(target.slides.length, 80);
    assert.equal(target.slides[79].content.title, 'Translated Titel 79');
    assert.ok(
      target.translationSources[translationFieldKey('slide-79', ['title'])],
    );
    assert.equal(storedDeck(db).i18n.translation['en-GB'].status, 'done');
    assert.ok(vendor.count() > 1);
  });
}

for (const [mode, route] of [
  ['new version', 'translate'],
  ['overwrite', 'translate'],
  ['fill gaps', 'translate/missing'],
]) {
  test(`${mode}: overlong model text remains missing while valid text is saved`, async (t) => {
    const nl = {
      ...NL,
      slides: [
        slide('slide-1', 'Hoi', 'content-slide'),
        slide('slide-2', 'Twee', 'content-slide'),
      ],
    };
    const db = await installDb({ nl, de: null });
    const longTitle = 'a'.repeat(200);
    const validTitle = 'b'.repeat(120);
    if (mode === 'overwrite')
      storedDeck(db).i18n.versions.de = structuredClone(nl);
    if (mode === 'fill gaps') {
      storedDeck(db).i18n.versions.de = {
        title: 'Fahrplan',
        slides: nl.slides.map(({ id, type }) => slide(id, '', type)),
      };
    }
    stubModel(
      t,
      JSON.stringify({
        title: 'Fahrplan',
        slides: [
          slide('slide-1', longTitle, 'content-slide'),
          slide('slide-2', validTitle, 'content-slide'),
        ],
        translations: { f0: longTitle, f1: validTitle },
      }),
    );

    const result = await editorPost(
      OWNER,
      {
        from: 'nl',
        to: 'de',
        ...(mode === 'overwrite' ? { overwrite: true } : {}),
      },
      route,
    );

    const { versions, translation } = storedDeck(db).i18n;
    assert.deepEqual(titles(versions.de), ['', validTitle]);
    assert.equal(translation.de.missingCount, 1);
    assert.equal(
      versions.de.translationSources[translationFieldKey('slide-1', ['title'])],
      undefined,
    );
    assert.deepEqual(
      versions.de.translationSources[translationFieldKey('slide-2', ['title'])],
      translationSource('nl', 'Twee'),
    );
    if (route === 'translate') {
      assert.equal(result.statusCode, 502);
      assert.equal(result.json().error, 'translation_partial');
    } else {
      assert.equal(result.statusCode, 200);
    }
  });
}

test('fill gaps validates a nested text field at its own path', async (t) => {
  const content = {
    rows: [{ blocks: [{ title: 'Blok', body: 'Tekst' }] }],
  };
  const nl = {
    title: 'Roadmap',
    slides: [{ id: 'nested', type: 'text-blocks-slide', content }],
  };
  const de = structuredClone(nl);
  de.title = 'Fahrplan';
  const block = de.slides[0].content.rows[0].blocks[0];
  block.title = '';
  block.body = '';
  const db = await installDb({ nl, de });
  const text = 'a'.repeat(81);
  stubModel(t, JSON.stringify({ translations: { f0: text, f1: text } }));

  const result = await editorPost(
    OWNER,
    { from: 'nl', to: 'de' },
    'translate/missing',
  );

  assert.equal(result.statusCode, 200);
  const { versions, translation } = storedDeck(db).i18n;
  assert.deepEqual(versions.de.slides[0].content.rows[0].blocks[0], {
    title: '',
    body: text,
  });
  assert.equal(translation.de.missingCount, 1);
});

test('fill gaps leaves overlong image alt text missing rather than clipping it', async (t) => {
  const nl = {
    title: 'Roadmap',
    slides: [
      {
        id: 'photo',
        type: 'image-slide',
        content: { alt: 'Foto van het team' },
      },
    ],
  };
  const de = structuredClone(nl);
  de.title = 'Fahrplan';
  de.slides[0].content.alt = '';
  const db = await installDb({ nl, de });
  stubModel(t, JSON.stringify({ translations: { f0: 'a'.repeat(200) } }));

  const result = await editorPost(
    OWNER,
    { from: 'nl', to: 'de' },
    'translate/missing',
  );

  assert.equal(result.statusCode, 200);
  const { versions, translation } = storedDeck(db).i18n;
  assert.equal(versions.de.slides[0].content.alt, '');
  assert.equal(translation.de.missingCount, 1);
});

test('a failed batch saves earlier slides and a retry fills the gaps', async (t) => {
  const db = await installDb({ nl: LARGE_NL, de: null });
  const vendor = stubBudgetedModel(t, { failAt: 2 });
  const failed = await editorPost(OWNER, { from: 'nl', to: 'en-GB' });
  assert.equal(failed.statusCode, 502);
  assert.equal(failed.json().error, 'translation_partial');
  assert.match(failed.json().message, /retry with fillMissing: true/);
  const partial = storedDeck(db).i18n.versions['en-GB'];
  assert.equal(partial.slides[0].content.title, 'Translated Titel 0');
  assert.equal(partial.slides[79].content.title, '');
  assert.equal(storedDeck(db).i18n.translation['en-GB'].status, 'partial');

  vendor.resume();
  const retried = await editorPost(OWNER, { from: 'nl', to: 'en-GB' });
  assert.equal(retried.statusCode, 200);
  assert.equal(
    storedDeck(db).i18n.versions['en-GB'].slides[79].content.title,
    'Translated Titel 79',
  );
  assert.equal(storedDeck(db).i18n.translation['en-GB'].status, 'done');
});

for (const [name, translate] of [
  ['v1', (body) => v1Post(OWNER, v1Body(body))],
  ['worker', (body) => workerJob(OWNER, body)],
]) {
  test(`${name}: a failed batch reports partial progress and keeps earlier slides`, async (t) => {
    const db = await installDb({ nl: LARGE_NL, de: null });
    stubBudgetedModel(t, { failAt: 2 });
    if (name === 'worker') {
      await assert.rejects(
        () => translate({ from: 'nl', to: 'en-GB' }),
        (error) => error.code === 'translation_partial',
      );
    } else {
      const response = await translate({ from: 'nl', to: 'en-GB' });
      assert.equal(response.statusCode, 502);
      const { error, details } = response.json();
      assert.equal(error, 'translation_partial');
      assert.equal(details.completedBatches, 1);
      assert.ok(
        Number.isInteger(details.totalBatches) && details.totalBatches > 1,
      );
      assert.equal(details.retryable, true);

      const spec = parseYaml(
        readFileSync(new URL('../docs/openapi.yaml', import.meta.url), 'utf8'),
      );
      const { description } =
        spec.paths['/presentations/{id}/translate'].post.responses[
          response.statusCode
        ];
      assert.ok(description.includes(error));
      for (const field of Object.keys(details))
        assert.ok(description.includes(field), field);
      assert.match(description, /fillMissing: true/);
    }
    const stored = storedDeck(db);
    assert.equal(
      stored.i18n.versions['en-GB'].slides[0].content.title,
      'Translated Titel 0',
    );
    assert.equal(stored.i18n.versions['en-GB'].slides[79].content.title, '');
    assert.equal(stored.i18n.translation['en-GB'].status, 'partial');
  });
}

for (const [name, translate] of Object.entries(CONTRACTS)) {
  test(`${name}: delayed batches preserve concurrent edits, deletions and source provenance`, async (t) => {
    const source = { ...LARGE_NL, slides: LARGE_NL.slides.slice(0, 8) };
    const db = await installDb({ nl: source, de: source });
    let release;
    let started;
    const gate = new Promise((resolve) => {
      release = resolve;
    });
    const waiting = new Promise((resolve) => {
      started = resolve;
    });
    stubBudgetedModel(t, {
      beforeResponse: async (batch) => {
        if (batch === 2) {
          started();
          await gate;
        }
      },
    });
    const pending = translate(OWNER, { from: 'nl', to: 'de', overwrite: true });
    await waiting;
    const row = storedDeck(db);
    row.description = 'Concurrent deck edit';
    row.i18n.versions.nl.slides[6].content.title = 'Nieuwe bron';
    row.slides[6].content.title = 'Nieuwe bron';
    const target = row.i18n.versions.de;
    target.title = 'Human title';
    target.slides[0].content.title = 'Edited earlier batch';
    target.slides[4].content.title = 'Human translation';
    target.slides.splice(5, 1);
    target.translationSources[translationFieldKey('slide-4', ['title'])] =
      translationSource('nl', 'Human source');
    release();
    const result = await pending;
    assert.equal(result.status, 200);
    const saved = storedDeck(db);
    assert.equal(saved.description, 'Concurrent deck edit');
    assert.equal(saved.i18n.versions.nl.slides[6].content.title, 'Nieuwe bron');
    const translated = saved.i18n.versions.de;
    assert.equal(translated.title, 'Human title');
    assert.equal(translated.slides[0].content.title, 'Edited earlier batch');
    assert.equal(translated.slides[4].content.title, 'Human translation');
    assert.equal(
      translated.slides.find((slide) => slide.id === 'slide-5'),
      undefined,
    );
    assert.deepEqual(
      translated.translationSources[translationFieldKey('slide-4', ['title'])],
      translationSource('nl', 'Human source'),
    );
    assert.deepEqual(
      translated.translationSources[translationFieldKey('slide-6', ['title'])],
      translationSource('nl', 'Titel 6'),
    );
  });
}

test('a target deleted while a later batch is pending stays deleted', async (t) => {
  const db = await installDb({
    nl: { ...LARGE_NL, slides: LARGE_NL.slides.slice(0, 8) },
    de: null,
  });
  stubBudgetedModel(t, {
    beforeResponse: async (batch) => {
      if (batch === 2) delete storedDeck(db).i18n.versions['en-GB'];
    },
  });
  const response = await editorPost(OWNER, { from: 'nl', to: 'en-GB' });
  assert.equal(response.statusCode, 200);
  assert.equal(storedDeck(db).i18n.versions['en-GB'], undefined);
  assert.equal(storedDeck(db).i18n.translation['en-GB'], undefined);
});

test('a retry with no gaps reconciles a partial marker without calling the model', async (t) => {
  const db = await installDb();
  storedDeck(db).i18n.translation = {
    de: { status: 'partial', from: 'nl', missingCount: 1 },
  };
  const calls = stubModel(t);
  const response = await editorPost(OWNER, { from: 'nl', to: 'de' });
  assert.equal(response.statusCode, 200);
  assert.equal(calls.length, 0);
  assert.equal(storedDeck(db).i18n.translation.de.status, 'done');
  assert.equal(storedDeck(db).i18n.translation.de.missingCount, 0);
});

test('missing model answers stay partial; a later batch can supply the title and retry fills omitted fields', async (t) => {
  const db = await installDb({
    nl: { ...LARGE_NL, slides: LARGE_NL.slides.slice(0, 8) },
    de: null,
  });
  let omit = true;
  stubBudgetedModel(t, {
    answerFor: (answer, batch) => {
      if (omit && batch === 1) {
        answer.title = '';
        answer.slides[0].content = {};
      }
      return answer;
    },
  });
  const response = await editorPost(OWNER, { from: 'nl', to: 'en-GB' });
  assert.equal(response.statusCode, 502);
  const partial = storedDeck(db).i18n.versions['en-GB'];
  assert.equal(
    partial.title,
    'Translated roadmap',
    'later valid title is accepted',
  );
  assert.equal(partial.slides[0].content.title, '');
  assert.equal(
    partial.translationSources[translationFieldKey('slide-0', ['title'])],
    undefined,
  );
  assert.equal(storedDeck(db).i18n.translation['en-GB'].status, 'partial');
  omit = false;
  const retry = await editorPost(OWNER, { from: 'nl', to: 'en-GB' });
  assert.equal(retry.statusCode, 200);
  assert.equal(
    storedDeck(db).i18n.versions['en-GB'].slides[0].content.title,
    'Translated Titel 0',
  );
  assert.equal(storedDeck(db).i18n.translation['en-GB'].status, 'done');
});

test('an interrupted overwrite leaves future batches blank so fillMissing retry completes the replacement', async (t) => {
  const source = { ...LARGE_NL, slides: LARGE_NL.slides.slice(0, 8) };
  const db = await installDb({ nl: source, de: source });
  const vendor = stubBudgetedModel(t, {
    failAt: 2,
    beforeResponse: async (batch) => {
      if (batch === 1)
        storedDeck(db).i18n.versions.de.slides[6].content.title =
          'Concurrent translation';
    },
  });
  const failed = await editorPost(OWNER, {
    from: 'nl',
    to: 'de',
    overwrite: true,
  });
  assert.equal(failed.statusCode, 502);
  assert.equal(storedDeck(db).i18n.versions.de.slides[4].content.title, '');
  vendor.resume();
  const retry = await editorPost(OWNER, {
    from: 'nl',
    to: 'de',
    fillMissing: true,
  });
  assert.equal(retry.statusCode, 200);
  assert.equal(
    storedDeck(db).i18n.versions.de.slides[7].content.title,
    'Translated Titel 7',
  );
  assert.equal(
    storedDeck(db).i18n.versions.de.slides[6].content.title,
    'Concurrent translation',
  );
  assert.equal(storedDeck(db).i18n.translation.de.status, 'done');
});

test('overwrite refreshes provenance for an accepted answer equal to existing target text', async (t) => {
  const db = await installDb({
    de: {
      title: 'Feuille de route',
      slides: [
        slide('slide-1', 'Bonjour', 'title-slide'),
        slide('slide-2', 'Deux', 'content-slide'),
      ],
    },
  });
  storedDeck(db).i18n.versions.de.translationSources = {
    [translationFieldKey('slide-1', ['title'])]: translationSource(
      'nl',
      'Old source',
    ),
  };
  stubModel(t);
  const response = await editorPost(OWNER, {
    from: 'nl',
    to: 'de',
    overwrite: true,
  });
  assert.equal(response.statusCode, 200);
  assert.deepEqual(
    storedDeck(db).i18n.versions.de.translationSources[
      translationFieldKey('slide-1', ['title'])
    ],
    translationSource('nl', 'Hoi'),
  );
});

test('creating a target does not restore source slides deleted during the model call', async (t) => {
  const db = await installDb({ de: null });
  const model = stubDelayedModel(t);
  const pending = editorPost(OWNER, { from: 'nl', to: 'fr' });
  await model.started;
  storedDeck(db).i18n.versions.nl.slides.pop();
  storedDeck(db).slides.pop();
  model.release();
  const response = await pending;
  assert.equal(response.statusCode, 200);
  assert.equal(storedDeck(db).i18n.versions.fr.slides.length, 1);
});

for (const overwrite of [false, true]) {
  test(`translation creates target slides missing at the start (overwrite: ${overwrite})`, async (t) => {
    const db = await installDb({
      de: { ...DE, slides: DE.slides.slice(0, 1) },
    });
    stubModel(t);
    const response = await editorPost(OWNER, {
      from: 'nl',
      to: 'de',
      overwrite,
    });
    assert.equal(response.statusCode, 200);
    assert.equal(storedDeck(db).i18n.versions.de.slides.length, 2);
    assert.equal(
      storedDeck(db).i18n.versions.de.slides[1].content.title,
      'Deux',
    );
    assert.deepEqual(
      storedDeck(db).i18n.versions.de.translationSources[
        translationFieldKey('slide-2', ['title'])
      ],
      translationSource('nl', 'Twee'),
    );
  });
}
