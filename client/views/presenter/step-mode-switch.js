import { h } from '../../lib/dom/index.js';
import { t } from '../../lib/ui-i18n.js';

/**
 * Builds switch for the presenter console (DY-881): turns step-by-step
 * reveal on or off for this presenting session, mid-talk. It never writes the
 * deck setting (`settings.stepParagraphs`, editor → Deck settings); the owner
 * applies the change through `deckCtl.setStepModeEnabled()` and calls
 * {@link sync} afterwards, also when the S shortcut flipped it.
 *
 * @param {Object} opts
 * @param {() => boolean} opts.getEnabled Current live step mode.
 * @param {(enabled: boolean) => void} opts.onChange Apply the new step mode.
 * @returns {{ el: HTMLElement, sync: () => void, detach: () => void }}
 */
export function createStepModeSwitch({ getEnabled, onChange } = {}) {
  const input = h('input', {
    type: 'checkbox',
    role: 'switch',
    class: 'presenter-console-builds-input',
  });
  const onInput = () => {
    onChange?.(input.checked);
    // A clicked switch would keep focus, and the presenter keys skip a focused
    // input: Space would flip builds back instead of advancing. Hand focus
    // back to the deck after a pointer click; a keyboard user who tabbed here
    // (`:focus-visible`) keeps their place.
    if (!input.matches(':focus-visible')) input.blur();
  };
  input.addEventListener('change', onInput);

  const el = h('label', { class: 'presenter-console-builds' }, [
    input,
    h('span', {
      class: 'presenter-console-builds-text',
      text: t('presenter.console.builds', 'Step-by-step builds'),
    }),
    h('kbd', { class: 'presenter-console-builds-key', text: 'S' }),
  ]);

  const sync = () => {
    input.checked = !!getEnabled?.();
  };
  sync();

  return {
    el,
    sync,
    detach: () => input.removeEventListener('change', onInput),
  };
}
