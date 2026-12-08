import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { testScope } from './helpers/storage-scope.js';
import { seedRow } from './helpers/theme-seed.js';
import {
  sessionFor,
  userIdFor,
  userRows,
} from './helpers/identity-fixtures.js';

process.env.AUTH_SECRET = 'deckyard-test-b568'.padEnd(40, '0');
process.env.DEFAULT_ORGANIZATION_ID ||= '00000000-0000-0000-0000-0000000000aa';
process.env.STORAGE_MODE = 'postgres';
delete process.env.SANDBOX_MODE;

const OWNER = 'owner@example.com';
const OTHER = 'other@example.com';
const ORG = process.env.DEFAULT_ORGANIZATION_ID;
const ABSENT = '00000000-0000-4000-8000-00000000dead';
const { createFakeDb } = await import('./helpers/fake-db.js');
const { __setTestDb } = await import('../server/db/client.js');
const { initializeStorage } = await import('../server/db/lifecycle.js');
const { createPresentation } =
  await import('../server/storage/presentations/index.js');
const { addCollaborator } = await import('../server/storage/collaborators.js');
const { handlePresentations } =
  await import('../server/routes/api/presentations/index.js');
const { McpServer } = await import('../server/mcp/protocol.js');
const { registerTools } = await import('../server/mcp/tools.js');

let db;

test.before(async () => {
  db = createFakeDb({
    organizations: [{ id: ORG, name: 'Default', slug: 'default' }],
    users: userRows(OWNER, OTHER),
    themes: [await seedRow('brand')],
  });
  __setTestDb(db);
  await initializeStorage();
});

test.after(() => {
  __setTestDb(null);
});

function rowOf(id) {
  return db.__tables.presentations.find((row) => row.id === id);
}

async function deck({ trashed = true } = {}) {
  const pres = await createPresentation(testScope(process.cwd()), {
    title: 'Restore contract',
    ownerEmail: OWNER,
  });
  if (trashed) {
    rowOf(pres.id).trashed_at = new Date().toISOString();
    rowOf(pres.id).trashed_by_user_id = userIdFor(OWNER);
    rowOf(pres.id).trashed_by = OWNER;
  }
  return pres;
}

function response() {
  return {
    statusCode: null,
    body: null,
    setHeader() {},
    writeHead(status) {
      this.statusCode = status;
      return this;
    },
    end(payload) {
      this.body = payload ? JSON.parse(payload) : null;
    },
  };
}

async function request(
  method,
  path,
  actor = sessionFor(OWNER, { isAdmin: false }),
) {
  const req = Readable.from([]);
  req.method = method;
  req.headers = {};
  const res = response();
  await handlePresentations({
    repoRoot: process.cwd(),
    storageScope: testScope(process.cwd()),
    req,
    res,
    url: new URL(`http://test.local/api/presentations/${path}`),
    authedUser: actor,
  });
  return res;
}

test('owner restores a trashed deck and it returns to the live list', async () => {
  const pres = await deck();
  const before = await request('GET', 'trash');
  assert.ok(before.body.presentations.some((item) => item.id === pres.id));
  const restored = await request('POST', `${pres.id}/restore`);
  assert.equal(restored.statusCode, 200, JSON.stringify(restored.body));
  assert.equal(restored.body.id, pres.id);
  assert.equal(rowOf(pres.id).trashed_at, null);
  const trash = await request('GET', 'trash');
  assert.equal(trash.statusCode, 200);
  assert.ok(!trash.body.presentations.some((item) => item.id === pres.id));
  assert.equal(trash.body.nextCursor, null);
});

test('admin and the original trasher may restore after ownership changes', async () => {
  const adminDeck = await deck();
  const admin = sessionFor(OTHER, { isAdmin: true });
  assert.equal(
    (await request('POST', `${adminDeck.id}/restore`, admin)).statusCode,
    200,
  );

  const trasherDeck = await deck();
  rowOf(trasherDeck.id).owner_id = userIdFor(OTHER);
  rowOf(trasherDeck.id).created_by_user_id = userIdFor(OTHER);
  const trasher = sessionFor(OWNER, { isAdmin: false });
  assert.equal(
    (await request('POST', `${trasherDeck.id}/restore`, trasher)).statusCode,
    200,
  );
});

test('unrelated actor cannot restore or see another person’s trash', async () => {
  const pres = await deck();
  const other = sessionFor(OTHER, { isAdmin: false });
  const denied = await request('POST', `${pres.id}/restore`, other);
  assert.equal(denied.statusCode, 403);
  assert.equal(denied.body.error, 'forbidden');
  assert.ok(rowOf(pres.id).trashed_at);
  const trash = await request('GET', 'trash', other);
  assert.ok(!trash.body.presentations.some((item) => item.id === pres.id));
});

test('absent deck is 404 and a live deck is 409', async () => {
  const absent = await request('POST', `${ABSENT}/restore`);
  assert.equal(absent.statusCode, 404);
  const live = await deck({ trashed: false });
  const refused = await request('POST', `${live.id}/restore`);
  assert.equal(refused.statusCode, 409);
  assert.equal(refused.body.error, 'not_trashed');
});

test('ordinary reads hide a shared deck until the owner restores it', async () => {
  const scope = testScope(process.cwd());
  const slideTitle = 'Synthetic slide for trash access';
  const pres = await createPresentation(scope, {
    title: 'Trash access',
    ownerEmail: OWNER,
    slides: [{ type: 'title-slide', content: { title: slideTitle } }],
  });
  const grant = await addCollaborator(scope, pres.id, {
    userEmail: OTHER,
    permission: 'view',
    invitedBy: OWNER,
  });
  assert.equal(grant.ok, true);

  const collaborator = sessionFor(OTHER, { isAdmin: false });
  const server = new McpServer();
  registerTools(server);
  const mcp = (name, args, email = OTHER) =>
    server.tools.get(name).handler(args, {
      ownerEmail: email,
      userId: userIdFor(email),
      organizationId: ORG,
    });
  const presentation = { presentationId: pres.id };
  await mcp(
    'add_comment',
    { ...presentation, body: 'Synthetic review' },
    OWNER,
  );

  async function assertReadable() {
    const app = await request('GET', pres.id, collaborator);
    assert.equal(app.statusCode, 200);
    assert.equal(app.body.slides[0].content.title, slideTitle);
    const result = await mcp('get_presentation', presentation);
    assert.equal(result.slides[0].content.title, slideTitle);
    const metadata = await mcp('get_presentation_url', presentation);
    assert.equal(metadata.title, pres.title);
    const html = await mcp('preview_slide', { ...presentation, slideIndex: 0 });
    assert.ok(html.includes(slideTitle));
    const list = await mcp('list_presentations', { ownership: 'shared' });
    assert.ok(list.presentations.some(({ id }) => id === pres.id));
    const comments = await mcp('list_recent_comments', { ownership: 'shared' });
    assert.ok(
      comments.comments.some(
        ({ presentationId }) => presentationId === pres.id,
      ),
    );
  }

  await assertReadable();
  assert.equal((await request('DELETE', pres.id)).statusCode, 200);

  for (const path of [pres.id, `${pres.id}?lang=nl`, `${pres.id}/thumbnail`]) {
    const response = await request('GET', path, collaborator);
    assert.equal(response.statusCode, 404, path);
    assert.equal(response.body.error, 'not_found', path);
    assert.equal(response.body.slides, undefined, path);
  }
  for (const [tool, extra] of [
    ['get_presentation', {}],
    ['get_presentation_url', {}],
    ['preview_slide', { slideIndex: 0 }],
    ['preview_presentation', {}],
    ['export_presentation', { format: 'json' }],
    ['validate_presentation', {}],
    ['analyze_presentation', {}],
    ['list_comments', {}],
    ['list_collaborators', {}],
  ]) {
    await assert.rejects(
      mcp(tool, { ...presentation, ...extra }),
      { statusCode: 404 },
      tool,
    );
  }
  await assert.rejects(mcp('get_presentation', presentation, OWNER), {
    statusCode: 404,
  });
  const list = await mcp('list_presentations', { ownership: 'shared' });
  assert.ok(!list.presentations.some(({ id }) => id === pres.id));
  const comments = await mcp('list_recent_comments', { ownership: 'shared' });
  assert.ok(
    !comments.comments.some(({ presentationId }) => presentationId === pres.id),
  );

  assert.equal((await request('POST', `${pres.id}/restore`)).statusCode, 200);
  await assertReadable();
  const restored = await mcp('get_presentation', presentation, OWNER);
  assert.equal(restored.slides[0].content.title, slideTitle);
});

test('the owner can still permanently delete a trashed deck', async () => {
  const pres = await deck();
  assert.equal(
    (await request('DELETE', `${pres.id}/permanent`)).statusCode,
    200,
  );
  assert.equal(rowOf(pres.id), undefined);
});
