/**
 * Behaviour coverage for the anonymous, capability-authorized surfaces (B77):
 * the follow-along audience write paths and the public share-link viewer. None
 * of these carry a session — the live follow code and the share token *are* the
 * authorization — so their gates are the whole security story, and until now no
 * test imported the handlers.
 *
 *   - server/routes/api/follow/questions.js  — audience Q&A (list / ask / upvote /
 *     cancel)
 *   - server/routes/api/follow/interactions.js — audience poll/likert/feedback
 *     (current / state / vote / feedback)
 *   - server/routes/static/share-viewer.js   — token → app shell + og: metadata
 *   - the three `render-slide` rows (share, follow, live session) — a
 *     server-rendered type drawn for a viewer with no session (B287)
 *
 * It also covers the four handlers this file did not reach when it was written
 * (B114) — `handleFollowCancel`, `handleFollowInteractionState` and
 * `handleFollowInteractionFeedback` — which were left with only their
 * `route-dispatch-follow` shape row: a table proving a path maps to a handler
 * *name*, and nothing about what the handler does.
 *
 * The handlers run against the real storage layer on the in-memory database
 * double (as the live-session and authz tests do), so these assert real
 * behaviour, not source shape. The boundary pinned throughout:
 *
 *   - a live session with a valid follow state accepts writes; a not-live deck
 *     refuses them (400), so a stale or wrong id never addresses a session;
 *   - the Q&A capability gate is honoured (disabled → refused, and an
 *     interactive current slide suppresses Q&A);
 *   - the share viewer serves the shell with *escaped* og: metadata for a valid
 *     token, and leaks no presentation data for an unknown one.
 *
 * Run with: node --test tests/anon-follow-and-share-surfaces.test.js
 */

import {
  createMockRes,
  createMockReq,
  createMockSseRes,
} from './helpers/http-mocks.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import path from 'node:path';
import { testScope } from './helpers/storage-scope.js';
import { brandSeedRow } from './helpers/theme-seed.js';

process.env.DEFAULT_ORGANIZATION_ID ||= '00000000-0000-0000-0000-0000000000aa';
const ORG = process.env.DEFAULT_ORGANIZATION_ID;
const REPO_ROOT = '/tmp/deckyard-anon-surfaces-test';
const OWNER = 'owner@example.com';

const { createFakeDb } = await import('./helpers/fake-db.js');
const { __setTestDb } = await import('../server/db/client.js');
const { initializeStorage } = await import('../server/db/lifecycle.js');
const { createPresentation, getPresentation, updatePresentation } =
  await import('../server/storage/presentations/index.js');
const { createLiveSession, updateLiveSessionState } =
  await import('../server/storage/live-sessions/index.js');
const { createShareLink, revokeShareLink } =
  await import('../server/storage/share-links/index.js');
const { handleSharePublic } =
  await import('../server/routes/api/share-links/index.js');
const { handleFollowPublic } =
  await import('../server/routes/api/follow/index.js');
const { handleLiveSessionsPublic } =
  await import('../server/routes/api/live-session-audience.js');
const { resetRateLimitBuckets } = await import('../server/utils/rate-limit.js');

const { handleFollowQuestions, handleFollowUpvote, handleFollowCancel } =
  await import('../server/routes/api/follow/questions.js');
const {
  handleFollowInteractionsCurrent,
  handleFollowInteractionState,
  handleFollowInteractionVote,
  handleFollowInteractionFeedback,
} = await import('../server/routes/api/follow/interactions.js');
const { handleFollowPresentation } =
  await import('../server/routes/api/follow/presentation.js');
const { handleFollowEvents } =
  await import('../server/routes/api/follow/events.js');
const { handleFollowQuestionsEvents } =
  await import('../server/routes/api/follow/questions-events.js');
const {
  followAudiencePresentation,
  followAudienceState,
  followWireState,
  computeAudienceCapabilitiesFromState,
} = await import('../server/routes/api/follow/helpers.js');
const { handleShareLink } =
  await import('../server/routes/static/share-viewer.js');
const { getErrorStatus } = await import('../server/utils/http.js');

/** A second organization, for the registry the share render must not reach. */
const OTHER_ORG = '00000000-0000-0000-0000-0000000000bb';

/**
 * One published `custom_slide_types` row: a type only the server can draw,
 * standing in for a fork type (B287).
 */
function publishedTypeRow({ id, organizationId, slug }) {
  return {
    id,
    organization_id: organizationId,
    slug,
    label: slug,
    base_type: null,
    fields: [
      { key: 'title', type: 'string', label: 'Title' },
      { key: 'picture', type: 'image', label: 'Picture' },
    ],
    defaults: { title: '' },
    defaults_by_lang: null,
    template: `<div class="slide ${slug}-marker"><h2>{{esc title}}</h2></div>`,
    css: null,
    usage: null,
    is_published: true,
    sort_order: 0,
    created_at: '2026-09-15T00:00:00.000Z',
    updated_at: '2026-09-15T00:00:00.000Z',
    created_by: null,
  };
}

/** The in-memory database, for the rows no write path may produce. */
let fakeDb;

test.before(async () => {
  fakeDb = createFakeDb({
    themes: [await brandSeedRow()],
    organizations: [
      { id: ORG, name: 'Default', slug: 'default' },
      { id: OTHER_ORG, name: 'Other', slug: 'other' },
    ],
    custom_slide_types: [
      publishedTypeRow({
        id: 'cst-home-wall',
        organizationId: ORG,
        slug: 'home-wall',
      }),
      publishedTypeRow({
        id: 'cst-away-wall',
        organizationId: OTHER_ORG,
        slug: 'away-wall',
      }),
    ],
  });
  __setTestDb(fakeDb);
  await initializeStorage();
});
test.after(() => {
  __setTestDb(null);
});
test.beforeEach(() => {
  resetRateLimitBuckets();
});

// ---------------------------------------------------------------------------
// Fakes
// ---------------------------------------------------------------------------

const jsonBody = (res) => JSON.parse(String(res.body || '{}'));

/** Presenter scope (states its organization — a state push is not anonymous). */
const presenterScope = { repoRoot: REPO_ROOT, organizationId: ORG };

/**
 * A deck with a live session pushed onto the given slide, so
 * `getFollowStateForPresentation` reports `status: 'live'`.
 */
async function seedLiveDeck({
  slides,
  currentSlide = 0,
  slideType,
  settings,
} = {}) {
  const pres = await createPresentation(testScope(), {
    title: 'Live deck',
    ownerEmail: OWNER,
    slides: slides || [{ type: 'content-slide', content: { title: 'A' } }],
  });
  if (settings) {
    // qaEnabled is not on the create-time settings allowlist, so it has to be
    // set through an update.
    await updatePresentation(
      testScope(null, { actorEmail: OWNER }),
      pres.id,
      { settings },
      { actorEmail: OWNER, user: { email: OWNER } },
    );
  }
  const session = await createLiveSession(
    { repoRoot: REPO_ROOT, organizationId: ORG, actorEmail: null },
    { presentationId: pres.id },
  );
  const slide = pres.slides[currentSlide];
  await updateLiveSessionState(presenterScope, session.sessionId, {
    slideId: slide.id,
    slideIndex: currentSlide,
    slideType: slideType || slide.type,
    updatedAt: Date.now(),
  });
  return {
    pres,
    sessionId: session.sessionId,
    slideId: slide.id,
    slideIds: pres.slides.map((s) => s.id),
  };
}

// ---------------------------------------------------------------------------
// Follow Q&A (questions.js)
// ---------------------------------------------------------------------------

async function callQuestions({
  method = 'GET',
  presentationId,
  body,
  headers,
}) {
  const res = createMockRes();
  const handled = await handleFollowQuestions(
    { repoRoot: REPO_ROOT, req: createMockReq({ method, body, headers }), res },
    presentationId,
  );
  return { res, handled };
}

test('Q&A GET on a live, non-interactive slide reports canUseQa and an empty list', async () => {
  const { pres } = await seedLiveDeck();
  const { res } = await callQuestions({
    method: 'GET',
    presentationId: pres.id,
  });
  assert.equal(res.statusCode, 200);
  const out = jsonBody(res);
  assert.equal(out.status, 'live');
  assert.equal(out.capabilities.canUseQa, true);
  assert.deepEqual(out.questions, []);
});

test('Q&A POST with a valid live session accepts the question', async () => {
  const { pres } = await seedLiveDeck();
  const { res } = await callQuestions({
    method: 'POST',
    presentationId: pres.id,
    body: { text: 'What is the roadmap?', authorName: 'Anon' },
  });
  assert.equal(res.statusCode, 201);
  const out = jsonBody(res);
  assert.equal(out.ok, true);
  assert.equal(out.question.text, 'What is the roadmap?');

  // And it now shows up in the list.
  const list = jsonBody(
    (await callQuestions({ method: 'GET', presentationId: pres.id })).res,
  );
  assert.equal(list.questions.length, 1);
  assert.equal(list.questions[0].text, 'What is the roadmap?');
});

test('Q&A POST on a deck that is not live is refused (400)', async () => {
  // A presentation with no live session at all.
  const pres = await createPresentation(testScope(), {
    title: 'Dormant deck',
    ownerEmail: OWNER,
    slides: [{ type: 'content-slide', content: { title: 'A' } }],
  });
  const { res } = await callQuestions({
    method: 'POST',
    presentationId: pres.id,
    body: { text: 'anyone there?' },
  });
  assert.equal(res.statusCode, 400);
});

test('Q&A is suppressed and writes refused when the deck disables it', async () => {
  const { pres } = await seedLiveDeck({ settings: { qaEnabled: false } });

  const getOut = jsonBody(
    (await callQuestions({ method: 'GET', presentationId: pres.id })).res,
  );
  assert.equal(getOut.capabilities.canUseQa, false);
  assert.deepEqual(getOut.questions, [], 'a disabled deck leaks no questions');

  const { res } = await callQuestions({
    method: 'POST',
    presentationId: pres.id,
    body: { text: 'should be refused' },
  });
  assert.equal(res.statusCode, 400);
});

test('Q&A is suppressed while an interactive slide is current', async () => {
  const { pres } = await seedLiveDeck({
    slides: [
      {
        type: 'poll-slide',
        content: { question: 'Pick', options: [{ text: 'A' }, { text: 'B' }] },
      },
    ],
    slideType: 'poll-slide',
  });
  const out = jsonBody(
    (await callQuestions({ method: 'GET', presentationId: pres.id })).res,
  );
  assert.equal(
    out.capabilities.canUseQa,
    false,
    'the live interaction owns the audience',
  );
  assert.equal(out.capabilities.interaction.type, 'poll');
});

test('Q&A rejects an unsupported method (405)', async () => {
  const { pres } = await seedLiveDeck();
  const { res } = await callQuestions({
    method: 'PUT',
    presentationId: pres.id,
  });
  assert.equal(res.statusCode, 405);
});

test('an upvote on a deck that is not live is refused (400)', async () => {
  const pres = await createPresentation(testScope(), {
    title: 'Dormant deck 2',
    ownerEmail: OWNER,
    slides: [{ type: 'content-slide', content: { title: 'A' } }],
  });
  const res = createMockRes();
  await handleFollowUpvote(
    { repoRoot: REPO_ROOT, req: createMockReq({ method: 'POST' }), res },
    pres.id,
    'some-question-id',
  );
  assert.equal(res.statusCode, 400);
});

// --- cancel: only the device that asked may withdraw the question ----------
// The whole authorization here is a cookie the audience member was handed when
// they asked. There is no session and no account, so "is this your question?"
// is `sb_qa` against `questions.author_id` and nothing else — which makes the
// wrong-device case the security cell of this endpoint.

/** The `sb_qa=` cookie a Set-Cookie header hands back, ready to send again. */
function qaCookieFrom(res) {
  const raw = res.headers?.['Set-Cookie'];
  const set = Array.isArray(raw) ? raw.join(';') : String(raw || '');
  const m = /sb_qa=([^;]+)/.exec(set);
  return m ? `sb_qa=${m[1]}` : null;
}

async function callCancel({
  presentationId,
  questionId,
  headers,
  method = 'POST',
}) {
  const res = createMockRes();
  await handleFollowCancel(
    { repoRoot: REPO_ROOT, req: createMockReq({ method, headers }), res },
    presentationId,
    questionId,
  );
  return res;
}

test('the device that asked a question may withdraw it', async () => {
  const { pres } = await seedLiveDeck();
  const asked = await callQuestions({
    method: 'POST',
    presentationId: pres.id,
    body: { text: 'Withdrawn in a moment' },
  });
  const cookie = qaCookieFrom(asked.res);
  assert.ok(cookie, 'asking hands the device its sb_qa cookie');
  const questionId = jsonBody(asked.res).question.id;

  const res = await callCancel({
    presentationId: pres.id,
    questionId,
    headers: { cookie },
  });
  assert.equal(res.statusCode, 200);

  const list = jsonBody(
    (await callQuestions({ method: 'GET', presentationId: pres.id })).res,
  );
  assert.deepEqual(list.questions, [], 'the withdrawn question is gone');
});

test('another device may not withdraw someone else’s question', async () => {
  const { pres } = await seedLiveDeck();
  const asked = await callQuestions({
    method: 'POST',
    presentationId: pres.id,
    body: { text: 'Not yours to withdraw' },
  });
  const questionId = jsonBody(asked.res).question.id;

  // A different `sb_qa` — the shape a second audience member arrives in.
  const res = await callCancel({
    presentationId: pres.id,
    questionId,
    headers: { cookie: 'sb_qa=some-other-device' },
  });
  assert.notEqual(res.statusCode, 200);

  const list = jsonBody(
    (await callQuestions({ method: 'GET', presentationId: pres.id })).res,
  );
  assert.equal(list.questions.length, 1, 'the question is still there');
});

test('cancelling on a deck that is not live is refused (400)', async () => {
  const pres = await createPresentation(testScope(), {
    title: 'Dormant deck 4',
    ownerEmail: OWNER,
    slides: [{ type: 'content-slide', content: { title: 'A' } }],
  });
  const res = await callCancel({
    presentationId: pres.id,
    questionId: 'whatever',
    headers: { cookie: 'sb_qa=some-device' },
  });
  assert.equal(res.statusCode, 400);
});

test('cancelling is refused when the deck disables Q&A (400)', async () => {
  // The gate is re-checked on the write, not only on the read that hid the UI.
  const { pres } = await seedLiveDeck({ settings: { qaEnabled: false } });
  const res = await callCancel({
    presentationId: pres.id,
    questionId: 'whatever',
    headers: { cookie: 'sb_qa=some-device' },
  });
  assert.equal(res.statusCode, 400);
});

test('cancel rejects an unsupported method (405)', async () => {
  const { pres } = await seedLiveDeck();
  const res = await callCancel({
    presentationId: pres.id,
    questionId: 'whatever',
    method: 'GET',
  });
  assert.equal(res.statusCode, 405);
});

// ---------------------------------------------------------------------------
// Follow interactions (interactions.js)
// ---------------------------------------------------------------------------

async function callInteractionsCurrent({ presentationId, headers } = {}) {
  const res = createMockRes();
  await handleFollowInteractionsCurrent(
    {
      repoRoot: REPO_ROOT,
      req: createMockReq({ method: 'GET', headers }),
      res,
      url: new URL(
        `/api/follow/${presentationId}/interactions/current`,
        'http://localhost',
      ),
    },
    presentationId,
  );
  return res;
}

async function callVote({ presentationId, slideId, body }) {
  const res = createMockRes();
  await handleFollowInteractionVote(
    { repoRoot: REPO_ROOT, req: createMockReq({ method: 'POST', body }), res },
    presentationId,
    slideId,
  );
  return res;
}

// The interaction *gates* (not-live, wrong-slide, non-interactive) are pinned
// here. The accepted-vote happy path and the poll/likert/feedback aggregate
// shapes read through raw `sql` queries the in-memory double does not run, so
// they live in tests/pg/live-interactions.pgtest.js against real Postgres.

test('interactions/current on a non-interactive live slide carries no interaction', async () => {
  const { pres } = await seedLiveDeck(); // content-slide
  const out = jsonBody(
    await callInteractionsCurrent({ presentationId: pres.id }),
  );
  assert.equal(out.status, 'live');
  assert.equal(out.interaction, null);
});

test('voting on a deck that is not live is refused (400)', async () => {
  const pres = await createPresentation(testScope(), {
    title: 'Dormant deck 3',
    ownerEmail: OWNER,
    slides: [
      {
        type: 'poll-slide',
        content: { question: 'Q', options: [{ text: 'A' }, { text: 'B' }] },
      },
    ],
  });
  const res = await callVote({
    presentationId: pres.id,
    slideId: pres.slides[0].id,
    body: { optionIndex: 0 },
  });
  assert.equal(res.statusCode, 400);
});

test('voting on a slide other than the current one is refused (400)', async () => {
  const { pres } = await seedLiveDeck({
    slides: [
      {
        type: 'poll-slide',
        content: { question: 'Q', options: [{ text: 'A' }, { text: 'B' }] },
      },
      {
        type: 'poll-slide',
        content: { question: 'Q2', options: [{ text: 'C' }, { text: 'D' }] },
      },
    ],
    currentSlide: 0,
    slideType: 'poll-slide',
  });
  // Vote targets the *other* slide, which is not the presenter's current one.
  const res = await callVote({
    presentationId: pres.id,
    slideId: pres.slides[1].id,
    body: { optionIndex: 0 },
  });
  assert.equal(res.statusCode, 400);
});

// --- state and feedback: the two gates the dispatch table could not show ----
// `handleFollowInteractionState` is a *read* on a public endpoint, so its rule
// is a leak rule: only the presenter's current slide, never session-wide
// history. `handleFollowInteractionFeedback` is the write beside it, and both
// re-derive live-ness rather than trusting the caller's slide id.
//
// The *gates* are what live here. Both handlers finish in an aggregate query
// written with raw `sql`, which the in-memory double does not run — the same
// boundary the vote path above already sits on — so the accepted-write and
// aggregate-shape halves stay in tests/pg/live-interactions.pgtest.js against
// real PostgreSQL. Every cell below therefore ends before that line, which is
// also where the authorization decisions are.

async function callInteractionState({
  presentationId,
  slideId,
  method = 'GET',
  headers,
}) {
  const res = createMockRes();
  await handleFollowInteractionState(
    { repoRoot: REPO_ROOT, req: createMockReq({ method, headers }), res },
    presentationId,
    slideId,
  );
  return res;
}

async function callFeedback({
  presentationId,
  slideId,
  body,
  method = 'POST',
}) {
  const res = createMockRes();
  await handleFollowInteractionFeedback(
    { repoRoot: REPO_ROOT, req: createMockReq({ method, body }), res },
    presentationId,
    slideId,
  );
  return res;
}

test('interaction state on a deck that is not live carries no state and does not 404', async () => {
  // A 200 with `interactionState: null` rather than an error: the audience page
  // polls this, and "the talk has not started" is an answer, not a failure.
  const pres = await createPresentation(testScope(), {
    title: 'Dormant deck 5',
    ownerEmail: OWNER,
    slides: [
      {
        type: 'poll-slide',
        content: { question: 'Q', options: [{ text: 'A' }, { text: 'B' }] },
      },
    ],
  });
  const res = await callInteractionState({
    presentationId: pres.id,
    slideId: pres.slides[0].id,
  });
  assert.equal(res.statusCode, 200);
  const out = jsonBody(res);
  assert.notEqual(out.status, 'live');
  assert.equal(out.interactionState, null);
});

test('interaction state for a slide other than the current one is refused (400)', async () => {
  // The leak rule: asking for slide 2 while the presenter is on slide 1 would
  // hand out the tally of a poll the room has not been shown yet.
  const { pres } = await seedLiveDeck({
    slides: [
      {
        type: 'poll-slide',
        content: { question: 'Q', options: [{ text: 'A' }, { text: 'B' }] },
      },
      {
        type: 'poll-slide',
        content: { question: 'Q2', options: [{ text: 'C' }, { text: 'D' }] },
      },
    ],
    currentSlide: 0,
    slideType: 'poll-slide',
  });
  const res = await callInteractionState({
    presentationId: pres.id,
    slideId: pres.slides[1].id,
  });
  assert.equal(res.statusCode, 400);
});

test('interaction state with no slide id at all is refused (400)', async () => {
  const { pres, slideId } = await seedLiveDeck({
    slides: [
      {
        type: 'poll-slide',
        content: { question: 'Q', options: [{ text: 'A' }, { text: 'B' }] },
      },
    ],
    slideType: 'poll-slide',
  });
  assert.ok(slideId);
  const res = await callInteractionState({
    presentationId: pres.id,
    slideId: '',
  });
  assert.equal(res.statusCode, 400);
});

test('interaction state on a live but non-interactive slide is refused (400)', async () => {
  const { pres, slideId } = await seedLiveDeck(); // content-slide
  const res = await callInteractionState({
    presentationId: pres.id,
    slideId,
  });
  assert.equal(res.statusCode, 400);
});

test('interaction state rejects an unsupported method (405)', async () => {
  const { pres, slideId } = await seedLiveDeck();
  const res = await callInteractionState({
    presentationId: pres.id,
    slideId,
    method: 'POST',
  });
  assert.equal(res.statusCode, 405);
});

test('feedback on a deck that is not live is refused (400)', async () => {
  const pres = await createPresentation(testScope(), {
    title: 'Dormant deck 6',
    ownerEmail: OWNER,
    slides: [{ type: 'feedback-slide', content: { question: 'How was it?' } }],
  });
  const res = await callFeedback({
    presentationId: pres.id,
    slideId: pres.slides[0].id,
    body: { text: 'great' },
  });
  assert.equal(res.statusCode, 400);
});

test('feedback on a slide other than the current one is refused (400)', async () => {
  const { pres } = await seedLiveDeck({
    slides: [
      { type: 'feedback-slide', content: { question: 'How was it?' } },
      { type: 'feedback-slide', content: { question: 'And now?' } },
    ],
    currentSlide: 0,
    slideType: 'feedback-slide',
  });
  const res = await callFeedback({
    presentationId: pres.id,
    slideId: pres.slides[1].id,
    body: { text: 'sneaking one in early' },
  });
  assert.equal(res.statusCode, 400);
});

test('feedback on a current slide that is not a feedback slide is refused (400)', async () => {
  // Slide *type* is re-read from the live state, so posting free text at a poll
  // does not become a write just because the ids line up.
  const { pres, slideId } = await seedLiveDeck({
    slides: [
      {
        type: 'poll-slide',
        content: { question: 'Q', options: [{ text: 'A' }, { text: 'B' }] },
      },
    ],
    slideType: 'poll-slide',
  });
  const res = await callFeedback({
    presentationId: pres.id,
    slideId,
    body: { text: 'not a poll answer' },
  });
  assert.equal(res.statusCode, 400);
});

test('feedback rejects an unsupported method (405)', async () => {
  const { pres, slideId } = await seedLiveDeck();
  const res = await callFeedback({
    presentationId: pres.id,
    slideId,
    method: 'GET',
  });
  assert.equal(res.statusCode, 405);
});

// The storage reasons these two handlers forward (B93). The handlers pre-check
// live-ness, the current slide and the slide type, so `voteInteraction` /
// `submitFeedback` can only fail underneath them on a race — the session
// disappearing, or the pool going down, between the follow-state read and the
// write. That makes the branches unreachable from a driven request, so what is
// pinned here is the mapping the handlers apply to them: `jsonError(res,
// getErrorStatus(reason), reason)`. The statuses are deliberate — a session
// that is gone is a 404, not a 400, and a pool that is down must not answer
// 4xx at all.
test('the audience write paths map their storage reasons to deliberate statuses', () => {
  assert.equal(getErrorStatus('invalid'), 400); // blank slide/device id, empty text
  assert.equal(getErrorStatus('not_found'), 404); // the session is gone
  assert.equal(getErrorStatus('closed'), 409); // the presenter shut the interaction
  assert.equal(getErrorStatus('unavailable'), 503); // ours, not the caller's
});

// ---------------------------------------------------------------------------
// Share-link viewer (share-viewer.js)
// ---------------------------------------------------------------------------

const CLIENT_DIR = path.join(process.cwd(), 'client');

async function callShare({ token, method = 'GET' }) {
  const res = createMockRes();
  const handled = await handleShareLink({
    repoRoot: process.cwd(),
    req: createMockReq({ method, headers: { host: 'example.com' } }),
    res,
    url: new URL(`/s/${token}`, 'http://example.com'),
    clientDir: CLIENT_DIR,
  });
  return { res, handled };
}

async function seedShareLink(title) {
  const pres = await createPresentation(testScope(), {
    title,
    ownerEmail: OWNER,
    slides: [{ type: 'content-slide', content: { title: 'A' } }],
  });
  const link = await createShareLink(testScope(), pres.id, {
    permission: 'view',
  });
  return {
    pres,
    token: link.token || link.shareLink?.token || link?.link?.token,
  };
}

test('a valid share token serves the shell with escaped og: metadata', async () => {
  const { token } = await seedShareLink('<script>alert(1)</script> deck');
  assert.ok(token, 'share link created with a token');

  const { res, handled } = await callShare({ token });
  assert.equal(handled, true);
  assert.equal(res.statusCode, 200);
  const html = String(res.body || '');
  // The title is present, HTML-escaped, and never as raw markup.
  assert.match(
    html,
    /og:title" content="&lt;script&gt;alert\(1\)&lt;\/script&gt; deck"/,
  );
  assert.doesNotMatch(html, /content="<script>alert\(1\)<\/script> deck"/);
});

test('a share link keeps the deck title and takes the instance preview image (B186)', async () => {
  const saved = { name: process.env.APP_NAME, img: process.env.OG_IMAGE_URL };
  process.env.APP_NAME = 'Acme Slides';
  process.env.OG_IMAGE_URL = '/custom/assets/images/acme-card.png';
  try {
    const { token } = await seedShareLink('Quarterly review');
    const { res } = await callShare({ token });
    const html = String(res.body || '');
    assert.match(html, /og:title" content="Quarterly review"/);
    assert.match(html, /og:site_name" content="Acme Slides"/);
    assert.match(
      html,
      /og:image" content="http[^"]*\/custom\/assets\/images\/acme-card\.png"/,
    );
    assert.doesNotMatch(html, /slides-previewimage|content="Deckyard"/);
    // The shell's own preview tags are gone, multi-line ones included.
    for (const key of [
      'description',
      'twitter:description',
      'twitter:image',
      'og:image',
    ]) {
      assert.equal(html.split(`"${key}"`).length - 1, 1, key);
    }
  } finally {
    if (saved.name === undefined) delete process.env.APP_NAME;
    else process.env.APP_NAME = saved.name;
    if (saved.img === undefined) delete process.env.OG_IMAGE_URL;
    else process.env.OG_IMAGE_URL = saved.img;
  }
});

test('an unknown share token serves the shell but leaks no presentation', async () => {
  // A real deck exists, but we request a token that resolves to nothing.
  await seedShareLink('Secret quarterly numbers');
  const { res, handled } = await callShare({
    token: 'this-token-does-not-exist',
  });
  assert.equal(handled, true);
  assert.equal(res.statusCode, 200);
  const html = String(res.body || '');
  assert.doesNotMatch(
    html,
    /Secret quarterly numbers/,
    'no deck title leaks for an unknown token',
  );
});

test('the share viewer ignores a non-GET request', async () => {
  const { token } = await seedShareLink('Any deck');
  const { handled } = await callShare({ token, method: 'POST' });
  assert.equal(handled, false, 'only GET is a share-viewer request');
});

// ---------------------------------------------------------------------------
// The deck payload states its own language (presentation.js)
// ---------------------------------------------------------------------------

/**
 * The audience view renders the slides this payload carries, and the built-in
 * copy of an interactive type (poll, likert, feedback) reads the language it is
 * given — `docs/reference/slide-copy-language.md`. Every other render surface
 * asks `resolveDeckLang(pres)`; the audience cannot, because what it holds is a
 * *picked* version, not the stored deck. So the route stamps the answer, and
 * these two rows pin that it is the language of the slides actually served.
 */
async function callFollowPresentation(presentationId, { lang } = {}) {
  const res = createMockRes();
  const qs = lang ? `?lang=${encodeURIComponent(lang)}` : '';
  const handled = await handleFollowPresentation(
    {
      repoRoot: REPO_ROOT,
      req: createMockReq({ method: 'GET' }),
      res,
      url: new URL(
        `/api/follow/${presentationId}/presentation${qs}`,
        'http://example.com',
      ),
    },
    presentationId,
  );
  return { res, handled, body: jsonBody(res) };
}

test('the follow payload names the language of the slides it serves', async () => {
  const { pres } = await seedLiveDeck({
    slides: [{ type: 'poll-slide', content: { question: 'Welke kleur?' } }],
  });

  const { body } = await callFollowPresentation(pres.id);
  assert.equal(
    body.presentation.lang,
    'nl',
    'a deck with no version requested serves its own language',
  );
});

test('a requested language version is the language the payload states', async () => {
  const { pres } = await seedLiveDeck({
    slides: [{ type: 'poll-slide', content: { question: 'Welke kleur?' } }],
  });
  const nlSlides = pres.slides;
  const enSlides = pres.slides.map((s) => ({
    ...s,
    content: { ...s.content, question: 'Which colour?' },
  }));
  await updatePresentation(
    testScope(null, { actorEmail: OWNER }),
    pres.id,
    {
      i18n: {
        dominant: 'nl',
        versions: {
          nl: { title: 'Live deck', slides: nlSlides },
          'en-GB': { title: 'Live deck', slides: enSlides },
        },
      },
    },
    { actorEmail: OWNER, user: { email: OWNER } },
  );

  const { body } = await callFollowPresentation(pres.id, { lang: 'en-GB' });
  assert.equal(body.status, 'live', 'the English version is complete');
  assert.equal(
    body.presentation.slides[0].content.question,
    'Which colour?',
    'the English slides were served — otherwise the language below is vacuous',
  );
  assert.equal(
    body.presentation.lang,
    'en-GB',
    'and the payload says so, so the audience view renders English poll copy',
  );

  // The same deck, no version asked for: the dominant language, not the last
  // one requested.
  const plain = await callFollowPresentation(pres.id);
  assert.equal(plain.body.presentation.lang, 'nl');
});

test('follow hides private and presentation-only slides in payload, state, render and interactions', async () => {
  const { pres, sessionId, slideIds } = await seedLiveDeck({
    slides: [
      { type: 'content-slide', content: { title: 'VISIBLE-BEFORE' } },
      {
        type: 'poll-slide',
        content: { question: 'PRIVATE-POLL', options: ['PRIVATE-OPTION', 'B'] },
        visibility: { hideFromViewers: true },
        notes: 'PRIVATE-NOTE',
        _aiReasoning: 'PRIVATE-REASON',
      },
      {
        type: 'content-slide',
        content: { title: 'PRESENTATION-HIDDEN' },
        visibility: { hideInPresentation: true },
      },
      {
        type: 'content-slide',
        content: { title: 'VISIBLE-AFTER' },
        notes: 'VISIBLE-NOTE',
        _aiWarnings: ['VISIBLE-WARNING'],
      },
    ],
    currentSlide: 1,
  });

  const hidden = await callFollowPresentation(pres.id);
  assert.equal(hidden.body.slideId, '');
  assert.equal(hidden.body.slideIndex, -1);
  assert.equal(hidden.body.capabilities.interaction, undefined);
  assert.deepEqual(
    hidden.body.presentation.slides.map((slide) => slide.id),
    [slideIds[0], slideIds[3]],
  );
  const bytes = String(hidden.res.body);
  for (const marker of [
    'PRIVATE-POLL',
    'PRIVATE-OPTION',
    'PRIVATE-NOTE',
    'PRIVATE-REASON',
    'PRESENTATION-HIDDEN',
    'VISIBLE-NOTE',
    'VISIBLE-WARNING',
  ])
    assert.equal(bytes.includes(marker), false, marker);

  const state = await callPublic(handleFollowPublic, {
    path: `/api/follow/${pres.id}/state`,
    method: 'GET',
  });
  assert.equal(state.body.slideId, '');
  assert.equal(state.body.slideIndex, -1);

  const current = await callPublic(handleFollowPublic, {
    path: `/api/follow/${pres.id}/interactions/current`,
    method: 'GET',
  });
  assert.equal(current.body.interaction, null);
  assert.equal(JSON.stringify(current.body).includes('PRIVATE-POLL'), false);

  for (const slideId of [slideIds[1], slideIds[2]]) {
    const rendered = await callPublic(handleFollowPublic, {
      path: `/api/follow/${pres.id}/render-slide`,
      body: { slideId, lang: null },
    });
    assert.equal(rendered.status, 404);
  }
  const vote = await callPublic(handleFollowPublic, {
    path: `/api/follow/${pres.id}/interactions/${slideIds[1]}/vote`,
    body: { optionIndex: 0 },
  });
  assert.equal(vote.status, 400);

  await updateLiveSessionState(presenterScope, sessionId, {
    slideId: slideIds[3],
    slideIndex: 3,
    slideType: 'content-slide',
    updatedAt: Date.now(),
  });
  const after = await callFollowPresentation(pres.id);
  assert.equal(after.body.slideId, slideIds[3]);
  assert.equal(after.body.slideIndex, 1);
  assert.equal(after.body.presentation.slides.length, 2);
});

test('follow HTTP state never exposes the presenter bearer capability or hidden state', async () => {
  const { pres, sessionId, slideIds } = await seedLiveDeck({
    slides: [
      {
        type: 'poll-slide',
        content: { question: 'HIDDEN-CAPABILITY-POLL', options: ['A', 'B'] },
        visibility: { hideFromViewers: true },
        notes: 'AUTHOR-CAPABILITY-NOTE',
      },
    ],
  });
  const companion = await callPublic(handleLiveSessionsPublic, {
    path: `/api/live-sessions/${sessionId}/deck`,
    method: 'GET',
  });
  assert.equal(companion.status, 200);
  assert.equal(
    JSON.stringify(companion.body).includes('AUTHOR-CAPABILITY-NOTE'),
    true,
  );
  for (const suffix of [
    'presentation',
    'state',
    'questions',
    'interactions/current',
  ]) {
    const result = await callPublic(handleFollowPublic, {
      path: `/api/follow/${pres.id}/${suffix}`,
      method: 'GET',
    });
    assert.equal(result.status, 200, suffix);
    const wire = JSON.stringify(result.body);
    assert.equal(
      wire.includes(sessionId),
      false,
      `${suffix}: bearer capability`,
    );
    assert.equal(
      wire.includes('sessionId'),
      false,
      `${suffix}: capability field`,
    );
    assert.equal(
      wire.includes(slideIds[0]),
      false,
      `${suffix}: hidden slide id`,
    );
    assert.equal(wire.includes('poll-slide'), false, `${suffix}: hidden type`);
  }
});

test('follow locates a stable id after a translated reorder and never reuses its old index', async () => {
  const { pres, slideIds } = await seedLiveDeck({
    slides: [
      { type: 'content-slide', content: { title: 'FIRST' } },
      {
        type: 'content-slide',
        content: { title: 'HIDDEN' },
        visibility: { hideFromViewers: true },
      },
      { type: 'content-slide', content: { title: 'THIRD' } },
    ],
    currentSlide: 2,
  });
  const translated = [pres.slides[2], pres.slides[1], pres.slides[0]].map(
    (slide) => ({
      ...slide,
      content: { title: `EN-${slide.content.title}` },
    }),
  );
  await updatePresentation(
    testScope(null, { actorEmail: OWNER }),
    pres.id,
    {
      i18n: {
        dominant: 'nl',
        versions: {
          nl: { title: 'Live deck', slides: pres.slides },
          'en-GB': { title: 'Live deck', slides: translated },
        },
      },
    },
    { actorEmail: OWNER, user: { email: OWNER } },
  );

  const english = await callFollowPresentation(pres.id, { lang: 'en-GB' });
  assert.equal(english.body.status, 'live');
  assert.deepEqual(
    english.body.presentation.slides.map((slide) => slide.id),
    [slideIds[2], slideIds[0]],
  );
  assert.equal(english.body.slideId, slideIds[2]);
  assert.equal(english.body.slideIndex, 0);
  assert.equal(JSON.stringify(english.body).includes('EN-HIDDEN'), false);

  const state = await callPublic(handleFollowPublic, {
    path: `/api/follow/${pres.id}/state?lang=en-GB`,
    method: 'GET',
  });
  assert.equal(state.body.slideId, slideIds[2]);
  assert.equal(state.body.slideIndex, 0);
});

test('follow counts only missing text in the organization’s published type', async () => {
  const { pres } = await seedLiveDeck({
    slides: [
      {
        type: HOME_TYPE,
        content: { title: 'Bron', picture: '/uploads/source.jpg' },
      },
    ],
  });
  const row = fakeDb.__tables.presentations.find((item) => item.id === pres.id);
  const target = {
    ...pres.slides[0],
    content: { title: 'Titel', picture: '' },
  };
  row.i18n = {
    dominant: 'nl',
    versions: {
      nl: { title: pres.title, slides: pres.slides },
      de: { title: pres.title, slides: [target] },
    },
  };
  const complete = await callFollowPresentation(pres.id, { lang: 'de' });
  assert.equal(complete.body.meta.translationStatus.de.missing, 0);
  assert.equal(complete.body.status, 'live');
  assert.equal(complete.body.presentation.slides[0].content.title, 'Titel');

  target.content.title = '';
  const incomplete = await callFollowPresentation(pres.id, { lang: 'de' });
  assert.equal(incomplete.body.meta.translationStatus.de.missing, 1);
  assert.equal(incomplete.body.missing, 1);
  assert.equal(incomplete.body.status, 'translating');
  assert.equal(incomplete.body.presentation, null);
});

test('missing and incomplete follow translations return no audience deck or current slide', async () => {
  const { pres } = await seedLiveDeck({
    slides: [{ type: 'content-slide', content: { title: 'SOURCE' } }],
  });
  const missing = await callFollowPresentation(pres.id, { lang: 'de' });
  assert.equal(missing.body.status, 'translating');
  assert.equal(missing.body.presentation, null);
  assert.equal(missing.body.slideId, '');

  const row = fakeDb.__tables.presentations.find((item) => item.id === pres.id);
  row.i18n = {
    dominant: 'nl',
    versions: {
      nl: { title: 'Live deck', slides: structuredClone(pres.slides) },
      de: { title: '', slides: [] },
    },
  };
  const stored = await getPresentation(testScope(), pres.id);
  assert.equal(stored.i18n.versions.de.slides.length, 0);
  assert.ok(stored.i18n.versions.nl.slides.length > 0);
  const incomplete = await callFollowPresentation(pres.id, { lang: 'de' });
  assert.equal(incomplete.body.status, 'translating');
  assert.equal(incomplete.body.presentation, null);
  assert.equal(incomplete.body.slideId, '');
});

test('follow SSE status and state suppress a private current slide', async () => {
  const { pres, sessionId, slideIds } = await seedLiveDeck({
    slides: [
      { type: 'content-slide', content: { title: 'PUBLIC' } },
      {
        type: 'poll-slide',
        content: { question: 'SECRET-POLL' },
        visibility: { hideFromViewers: true },
      },
    ],
  });
  const res = Object.assign(new EventEmitter(), createMockSseRes(), {
    writeHead() {
      return this;
    },
    flushHeaders() {},
    end() {
      this.writableEnded = true;
    },
  });
  await handleFollowEvents(
    {
      repoRoot: REPO_ROOT,
      req: createMockReq({ method: 'GET' }),
      res,
      url: new URL(`/api/follow/${pres.id}/events`, 'http://example.com'),
    },
    pres.id,
  );
  try {
    await new Promise((resolve) => setTimeout(resolve, 25));
    await updateLiveSessionState(presenterScope, sessionId, {
      slideId: slideIds[1],
      slideIndex: 1,
      slideType: 'poll-slide',
      updatedAt: Date.now(),
    });
    await new Promise((resolve) => setTimeout(resolve, 25));
    const stateFrames = res.frames.filter((frame) => frame.event === 'state');
    assert.ok(stateFrames.length >= 2);
    assert.equal(stateFrames.at(-1).data.slideId, '');
    assert.equal(stateFrames.at(-1).data.slideType, '');
    assert.equal(JSON.stringify(res.frames).includes(sessionId), false);
    assert.equal(JSON.stringify(res.frames).includes('sessionId'), false);
    assert.equal(JSON.stringify(res.frames).includes('SECRET-POLL'), false);
    assert.equal(JSON.stringify(res.frames).includes(slideIds[1]), false);
  } finally {
    res.emit('close');
  }
});

test('follow Q&A SSE status keeps hidden state and presenter capability server-side', async () => {
  const { pres, sessionId, slideId } = await seedLiveDeck({
    slides: [
      {
        type: 'poll-slide',
        content: { question: 'PRIVATE-QUESTION-POLL' },
        visibility: { hideFromViewers: true },
      },
    ],
  });
  const res = Object.assign(new EventEmitter(), createMockSseRes(), {
    writeHead() {
      return this;
    },
    flushHeaders() {},
  });
  await handleFollowQuestionsEvents(
    {
      repoRoot: REPO_ROOT,
      req: createMockReq({ method: 'GET' }),
      res,
      url: new URL('http://example.com/'),
    },
    pres.id,
  );
  try {
    await new Promise((resolve) => setTimeout(resolve, 25));
    assert.ok(res.frames.some((frame) => frame.event === 'status'));
    assert.ok(
      res.frames.some((frame) => frame.event === 'questions'),
      'raw capability still attaches Q&A internally',
    );
    const wire = JSON.stringify(res.frames);
    for (const marker of [
      sessionId,
      'sessionId',
      slideId,
      'poll-slide',
      'PRIVATE-QUESTION-POLL',
    ])
      assert.equal(wire.includes(marker), false, marker);
  } finally {
    res.emit('close');
  }
});

test('follow wire contract omits capabilities even for ended and idle internal states', () => {
  for (const status of ['live', 'ended', 'not_started', 'translating']) {
    const raw = {
      status,
      sessionId: 'PRESENTER-BEARER',
      slideId: 'slide',
      slideType: 'poll-slide',
      internalFutureField: 'PRIVATE',
    };
    const selected = followAudienceState(
      raw,
      { slides: [{ id: 'slide', type: 'poll-slide' }] },
      { slides: [{ id: 'slide', type: 'poll-slide' }] },
    );
    const wire = JSON.stringify({
      ...followWireState(selected),
      capabilities: computeAudienceCapabilitiesFromState(selected, {}),
    });
    assert.equal(wire.includes('PRESENTER-BEARER'), false);
    assert.equal(wire.includes('sessionId'), false);
    assert.equal(wire.includes('PRIVATE'), false);
    assert.equal(
      selected.sessionId,
      raw.sessionId,
      'server keeps storage capability',
    );
  }
});

test('follow projection keeps channel flags distinct and resolves legacy indices before filtering', () => {
  const slides = [
    {
      id: 'reader-hidden',
      type: 'content-slide',
      visibility: { hideFromViewers: true },
    },
    {
      id: 'present-hidden',
      type: 'content-slide',
      visibility: { hideInPresentation: true },
    },
    {
      id: 'draft',
      type: 'content-slide',
      visibility: {
        hideInPresentation: true,
        hideInExport: true,
        hideInPublished: true,
      },
    },
    {
      id: 'visible',
      type: 'content-slide',
      visibility: { hideInPublished: true },
      notes: 'AUTHOR-NOTE',
    },
  ];
  const source = { slides };
  const projected = followAudiencePresentation(source, null);
  assert.deepEqual(
    projected.slides.map((slide) => slide.id),
    ['visible'],
  );
  assert.equal('notes' in projected.slides[0], false);
  assert.equal('notes' in source.slides[3], true, 'author deck is untouched');

  const legacy = followAudienceState(
    { status: 'live', slideIndex: 3, slideId: '', slideType: 'content-slide' },
    source,
    projected,
  );
  assert.equal(legacy.slideId, 'visible');
  assert.equal(legacy.slideIndex, 0);
  const hidden = followAudienceState(
    { status: 'live', slideIndex: 0, slideId: '', slideType: 'content-slide' },
    source,
    projected,
  );
  assert.equal(hidden.slideId, '');
  assert.equal(hidden.slideIndex, -1);

  const nothing = followAudiencePresentation(
    { slides: slides.slice(0, 3) },
    null,
  );
  assert.deepEqual(nothing.slides, []);
  assert.equal(
    followAudienceState(
      { status: 'live', slideId: 'reader-hidden', slideIndex: 0 },
      source,
      nothing,
    ).slideId,
    '',
  );
});

// ---------------------------------------------------------------------------
// Server-rendered slides on the anonymous surfaces (B287, D114)
// ---------------------------------------------------------------------------

/**
 * A fork type, a fork override of a core name and a published database type are
 * drawn by the server only. The deck routes that draw them sit behind the login
 * gate, so a share-link viewer, the follow audience and the notes companion got
 * a 401 and kept the `slide-loading` placeholder. Each now renders through the
 * capability that already hands it the deck. A published database type stands
 * in for the fork type here: it is the one the in-memory registry can hold per
 * organization, which is what the cross-organization rows need.
 */

const HOME_TYPE = 'custom-home-wall';
const AWAY_TYPE = 'custom-away-wall';

/**
 * Rewrite a stored deck's slides behind the storage layer's back. The write
 * paths strip `visibility` on create and refuse a type outside the deck's
 * organization, which is right for them; the render route must still hold
 * when such a row exists (an older deck, an import).
 */
function storeSlides(presId, rewrite) {
  const row = fakeDb.__tables.presentations.find((r) => r.id === presId);
  row.slides = rewrite(row.slides);
}

/** Drive a public dispatcher at `path`; resolve status and JSON body. */
async function callPublic(handler, { path, method = 'POST', body }) {
  const res = createMockRes();
  const handled = await handler({
    repoRoot: process.cwd(),
    req: createMockReq({
      method,
      body,
      headers: { 'content-type': 'application/json' },
    }),
    res,
    url: new URL(path, 'http://example.com'),
  });
  return { handled, status: res.statusCode, body: jsonBody(res) };
}

async function seedRenderDeck({
  organizationId = ORG,
  slides = [{ type: HOME_TYPE, content: { title: 'Home wall' } }],
  password,
} = {}) {
  const scope = { repoRoot: REPO_ROOT, organizationId };
  const pres = await createPresentation(scope, {
    title: 'Render deck',
    ownerEmail: OWNER,
    slides,
  });
  const created = await createShareLink(scope, pres.id, {
    permission: 'view',
    ...(password ? { password } : {}),
  });
  return { pres, scope, link: created.shareLink };
}

const verifyShare = (token, body = {}) =>
  callPublic(handleSharePublic, {
    path: `/api/share/${token}/verify`,
    body,
  });

const renderShare = (token, body) =>
  callPublic(handleSharePublic, {
    path: `/api/share/${token}/render-slide`,
    body,
  });

test('share render: a verified link draws a server-only type to real markup', async () => {
  const { pres, link } = await seedRenderDeck();
  const verified = await verifyShare(link.token);
  assert.equal(verified.status, 200);
  assert.equal(typeof verified.body.grant, 'string');

  const out = await renderShare(link.token, {
    slideId: pres.slides[0].id,
    mode: 'thumb',
    grant: verified.body.grant,
  });
  assert.equal(out.status, 200);
  assert.match(out.body.html, /home-wall-marker/);
  assert.match(out.body.html, /Home wall/);
  assert.doesNotMatch(out.body.html, /slide-loading/);
});

test('share render: without the grant from verify, or with another link’s, it refuses', async () => {
  const { pres, link } = await seedRenderDeck();
  const other = await seedRenderDeck();
  const otherGrant = (await verifyShare(other.link.token)).body.grant;
  const ownGrant = (await verifyShare(link.token)).body.grant;
  const slideId = pres.slides[0].id;

  for (const grant of [
    undefined,
    '',
    'not-a-grant',
    otherGrant,
    // A grant whose payload was edited no longer matches its signature.
    `${Buffer.from(JSON.stringify({ purpose: 'share-access', link: link.id, exp: Date.now() + 1e9 })).toString('base64url')}.${ownGrant.split('.')[1]}`,
  ]) {
    const out = await renderShare(link.token, { slideId, grant });
    assert.equal(out.status, 403, `grant ${String(grant).slice(0, 24)}`);
    assert.equal(out.body.html, undefined);
  }
});

test('share render: a password link renders only after the password was proven', async () => {
  const { pres, link } = await seedRenderDeck({ password: 'open sesame' });
  const slideId = pres.slides[0].id;

  const refused = await verifyShare(link.token);
  assert.notEqual(refused.status, 200, 'verify without the password refuses');
  assert.equal(refused.body.grant, undefined, 'and mints no grant');
  assert.equal((await renderShare(link.token, { slideId })).status, 403);

  const verified = await verifyShare(link.token, { password: 'open sesame' });
  assert.equal(verified.status, 200);
  const out = await renderShare(link.token, {
    slideId,
    grant: verified.body.grant,
  });
  assert.equal(out.status, 200);
  assert.match(out.body.html, /home-wall-marker/);
});

test('share render: a revoked link refuses, even with a grant minted before', async () => {
  const { pres, scope, link } = await seedRenderDeck();
  const grant = (await verifyShare(link.token)).body.grant;
  await revokeShareLink(scope, link.id, OWNER);

  const out = await renderShare(link.token, {
    slideId: pres.slides[0].id,
    grant,
  });
  assert.equal(out.status, 410);
  assert.equal(out.body.html, undefined);
});

test('share render: only the slides verify hands the viewer, of this deck', async () => {
  const { pres, link } = await seedRenderDeck({
    slides: [
      { type: HOME_TYPE, content: { title: 'Shown' } },
      { type: HOME_TYPE, content: { title: 'Hidden from viewers' } },
    ],
  });
  storeSlides(pres.id, ([shown, hidden]) => [
    shown,
    { ...hidden, visibility: { hideFromViewers: true } },
  ]);
  const deckB = await seedRenderDeck();
  const grant = (await verifyShare(link.token)).body.grant;

  const hidden = await renderShare(link.token, {
    slideId: pres.slides[1].id,
    grant,
  });
  assert.equal(hidden.status, 404, 'a slide hidden from viewers');

  const foreign = await renderShare(link.token, {
    slideId: deckB.pres.slides[0].id,
    grant,
  });
  assert.equal(foreign.status, 404, 'a slide of another deck');

  const missing = await renderShare(link.token, { grant });
  assert.equal(missing.status, 400, 'no slideId');
});

test('share render: the registry is the deck’s organization’s, not another’s', async () => {
  // A deck in the other organization, holding a slide of this organization's
  // type beside one of its own.
  const { pres, link } = await seedRenderDeck({
    organizationId: OTHER_ORG,
    slides: [
      { type: AWAY_TYPE, content: { title: 'Not ours' } },
      { type: AWAY_TYPE, content: { title: 'Ours' } },
    ],
  });
  storeSlides(pres.id, ([first, second]) => [
    { ...first, type: HOME_TYPE },
    second,
  ]);
  const grant = (await verifyShare(link.token)).body.grant;

  const foreignType = await renderShare(link.token, {
    slideId: pres.slides[0].id,
    grant,
  });
  assert.equal(foreignType.status, 200);
  assert.doesNotMatch(
    foreignType.body.html,
    /home-wall-marker/,
    "a token for this deck draws nothing from another organization's registry",
  );

  const ownType = await renderShare(link.token, {
    slideId: pres.slides[1].id,
    grant,
  });
  assert.match(ownType.body.html, /away-wall-marker/);
});

test('follow render: a live deck draws a server-only type; a not-live one refuses', async () => {
  const { pres, slideId } = await seedLiveDeck({
    slides: [{ type: HOME_TYPE, content: { title: 'On stage' } }],
  });
  const path = `/api/follow/${pres.id}/render-slide`;

  const out = await callPublic(handleFollowPublic, {
    path,
    body: { slideId, mode: 'follow', lang: null },
  });
  assert.equal(out.status, 200);
  assert.match(out.body.html, /home-wall-marker/);

  const version = await callPublic(handleFollowPublic, {
    path,
    body: { slideId, lang: 'de' },
  });
  assert.equal(version.status, 404, 'a version the deck does not carry');

  const idle = await createPresentation(testScope(), {
    title: 'Idle',
    ownerEmail: OWNER,
    slides: [{ type: HOME_TYPE, content: { title: 'Off stage' } }],
  });
  const notLive = await callPublic(handleFollowPublic, {
    path: `/api/follow/${idle.id}/render-slide`,
    body: { slideId: idle.slides[0].id, lang: null },
  });
  assert.equal(notLive.status, 404);
});

test('session render: the companion’s join link draws a server-only type', async () => {
  const { sessionId, slideId } = await seedLiveDeck({
    slides: [{ type: HOME_TYPE, content: { title: 'Speaker view' } }],
  });
  const out = await callPublic(handleLiveSessionsPublic, {
    path: `/api/live-sessions/${sessionId}/render-slide`,
    body: { slideId, mode: 'thumb' },
  });
  assert.equal(out.status, 200);
  assert.match(out.body.html, /home-wall-marker/);

  const unknown = await callPublic(handleLiveSessionsPublic, {
    path: '/api/live-sessions/00000000-0000-4000-8000-000000000000/render-slide',
    body: { slideId },
  });
  assert.equal(unknown.status, 404);
});
