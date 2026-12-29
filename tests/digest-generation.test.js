/**
 * Behaviour coverage for server/services/digest-generation.js (B78).
 *
 * The module has two exported entry points — `generateDigestWithAI` (solo
 * author) and `generateTeamDigestWithAI` (organization admin) — and three
 * shapes each can take:
 *
 *   - no activity     → a static "quiet week" digest, no AI call at all;
 *   - AI success      → the model's prose merged with server-owned metrics;
 *   - AI failure/junk → a deterministic template fallback.
 *
 * The AI seam is mocked at its outermost edge — `globalThis.fetch` — so every
 * path is deterministic with no network and no API key. This needs no
 * experimental flags (unlike `mock.module`) and still exercises the real
 * `getLlmConfig` → provider → response-parse chain. The vendor is pinned to
 * OpenAI via env, and the fake returns a minimal chat-completions body. The
 * real `formatDuration` is left in place — it is a pure formatter.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

// Pin the LLM vendor so getLlmConfig resolves without a real key or network.
process.env.LLM_VENDOR = 'openai';
process.env.OPENAI_API = 'test-key';
process.env.OPENAI_MODEL = 'test-model';

// Control the faked AI response from each test. `aiResponse` is the string the
// model "returns"; `aiThrows` makes the provider call fail (HTTP 500).
let aiResponse = '';
let aiThrows = false;
let lastFetch = null;

const realFetch = globalThis.fetch;
globalThis.fetch = async (endpoint, opts) => {
  lastFetch = { endpoint, body: opts?.body ? JSON.parse(opts.body) : null };
  if (aiThrows) {
    return { ok: false, status: 500, text: async () => 'provider exploded' };
  }
  return {
    ok: true,
    status: 200,
    text: async () =>
      JSON.stringify({ choices: [{ message: { content: aiResponse } }] }),
  };
};
process.on('exit', () => {
  globalThis.fetch = realFetch;
});

const { generateDigestWithAI, generateTeamDigestWithAI } =
  await import('../server/services/digest-generation.js');

function resetSeam() {
  aiResponse = '';
  aiThrows = false;
  lastFetch = null;
}

/** A solo analytics payload with real activity. */
function soloAnalytics(overrides = {}) {
  return {
    hasActivity: true,
    weekStart: '2026-08-04',
    weekEnd: '2026-08-10',
    totalViews: 120,
    uniqueViewers: 45,
    avgDurationSeconds: 95,
    presentationCount: 3,
    weekOverWeek: {
      views: {
        current: 120,
        previous: 100,
        percentChange: 20,
        direction: 'up',
      },
      uniqueViewers: {
        current: 45,
        previous: 50,
        percentChange: 10,
        direction: 'down',
      },
      avgDuration: {
        current: 95,
        previous: 95,
        percentChange: 0,
        direction: 'flat',
      },
    },
    topPresentations: [
      { title: 'Deck A', views: 80, avgDurationSeconds: 110 },
      { title: 'Deck B', views: 30, avgDurationSeconds: 60 },
      { title: 'Deck C', views: 10, avgDurationSeconds: 40 },
      { title: 'Deck D', views: 5, avgDurationSeconds: 20 },
    ],
    // The shape getWeeklyAnalyticsForUser returns; `text` is English and
    // never reaches a reader, the digest renders from `type` and `data`.
    insights: [
      {
        type: 'peak_days',
        text: 'Monday and Tuesday saw peak engagement - ...',
        data: {
          days: [
            { name: 'Monday', dayOfWeek: 1, views: 50 },
            { name: 'Tuesday', dayOfWeek: 2, views: 40 },
          ],
        },
      },
      {
        type: 'returning_viewers',
        text: 'Viewers returned multiple times to "Deck A"',
        data: { title: 'Deck A', visits: 4 },
      },
    ],
    ...overrides,
  };
}

/** A team analytics payload with real activity. */
function teamAnalytics(overrides = {}) {
  return {
    hasActivity: true,
    weekStart: '2026-08-04',
    weekEnd: '2026-08-10',
    totalViews: 500,
    uniqueViewers: 200,
    activePresenters: 4,
    presentationCount: 12,
    weekOverWeek: {
      views: {
        current: 500,
        previous: 400,
        percentChange: 25,
        direction: 'up',
      },
    },
    topPresentations: [
      { title: 'Team Deck 1', views: 200, ownerEmail: 'a@example.com' },
      { title: 'Team Deck 2', views: 150, ownerEmail: 'b@example.com' },
      { title: 'Team Deck 3', views: 90, ownerEmail: 'c@example.com' },
      { title: 'Team Deck 4', views: 40, ownerEmail: 'd@example.com' },
      { title: 'Team Deck 5', views: 15, ownerEmail: 'e@example.com' },
      { title: 'Team Deck 6', views: 5, ownerEmail: 'f@example.com' },
    ],
    topPresenters: [
      { name: 'Alice', totalViews: 200, presentationCount: 3 },
      { name: 'Bob', totalViews: 150, presentationCount: 2 },
      { name: 'Cara', totalViews: 90, presentationCount: 4 },
      { name: 'Dan', totalViews: 40, presentationCount: 1 },
      { name: 'Eve', totalViews: 15, presentationCount: 1 },
      { name: 'Finn', totalViews: 5, presentationCount: 1 },
    ],
    ...overrides,
  };
}

const user = { email: 'author@example.com', name: 'Author' };
const admin = { email: 'boss@example.com', name: 'Boss' };

// ---------------------------------------------------------------------------
// No-activity path — no AI call, static digest.
// ---------------------------------------------------------------------------

test('solo: no activity returns the quiet-week digest without calling AI', async () => {
  resetSeam();
  const digest = await generateDigestWithAI(
    user,
    { hasActivity: false, weekStart: '2026-08-04', weekEnd: '2026-08-10' },
    'en',
  );

  assert.equal(
    lastFetch,
    null,
    'AI must not be called when there is no activity',
  );
  assert.equal(digest.greeting, 'Hi Author,');
  assert.deepEqual(digest.topPresentations, []);
  assert.equal(digest.insights.length, 2);
  assert.equal(digest.weekOverWeek.views, '0 (—)');
  assert.match(digest.highlights, /4 Aug to 10 Aug/);
});

test('team: no activity returns the quiet-week team digest without calling AI', async () => {
  resetSeam();
  const digest = await generateTeamDigestWithAI(
    admin,
    {
      hasActivity: false,
      weekStart: '2026-08-04',
      weekEnd: '2026-08-10',
      presentationCount: 7,
    },
    'en',
  );

  assert.equal(lastFetch, null);
  assert.equal(digest.greeting, 'Hi Boss,');
  assert.deepEqual(digest.topPresenters, []);
  assert.equal(digest.activePresenters, 0);
  assert.equal(digest.presentationCount, 7);
  assert.equal(digest.weekOverWeek.views, '0 (—)');
});

// ---------------------------------------------------------------------------
// AI-success path — model prose + server-owned metrics.
// ---------------------------------------------------------------------------

test('solo: AI success merges model prose with server-owned metrics', async () => {
  resetSeam();
  aiResponse = JSON.stringify({
    subject: 'Great week',
    greeting: 'Hi {name},',
    highlights: 'Model highlight paragraph.',
    topPresentationsIntro: 'Your best decks:',
    insights: ['A', 'B', 'C', 'D'], // 4 → capped to 3
    closing: 'Model closing.',
  });

  const digest = await generateDigestWithAI(user, soloAnalytics(), 'en');

  // Model-authored prose is kept.
  assert.equal(digest.subject, 'Great week');
  assert.equal(digest.highlights, 'Model highlight paragraph.');
  assert.equal(digest.closing, 'Model closing.');
  // Insights capped at 3.
  assert.deepEqual(digest.insights, ['A', 'B', 'C']);
  // topPresentations come from analytics (capped at 3), never the model.
  assert.equal(digest.topPresentations.length, 3);
  assert.equal(digest.topPresentations[0].title, 'Deck A');
  // weekOverWeek is server-formatted from analytics, with direction signs.
  assert.match(digest.weekOverWeek.views, /^120 \(\+20%\)$/);
  assert.match(digest.weekOverWeek.uniqueViewers, /^45 \(-10%\)$/);

  // The AI request asked for JSON output, with a system + user message.
  assert.equal(
    lastFetch.endpoint,
    'https://api.openai.com/v1/chat/completions',
  );
  assert.equal(lastFetch.body.response_format.type, 'json_object');
  assert.equal(lastFetch.body.messages[0].role, 'system');
  assert.equal(lastFetch.body.messages[1].role, 'user');
});

test('team: AI success caps presenters and presentations from analytics', async () => {
  resetSeam();
  aiResponse = JSON.stringify({
    subject: 'Team week',
    greeting: 'Hi {name},',
    highlights: 'Team highlight.',
    topPresentationsIntro: 'Top decks:',
    topPresentersIntro: 'Top folks:',
    insights: ['x', 'y'],
    closing: 'Onward.',
  });

  const digest = await generateTeamDigestWithAI(admin, teamAnalytics(), 'en');

  assert.equal(digest.subject, 'Team week');
  assert.equal(digest.greeting, 'Hi Boss,');
  // Both server-owned lists are capped at 5.
  assert.equal(digest.topPresentations.length, 5);
  assert.equal(digest.topPresenters.length, 5);
  assert.equal(digest.topPresenters[0].name, 'Alice');
  assert.equal(digest.activePresenters, 4);
  assert.equal(digest.presentationCount, 12);
  assert.deepEqual(digest.insights, ['x', 'y']);
});

test('solo: AI JSON wrapped in a markdown code fence is still parsed', async () => {
  resetSeam();
  aiResponse =
    '```json\n' + JSON.stringify({ subject: 'Fenced subject' }) + '\n```';

  const digest = await generateDigestWithAI(user, soloAnalytics(), 'en');
  assert.equal(digest.subject, 'Fenced subject');
  // Missing fields fall back to server defaults, not undefined.
  assert.equal(digest.closing, 'Keep creating great presentations!');
});

// ---------------------------------------------------------------------------
// AI-failure path — deterministic template fallback.
// ---------------------------------------------------------------------------

test('solo: AI throwing falls back to the template digest', async () => {
  resetSeam();
  aiThrows = true;

  const digest = await generateDigestWithAI(user, soloAnalytics(), 'en');

  // Fallback highlight names the top deck and describes the trend.
  assert.match(digest.highlights, /Deck A/);
  assert.match(digest.highlights, /up 20% from last week/);
  assert.equal(digest.topPresentations.length, 3);
  assert.deepEqual(digest.insights, [
    'Monday and Tuesday saw peak engagement - consider sharing new content early in the week',
    'Viewers returned multiple times to "Deck A"',
  ]);
});

test('solo: unparseable AI output falls back to the template digest', async () => {
  resetSeam();
  aiResponse = 'this is not json at all';

  const digest = await generateDigestWithAI(user, soloAnalytics(), 'en');
  assert.match(digest.highlights, /120 views from 45 unique viewers/);
  assert.equal(digest.subject, 'Your weekly engagement insights - 120 views');
});

test('team: AI throwing falls back to the template team digest', async () => {
  resetSeam();
  aiThrows = true;

  const digest = await generateTeamDigestWithAI(admin, teamAnalytics(), 'en');
  assert.match(digest.highlights, /500 views from 200 unique viewers/);
  assert.match(digest.highlights, /4 team members/);
  assert.equal(digest.topPresenters.length, 5);
});

// ---------------------------------------------------------------------------
// AI switched off on the instance (B337) — the template, never a vendor call.
// ---------------------------------------------------------------------------

test('solo: AI_ENABLED=false gives the template digest without calling AI', async () => {
  resetSeam();
  aiResponse = JSON.stringify({ highlights: 'model prose' });
  process.env.AI_ENABLED = 'false';
  try {
    const digest = await generateDigestWithAI(user, soloAnalytics(), 'en');
    assert.equal(lastFetch, null, 'the kill switch keeps the vendor uncalled');
    assert.match(digest.highlights, /120 views from 45 unique viewers/);
  } finally {
    delete process.env.AI_ENABLED;
  }
});

test('team: AI_ENABLED=false gives the template team digest without calling AI', async () => {
  resetSeam();
  aiResponse = JSON.stringify({ highlights: 'model prose' });
  process.env.AI_ENABLED = 'false';
  try {
    const digest = await generateTeamDigestWithAI(admin, teamAnalytics(), 'en');
    assert.equal(lastFetch, null, 'the kill switch keeps the vendor uncalled');
    assert.match(digest.highlights, /500 views from 200 unique viewers/);
  } finally {
    delete process.env.AI_ENABLED;
  }
});

// ---------------------------------------------------------------------------
// Name handling — email prefix when no display name is set.
// ---------------------------------------------------------------------------

test('a user without a name is greeted by their email prefix', async () => {
  resetSeam();
  const digest = await generateDigestWithAI(
    { email: 'jane.doe@example.com' },
    { hasActivity: false, weekStart: '2026-08-04', weekEnd: '2026-08-10' },
    'en',
  );
  assert.equal(digest.greeting, 'Hi jane.doe,');
});

// ---------------------------------------------------------------------------
// The recipient's language (B390): one language from prose to chrome.
// ---------------------------------------------------------------------------

test('the digest names the language it is written in', async () => {
  resetSeam();
  aiThrows = true;
  const digest = await generateDigestWithAI(user, soloAnalytics(), 'nl');
  assert.equal(digest.locale, 'nl');
  const team = await generateTeamDigestWithAI(admin, teamAnalytics(), 'nl-NL');
  assert.equal(
    team.locale,
    'nl',
    'a regional tag narrows to the supported one',
  );
});

test('a digest without a locale is refused, not written in English', async () => {
  resetSeam();
  await assert.rejects(
    () => generateDigestWithAI(user, soloAnalytics()),
    /recipient's locale/,
  );
  await assert.rejects(
    () => generateTeamDigestWithAI(admin, teamAnalytics(), 'kl'),
    /recipient's locale/,
  );
});

test("the model is told to write in the recipient's language", async () => {
  resetSeam();
  aiResponse = JSON.stringify({ subject: 'Goede week' });
  await generateDigestWithAI(user, soloAnalytics(), 'nl');
  assert.match(lastFetch.body.messages[0].content, /in Dutch\./);

  resetSeam();
  aiResponse = JSON.stringify({ subject: 'Teamweek' });
  await generateTeamDigestWithAI(admin, teamAnalytics(), 'nl');
  assert.match(lastFetch.body.messages[0].content, /in Dutch\./);
});

test('the template fallback is Dutch for a Dutch reader, insights included', async () => {
  resetSeam();
  aiThrows = true;
  const digest = await generateDigestWithAI(user, soloAnalytics(), 'nl');

  assert.equal(digest.greeting, 'Hallo Author,');
  assert.equal(
    digest.subject,
    'Je wekelijkse betrokkenheidsinzichten - 120 weergaven',
  );
  assert.match(digest.highlights, /20% meer dan vorige week/);
  assert.match(digest.highlights, /"Deck A" presteerde het best/);
  assert.deepEqual(digest.insights, [
    'Op maandag en dinsdag was de betrokkenheid het grootst - deel nieuwe content bij voorkeur vroeg in de week',
    'Kijkers kwamen meerdere keren terug naar "Deck A"',
  ]);
  assert.equal(digest.closing, 'Blijf mooie presentaties maken!');
});

test('the peak days keep their weekday on a server west of Greenwich', async () => {
  resetSeam();
  aiThrows = true;
  const tz = process.env.TZ;
  process.env.TZ = 'America/New_York';
  try {
    const digest = await generateDigestWithAI(user, soloAnalytics(), 'nl');
    assert.match(digest.insights[0], /^Op maandag en dinsdag /);
  } finally {
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
  }
});

test('the quiet-week digests are Dutch for a Dutch reader', async () => {
  resetSeam();
  const quiet = {
    hasActivity: false,
    weekStart: '2026-08-04',
    weekEnd: '2026-08-10',
  };
  const solo = await generateDigestWithAI(user, quiet, 'nl');
  assert.equal(solo.subject, 'Je wekelijkse betrokkenheidsinzichten');
  assert.match(solo.highlights, /Van 4 aug tot 10 aug/);

  const team = await generateTeamDigestWithAI(
    admin,
    { ...quiet, presentationCount: 2 },
    'nl',
  );
  assert.equal(team.subject, 'De wekelijkse betrokkenheid van je team');
  assert.equal(team.closing, 'We zien je team graag verder groeien!');
});

test('fields the model leaves out are filled in the digest language', async () => {
  resetSeam();
  aiResponse = JSON.stringify({ subject: 'Goede week' });
  const digest = await generateDigestWithAI(user, soloAnalytics(), 'nl');
  assert.equal(digest.subject, 'Goede week');
  assert.equal(digest.closing, 'Blijf mooie presentaties maken!');
  assert.equal(digest.greeting, 'Hallo Author,');
});

// ---------------------------------------------------------------------------
// Model text is bounded, and the team prompt carries no identities (DY-818).
// ---------------------------------------------------------------------------
test('solo: a subject that is too long falls back to the template', async () => {
  resetSeam();
  aiResponse = JSON.stringify({
    subject: 'x'.repeat(151),
    highlights: 'Fine.',
  });

  const digest = await generateDigestWithAI(user, soloAnalytics(), 'en');

  assert.equal(digest.subject, 'Your weekly engagement insights - 120 views');
  assert.equal(digest.highlights, 'Fine.');
});

test('team: a subject that is too long falls back to the template', async () => {
  resetSeam();
  aiResponse = JSON.stringify({ subject: 'x'.repeat(151) });

  const digest = await generateTeamDigestWithAI(admin, teamAnalytics(), 'en');

  assert.equal(digest.subject, "Your team's weekly engagement - 500 views");
});

test('a subject with a line break falls back, so the mail is not refused', async () => {
  resetSeam();
  aiResponse = JSON.stringify({ subject: 'Week\nBcc: x@example.com' });

  const digest = await generateDigestWithAI(user, soloAnalytics(), 'en');

  assert.equal(digest.subject, 'Your weekly engagement insights - 120 views');
});

test('a field of the wrong type or length falls back per field', async () => {
  resetSeam();
  aiResponse = JSON.stringify({
    subject: 'Good subject',
    highlights: 'y'.repeat(1501),
    topPresentationsIntro: 42,
    closing: ['nope'],
  });

  const digest = await generateDigestWithAI(user, soloAnalytics(), 'en');

  assert.equal(digest.subject, 'Good subject');
  assert.match(digest.highlights, /^Your presentations received 120 views/);
  assert.equal(
    digest.topPresentationsIntro,
    'Here are your top performing presentations:',
  );
  assert.equal(digest.closing, 'Keep creating great presentations!');
});

test('an unusable insight is dropped and the others stay', async () => {
  resetSeam();
  aiResponse = JSON.stringify({
    insights: ['one', 7, 'z'.repeat(401), '  ', 'two', 'three', 'four'],
  });

  const digest = await generateTeamDigestWithAI(admin, teamAnalytics(), 'en');

  assert.deepEqual(digest.insights, ['one', 'two', 'three']);
});

test('the greeting is the template, whatever the model writes', async () => {
  for (const [generate, recipient, analytics, expected] of [
    [generateDigestWithAI, user, soloAnalytics, 'Hallo Author,'],
    [generateTeamDigestWithAI, admin, teamAnalytics, 'Hallo Boss,'],
  ]) {
    resetSeam();
    aiResponse = JSON.stringify({ greeting: 'Hoi {naam},' });

    const digest = await generate(recipient, analytics(), 'nl');

    assert.equal(digest.greeting, expected);
    const prompt = lastFetch.body.messages
      .map((message) => message.content)
      .join('\n');
    assert.ok(!prompt.includes(recipient.name), recipient.name);
    assert.ok(!prompt.includes('{name}'));
  }
});

test('team: the prompt has titles and counts, the mail still has the people', async () => {
  resetSeam();
  aiResponse = JSON.stringify({ subject: 'Team week' });

  const digest = await generateTeamDigestWithAI(admin, teamAnalytics(), 'en');

  const prompt = lastFetch.body.messages
    .map((message) => message.content)
    .join('\n');
  assert.doesNotMatch(prompt, /@example\.com/);
  for (const person of ['Alice', 'Finn', 'Boss', 'boss']) {
    assert.ok(!prompt.includes(person), person);
  }
  assert.match(prompt, /Team Deck 1/);
  assert.match(prompt, /"presentationCount": 3/);
  // The mail lists a deck by title and views; the owner's address is
  // analytics input only, never part of what the digest carries (DY-845).
  assert.deepEqual(digest.topPresentations[0], {
    title: 'Team Deck 1',
    views: 200,
  });
  assert.equal(digest.topPresenters[0].name, 'Alice');
});

// ---------------------------------------------------------------------------
// The week, in the recipient's language and in the app's short form.
// ---------------------------------------------------------------------------

/**
 * The week as storage hands it over: two moments. Ten in the morning UTC is the
 * same day from Honolulu to Auckland, so the suite's own zone does not matter.
 */
const WEEK = {
  weekStart: '2026-12-22T10:00:00.000Z',
  weekEnd: '2026-12-29T10:00:00.000Z',
};

const URLS = {
  dashboardUrl: 'https://d.test',
  preferencesUrl: 'https://d.test',
};

const { buildWeeklyDigestEmail, buildTeamDigestEmail } =
  await import('../server/integrations/email-templates/index.js');
const { createTranslator } = await import('../server/i18n/index.js');

for (const [locale, week, team, quiet] of [
  [
    'nl',
    '22 dec - 29 dec',
    'Teaminzichten: 22 dec - 29 dec',
    'Van 22 dec tot 29 dec',
  ],
  [
    'en',
    '22 Dec - 29 Dec',
    'Team insights: 22 Dec - 29 Dec',
    'from 22 Dec to 29 Dec',
  ],
]) {
  test(`the week line of both digests, in ${locale}`, async () => {
    resetSeam();
    const tr = createTranslator(locale);
    const solo = buildWeeklyDigestEmail({
      tr,
      digest: await generateDigestWithAI(
        user,
        { hasActivity: false, ...WEEK },
        locale,
      ),
      ...URLS,
    });
    const admins = buildTeamDigestEmail({
      tr,
      digest: await generateTeamDigestWithAI(
        admin,
        { hasActivity: false, presentationCount: 1, ...WEEK },
        locale,
      ),
      ...URLS,
    });
    for (const part of ['htmlContent', 'textContent']) {
      const lines = solo[part].split('\n').map((line) => line.trim());
      assert.ok(lines.includes(week), `${part} has the line "${week}"`);
      assert.ok(solo[part].includes(quiet), `${part} says "${quiet}"`);
      assert.ok(admins[part].includes(team), `${part} says "${team}"`);
      assert.ok(admins[part].includes(quiet), `team ${part} says "${quiet}"`);
    }
  });
}

test('a week across the turn of the year names the old year', async () => {
  resetSeam();
  const digest = await generateDigestWithAI(
    user,
    {
      hasActivity: false,
      weekStart: '2026-12-28T10:00:00.000Z',
      weekEnd: '2027-01-04T10:00:00.000Z',
    },
    'nl',
  );
  assert.equal(digest.weekStart, '28 dec 2026');
  assert.equal(digest.weekEnd, '4 jan');
});

test('the model gets the week as the recipient reads it', async () => {
  resetSeam();
  aiResponse = JSON.stringify({ subject: 'S', highlights: 'H' });
  const digest = await generateDigestWithAI(
    user,
    { ...soloAnalytics(), ...WEEK },
    'nl',
  );
  assert.match(JSON.stringify(lastFetch), /PERIOD: 22 dec to 29 dec/);
  assert.equal(digest.weekStart, '22 dec');
});
