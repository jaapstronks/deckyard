import {
  bgClassExtended,
  BACKGROUND_FIELD_EXTENDED,
  escapeHtml,
} from '../helpers.js';
import { getSlideCopy } from '../slide-copy.js';
import { durationSeconds } from '../duration.js';

/**
 * Countdown timer slide.
 *
 * Renders a large, presenter-controlled countdown timer. The markup is fully
 * static and server-safe (no inline JS); all behaviour lives in the client
 * runtime `client/lib/slide-runtime/countdown-runtime.js`, driven by the data
 * attributes emitted here.
 *
 * Modes (see client/lib/slide-runtime/slide-render.js):
 *  - present / follow: interactive — presenter starts/pauses/resets.
 *  - thumb: static — shows the configured start time, never runs.
 */

const DEFAULT_MINUTES = 5;

// The length is one declaration the canvas and the reader both read
// (shared/slide-types/duration.js): the minutes field names its seconds.
const MINUTES_FIELD = {
  key: 'durationMinutes',
  label: 'Minutes',
  type: 'number',
  required: false,
  min: 0,
  max: 60,
  step: 1,
  helpText: 'Countdown length in minutes (0–60). Default 5.',
  duration: { secondsKey: 'durationSeconds' },
};

const SECONDS_FIELD = {
  key: 'durationSeconds',
  label: 'Seconds',
  type: 'number',
  required: false,
  min: 0,
  max: 59,
  step: 1,
  helpText: 'Extra seconds on top of the minutes (0–59).',
};

const DURATION_DEFAULTS = {
  durationMinutes: DEFAULT_MINUTES,
  durationSeconds: 0,
};

function formatMmSs(total) {
  const t = Math.max(0, Math.floor(total));
  const m = Math.floor(t / 60);
  const s = t % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function isOn(v, fallback) {
  if (v == null || v === '') return fallback;
  return v === 'on' || v === true || v === '1' || v === 1;
}

export default {
  structure: 'singleton',
  fallback: 'content-slide',
  // `timed`, not `live`: a presenter-driven clock with no audience and no
  // session state. The timer runs entirely in the presenting window (see
  // client/lib/slide-runtime/countdown-runtime.js).
  runtime: 'timed',
  fidelity: { pptx: 'raster' },
  label: 'Countdown timer',
  fields: [
    {
      key: 'title',
      role: 'heading',
      label: 'Title',
      labelKey: 'editor.slideField.title.label',
      type: 'string',
      required: false,
      maxLength: 120,
    },
    MINUTES_FIELD,
    SECONDS_FIELD,
    {
      key: 'autoStart',
      label: 'Auto-start',
      type: 'enum',
      required: false,
      options: [
        {
          value: 'off',
          label: 'Off',
          title: 'The presenter starts the countdown',
        },
        {
          value: 'on',
          label: 'On',
          title: 'The countdown starts when the slide opens',
        },
      ],
    },
    {
      key: 'flashOnZero',
      label: 'Flash red at zero',
      type: 'enum',
      required: false,
      options: [
        { value: 'on', label: 'On' },
        { value: 'off', label: 'Off' },
      ],
    },
    {
      key: 'soundOnZero',
      label: 'Beep at zero',
      type: 'enum',
      required: false,
      options: [
        { value: 'off', label: 'Off' },
        { value: 'on', label: 'On' },
      ],
      helpText:
        'Plays a short beep when the timer reaches zero. Browsers only allow sound after the presenter has interacted with the slide.',
    },
    {
      key: 'zeroText',
      label: 'Text at zero',
      type: 'string',
      required: false,
      maxLength: 60,
      helpText:
        'Shown big when the timer hits zero, e.g. "Time!". Leave empty for none.',
    },
    BACKGROUND_FIELD_EXTENDED,
  ],
  // `zeroText` is the one key here that is prose rather than config, so it is
  // the one that owes a per-language seed. It used to read 'Tijd!' in the
  // language-less `defaults`, which made every English deck count down to a
  // Dutch word — against this type's own field help ('e.g. "Time!"') and
  // against the rule that `defaults` is the English seed. Measured by the
  // reader-form snapshot (B248).
  defaultsByLang: {
    nl: {
      title: '',
      durationMinutes: DEFAULT_MINUTES,
      durationSeconds: 0,
      autoStart: 'off',
      flashOnZero: 'on',
      soundOnZero: 'off',
      zeroText: 'Tijd!',
      background: 'dark',
    },
    'en-GB': {
      title: '',
      durationMinutes: DEFAULT_MINUTES,
      durationSeconds: 0,
      autoStart: 'off',
      flashOnZero: 'on',
      soundOnZero: 'off',
      zeroText: 'Time!',
      background: 'dark',
    },
  },
  // The language-less seed: what every path with no deck language clones.
  // Key-identical to the maps above.
  defaults: {
    title: '',
    durationMinutes: DEFAULT_MINUTES,
    durationSeconds: 0,
    autoStart: 'off',
    flashOnZero: 'on',
    soundOnZero: 'off',
    zeroText: 'Time!',
    background: 'dark',
  },
  // Signature must be (content, slide, ctx) – see `shared/slide-types/presentation.js`.
  renderHtml: (content, slide, ctx = {}) => {
    const copy = getSlideCopy(ctx?.lang);
    const bg = bgClassExtended(content?.background);
    const seconds = durationSeconds(
      MINUTES_FIELD,
      [SECONDS_FIELD],
      content,
      DURATION_DEFAULTS,
    );
    const autoStart = isOn(content?.autoStart, false);
    const flash = isOn(content?.flashOnZero, true);
    const sound = isOn(content?.soundOnZero, false);

    const titleText =
      typeof content?.title === 'string' ? content.title.trim() : '';
    const title = titleText
      ? `<h2 class="cd-title heading" data-inline-field="title" dir="auto">${escapeHtml(titleText)}</h2>`
      : '';

    const zeroText =
      typeof content?.zeroText === 'string' ? content.zeroText.trim() : '';
    const zeroEl = zeroText
      ? `<div class="cd-zero-text" aria-hidden="true">${escapeHtml(zeroText)}</div>`
      : '';

    return `
      <div class="slide slide-countdown ${bg}"
        data-countdown-seconds="${seconds}"
        data-countdown-autostart="${autoStart ? '1' : '0'}"
        data-countdown-sound="${sound ? '1' : '0'}"
        data-countdown-flash="${flash ? '1' : '0'}">
        <div class="slide-inner">
          ${title}
          <div class="cd-stage">
            <time class="cd-time" data-countdown-display="1" role="timer" aria-live="off">${formatMmSs(
              seconds,
            )}</time>
            ${zeroEl}
          </div>
          <div class="cd-controls" data-countdown-controls="1" data-presenter-chrome hidden>
            <button type="button" class="btn btn-primary cd-btn" data-countdown-action="start">${escapeHtml(copy.countdownStart)}</button>
            <button type="button" class="btn btn-secondary cd-btn" data-countdown-action="pause" hidden>${escapeHtml(copy.countdownPause)}</button>
            <button type="button" class="btn btn-secondary cd-btn" data-countdown-action="reset">${escapeHtml(copy.countdownReset)}</button>
          </div>
        </div>
      </div>
    `.trim();
  },
};
