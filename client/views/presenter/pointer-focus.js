/**
 * One focus rule for every presenter control (DY-882).
 *
 * The presenter keys (`keys.js`) skip a focused input or button, so a typed
 * character never turns into a slide change. A control clicked with the mouse
 * keeps focus, though: after a click on Console, RC, Laser, Draw or the builds
 * switch, → / Space / S did nothing until you clicked elsewhere, and Space on a
 * focused checkbox flipped it back. This releases that focus after a pointer
 * click, once the click and its handlers are done, so the keys reach the deck
 * again.
 *
 * Kept as they are:
 * - a keyboard user: a control activated with Enter or Space keeps focus, so
 *   Tab order is not lost;
 * - text entry and selects (timer target, language picker): typing or picking
 *   there must stay where it is;
 * - focus that a click moved elsewhere (a dialog, a menu that took focus).
 *
 * @param {HTMLElement} scope The presenter shell; controls outside it (dialogs
 *   mounted on `body`) are left alone.
 * @returns {() => void} detach
 */
export function attachPointerFocusRelease(scope) {
  let pointerActive = false;
  let tid = null;

  const onPointerDown = () => {
    pointerActive = true;
  };
  const onKeyDown = () => {
    pointerActive = false;
  };

  const onClick = (e) => {
    if (!pointerActive) return;
    const ctl = clickedControl(e.target);
    if (!ctl || !scope?.contains(ctl) || !isReleasable(ctl)) return;
    // After the whole dispatch: a handler may open a dialog or move focus on
    // purpose, and a stopped propagation must not skip the release.
    clearTimeout(tid);
    tid = setTimeout(() => {
      tid = null;
      if (document.activeElement === ctl) ctl.blur();
    }, 0);
  };

  // Capture phase: a control's own handler may stop propagation (the tools
  // button does), and the modality must be known before any handler runs.
  document.addEventListener('pointerdown', onPointerDown, true);
  document.addEventListener('keydown', onKeyDown, true);
  document.addEventListener('click', onClick, true);
  return () => {
    clearTimeout(tid);
    document.removeEventListener('pointerdown', onPointerDown, true);
    document.removeEventListener('keydown', onKeyDown, true);
    document.removeEventListener('click', onClick, true);
  };
}

/** The control a click lands on: a button, an input, or a label's control. */
function clickedControl(target) {
  const el = target?.nodeType === 1 ? target : target?.parentElement;
  const hit = el?.closest?.('button, input, label');
  if (!hit) return null;
  return hit.tagName === 'LABEL' ? hit.control : hit;
}

const RELEASABLE_INPUTS = new Set([
  'checkbox',
  'radio',
  'button',
  'submit',
  'reset',
]);

/** Buttons and toggle-like inputs; never text entry, ranges or selects. */
function isReleasable(el) {
  const tag = el.tagName;
  if (tag === 'BUTTON') return true;
  if (tag === 'INPUT') return RELEASABLE_INPUTS.has(el.type);
  return false;
}
