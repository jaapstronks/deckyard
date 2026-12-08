/**
 * The Chrome profile a capture browser starts with (DY-878).
 *
 * Without a profile of its own, puppeteer starts Chrome in a fresh temporary
 * one, and Chrome then downloads its en-US spellcheck dictionary in the
 * background. Whether that download lands before a recipe types decides
 * whether every non-English word in the take gets a red squiggle: a race, so a
 * Dutch recording could come out clean one week and underlined the next.
 * `--disable-spell-checking` and `--disable-features=SpellCheck` do not stop
 * it (measured on dev-server-1, Chrome 152); the profile preference does.
 *
 * So the capture browser gets a temporary profile whose `Default/Preferences`
 * already has spellcheck off before Chrome starts. The app itself is not
 * touched: a `spellcheck="false"` on fields would change it for every user.
 */

import { rmSync } from 'node:fs';
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

/**
 * The preferences written into the capture profile: spellcheck off, no
 * dictionaries, no spelling service.
 */
export const CAPTURE_PROFILE_PREFERENCES = Object.freeze({
  browser: Object.freeze({ enable_spellchecking: false }),
  spellcheck: Object.freeze({
    dictionaries: Object.freeze([]),
    use_spelling_service: false,
  }),
});

/**
 * Create a temporary Chrome profile with {@link CAPTURE_PROFILE_PREFERENCES}.
 *
 * Puppeteer only removes a profile it created itself, so the caller removes
 * this one: `remove()` once the browser process has exited.
 *
 * @returns {Promise<{ dir: string, remove: () => void }>}
 */
export async function createCaptureProfile() {
  const dir = await mkdtemp(path.join(tmpdir(), 'deckyard-capture-profile-'));
  // Runs in a process `exit` listener, so it never throws: a leftover temp
  // directory is litter, not a failed capture (puppeteer swallows its own too).
  const remove = () => {
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  };
  try {
    await mkdir(path.join(dir, 'Default'));
    await writeFile(
      path.join(dir, 'Default', 'Preferences'),
      JSON.stringify(CAPTURE_PROFILE_PREFERENCES),
    );
  } catch (err) {
    remove();
    throw err;
  }
  return { dir, remove };
}
