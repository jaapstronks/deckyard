import { getUiLocale, t } from '../../../lib/ui-i18n.js';
import { h } from '../../../lib/dom/index.js';
import { mergeBackgroundOptions } from '../../../../shared/theme-slide-backgrounds.js';
import { optionCopy } from './option-copy.js';
import { takeEscape } from '../../../lib/dom/escape.js';
import {
  createResetToDefault,
  defaultDot,
  hasDefaultOption,
  withDefaultMark,
} from './default-mark.js';

export function createBackgroundFields({ theme } = {}) {
  const themeVars =
    theme?.cssVars && typeof theme.cssVars === 'object' ? theme.cssVars : {};

  // The picker reads its option copy through the one resolver every enum
  // surface uses, so a background option's label arrives translated instead of
  // as the stored token (B145).
  const normalizeOption = optionCopy;

  const themeLabelForValue = (value) => {
    // Optional theme feature: allow naming background options.
    // Shape:
    // theme.backgroundLabels = { lime: "White", mist: { en: "Mist", nl: "Nevel" } }
    const map =
      theme?.backgroundLabels && typeof theme.backgroundLabels === 'object'
        ? theme.backgroundLabels
        : null;
    if (!map) return '';
    const raw = map?.[value];
    if (typeof raw === 'string') return raw.trim();
    if (raw && typeof raw === 'object') {
      const ui = String(getUiLocale?.() || 'en').toLowerCase();
      const isNl = ui === 'nl' || ui.startsWith('nl-');
      const pick = isNl ? raw.nl : raw.en;
      if (typeof pick === 'string') return pick.trim();
    }
    return '';
  };

  const labelForOpt = (opt) => {
    const v = String(opt?.value ?? '').trim();
    // Important: stored values are legacy ("lime"/"mist"), but themes may map them to anything
    // (e.g. ClickNL uses white for "lime"). Use neutral labels.
    if (v === 'lime')
      return (
        themeLabelForValue('lime') || t('editor.background.opt1', 'Color 1')
      );
    if (v === 'mist')
      return (
        themeLabelForValue('mist') || t('editor.background.opt2', 'Color 2')
      );
    if (v === 'transparent')
      return t('editor.background.transparent', 'Transparent');
    const lbl = String(opt?.label ?? '').trim();
    return lbl || v || t('common.emDash', '—');
  };

  const swatchForOpt = (opt) => {
    const v = String(opt?.value ?? '').trim();
    if (!v) return null;
    if (v === 'transparent') return 'transparent';
    // Convention: background option names map to `--t-slide-bg-${name}` theme vars.
    const key = `--t-slide-bg-${v}`;
    const raw = String(themeVars?.[key] || '').trim();
    return raw || null;
  };

  // With a `defaultValue` among the options, its menu row carries the default
  // dot and a deviating choice offers "Back to default" (D346).
  const fieldBackground = (field, value, onChange, { defaultValue } = {}) => {
    // Theme-defined background variants (theme.slideBackgrounds, normalized in
    // client/lib/theme/theme.js) extend every background picker. The merge
    // lives in shared/ because the theme:preview contact sheet walks the same
    // set. Swatches resolve via the existing `--t-slide-bg-<id>` convention
    // below.
    const rawOptions = Array.isArray(field?.options) ? field.options : [];
    const options = mergeBackgroundOptions(
      rawOptions.map(normalizeOption),
      theme?.slideBackgrounds,
    );
    const values = options.map((o) => o.value);

    const v = String(value ?? '');
    // Local UI state: the editor form doesn't re-render this field on every change,
    // so we must update the trigger/menu immediately when an option is picked.
    const d = hasDefaultOption(options, defaultValue)
      ? String(defaultValue)
      : null;
    // An unknown or empty value shows the standard the slide renders with.
    let current = values.includes(v)
      ? v
      : (d ?? String(options?.[0]?.value ?? ''));

    let open = false;
    const wrap = h('div', { class: 'stack is-field' });
    const label = h('div', {
      class: 'field-label',
      text: field?.label || '',
    });

    const trigger = h('button', {
      type: 'button',
      class: 'bg-picker-trigger',
      'aria-label':
        field?.label || field?.key || t('editor.background.aria', 'Background'),
    });
    const menu = h('div', { class: 'bg-picker-menu', hidden: true });

    // Safari can fire focus changes on trackpad "click-down" in a way that makes
    // focusout-driven dropdowns close before option clicks run.
    // Use pointerdown (outside-click) to close, and pointerdown on options to commit.
    const onDocPointerDown = (e) => {
      const t = e?.target;
      if (t && wrap.contains(t)) return;
      close();
    };
    const attachOutsideClose = () => {
      try {
        document.addEventListener('pointerdown', onDocPointerDown, true);
      } catch {
        // ignore
      }
    };
    const detachOutsideClose = () => {
      try {
        document.removeEventListener('pointerdown', onDocPointerDown, true);
      } catch {
        // ignore
      }
    };

    const renderTrigger = () => {
      trigger.replaceChildren();
      const currentOpt =
        options.find((o) => o.value === current) || normalizeOption(current);
      const sw = h('span', {
        class: 'bg-picker-swatch',
        style: swatchForOpt(currentOpt)
          ? `background:${swatchForOpt(currentOpt)}`
          : '',
      });
      sw.classList.toggle('is-transparent', current === 'transparent');
      trigger.append(
        sw,
        h('span', { class: 'bg-picker-label', text: labelForOpt(currentOpt) }),
      );
    };

    const close = () => {
      open = false;
      menu.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      detachOutsideClose();
    };
    const openMenu = () => {
      open = true;
      menu.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      attachOutsideClose();
    };

    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        trigger.focus?.();
      } catch {
        // ignore
      }
      if (open) close();
      else openMenu();
    });
    wrap.addEventListener('keydown', (e) => {
      // Closing the menu consumes the key (one layer per Escape).
      if (!open || !takeEscape(e)) return;
      close();
    });

    const renderMenu = () => {
      menu.replaceChildren();
      for (const opt of options) {
        const o = String(opt?.value ?? '');
        const btn = h('button', {
          type: 'button',
          class: 'bg-picker-option',
        });
        // Commit on pointerdown so Safari trackpad "press" can't close the menu
        // before the selection is applied.
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          choose(o);
          close();
          try {
            trigger.focus?.();
          } catch {
            // ignore
          }
        });
        const sw = h('span', {
          class: 'bg-picker-swatch',
          style: swatchForOpt(opt) ? `background:${swatchForOpt(opt)}` : '',
        });
        sw.classList.toggle('is-transparent', o === 'transparent');
        btn.classList.toggle('is-active', o === current);
        btn.append(sw, h('span', { text: labelForOpt(opt) }));
        if (o === d) {
          btn.title = withDefaultMark(labelForOpt(opt));
          btn.setAttribute('aria-label', btn.title);
          btn.append(defaultDot());
        }
        menu.append(btn);
      }
    };

    const choose = (o) => {
      current = o;
      renderTrigger();
      renderMenu();
      reset?.sync(o);
      onChange(o);
    };
    const reset =
      d == null
        ? null
        : createResetToDefault({
            defaultValue: d,
            value: current,
            apply: choose,
          });

    renderTrigger();
    renderMenu();

    wrap.append(
      ...[
        label,
        h('div', { class: 'bg-picker' }, [trigger, menu]),
        reset?.el,
      ].filter(Boolean),
    );
    return wrap;
  };

  return { fieldBackground };
}
