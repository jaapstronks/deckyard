/**
 * The capture browsers start with spellcheck off (DY-878).
 *
 * A fresh Chrome profile downloads the en-US dictionary in the background;
 * when it lands before a recipe types, every Dutch word in the take gets a red
 * squiggle (deckyard-website#208). `capture/lib/profile.js` writes the profile
 * preference that turns spellcheck off before Chrome starts, and
 * `launchCaptureBrowser()` uses that profile for both the screenshot and the
 * recording browser and removes it once Chrome has exited.
 *
 * The second test requires a Chrome/Chromium binary: skips locally without
 * one, fails in CI (same rule as tests/export-chrome-smoke.test.js).
 */

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { resolveChromeExecutablePath } from '../server/utils/puppeteer-browser.js';
import { openPage, closeBrowser } from '../capture/lib/browser.js';
import {
  CAPTURE_PROFILE_PREFERENCES,
  createCaptureProfile,
} from '../capture/lib/profile.js';

const chromePath = await resolveChromeExecutablePath();
const isCi = /^(1|true|yes)$/i.test(String(process.env.CI || '').trim());
const skip =
  chromePath || isCi
    ? false
    : 'no Chrome/Chromium found — install Chrome or set PUPPETEER_EXECUTABLE_PATH';

after(() => closeBrowser());

const readPreferences = (dir) =>
  JSON.parse(readFileSync(path.join(dir, 'Default', 'Preferences'), 'utf8'));

function assertSpellcheckOff(prefs, label) {
  assert.equal(prefs.browser?.enable_spellchecking, false, label);
  assert.deepEqual(prefs.spellcheck?.dictionaries, [], label);
  assert.equal(prefs.spellcheck?.use_spelling_service, false, label);
}

test('the capture profile is written with spellcheck off, and removed', async () => {
  assertSpellcheckOff(CAPTURE_PROFILE_PREFERENCES, 'the constant');
  const profile = await createCaptureProfile();
  try {
    assertSpellcheckOff(readPreferences(profile.dir), 'the written file');
  } finally {
    profile.remove();
  }
  assert.equal(existsSync(profile.dir), false, 'remove() deletes the profile');
  profile.remove(); // a second remove is harmless
});

test(
  'screenshot and recording browser run on that profile and leave nothing behind',
  { skip },
  async () => {
    const viewport = { width: 800, height: 600, deviceScaleFactor: 1 };
    const pages = [
      await openPage(viewport),
      await openPage(viewport, { forRecording: true }),
    ];
    const dirs = pages.map((page) => {
      const arg = page
        .browser()
        .process()
        .spawnargs.find((a) => a.startsWith('--user-data-dir='));
      assert.ok(arg, 'Chrome was given a profile of ours');
      return arg.slice('--user-data-dir='.length);
    });
    assert.notEqual(dirs[0], dirs[1], 'each browser has its own profile');
    for (const dir of dirs) {
      assert.match(path.basename(dir), /^deckyard-capture-profile-/);
      // Read while Chrome runs: it has loaded the file and kept the setting.
      assertSpellcheckOff(readPreferences(dir), dir);
    }

    await closeBrowser();
    for (const dir of dirs) {
      assert.equal(existsSync(dir), false, `${dir} removed after close`);
    }
  },
);
