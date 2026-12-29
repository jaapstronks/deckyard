import {
  formatDayTime,
  formatFullDate,
} from '../../../lib/format/format-time.js';
import {
  createModal,
  createPromiseModal,
  createTextInput,
  createModalActions,
  confirmModal,
} from '../../../lib/dom/modal.js';
import { t } from '../../../lib/ui-i18n.js';
import { icon } from '../../../lib/dom/icons.js';
import { ifMatchRevision } from '../if-match-revision.js';
import { openVersionPreviewModal } from './versions-preview.js';
import { openVersionCompareModal } from './versions-compare.js';
import { h } from '../../../lib/dom/index.js';

/**
 * Opens a modal to prompt for an optional save point label.
 * @returns {Promise<{ok: boolean, label?: string}>}
 */
function openLabelModal({ root } = {}) {
  const modal = createPromiseModal({
    title: t('editor.versions.labelModalTitle', 'Create save point'),
    hint: t(
      'editor.versions.labelModalHint',
      'Optionally add a label to help identify this save point later.',
    ),
    closeOnBackdrop: true,
    onClose: (result) => result || { ok: false },
  });

  const labelInput = createTextInput({
    placeholder: t(
      'editor.versions.labelPlaceholder',
      'E.g. Before major changes',
    ),
    autoFocus: true,
  });

  const actions = createModalActions({
    cancelText: t('common.cancel', 'Cancel'),
    actionText: t('editor.versions.createSavePoint', 'Create save point'),
    onCancel: () => modal.close({ ok: false }),
    onAction: () => modal.close({ ok: true, label: labelInput.getValue() }),
  });

  modal.content.append(labelInput.wrap, actions.wrap);
  modal.show(root);
  labelInput.focus();

  return modal.promise;
}

export function openVersionsModal({
  api,
  root,
  pres,
  id,
  requestSave,
  isDirty,
  onRestored,
  theme,
} = {}) {
  const modal = createModal({
    modalClass: 'versions-modal',
    title: t('editor.versions.title', 'Versions'),
    hint: t(
      'editor.versions.hint',
      'Versions are "save points" and automatic snapshots. Restore first creates a backup snapshot.',
    ),
  });

  const status = h('div', { class: 'small modal-status', text: '' });
  const backupBanner = h(
    'div',
    { class: 'editor-callout editor-callout-info is-mb-sm' },
    [
      icon('shield-check', { size: 18, className: 'callout-icon' }),
      h('span', {
        text: t(
          'editor.versions.backupNotice',
          'Safe to explore: Restoring always creates a backup of your current version first.',
        ),
      }),
    ],
  );
  const listEl = h('div', { class: 'stack is-gap-sm' });
  // The deck list says "3 days ago"; this is where the exact moment stands in
  // the open (docs/developer/dates.md).
  const lastChanged = pres?.modified
    ? h('div', {
        class: 'help',
        text: t('editor.versions.lastChanged', 'Last changed: {date}', {
          date: formatFullDate(pres.modified, { time: true }),
        }),
      })
    : null;

  const setStatus = (text) => {
    status.textContent = String(text || '');
  };

  const load = async () => {
    setStatus(t('common.loading', 'Loading…'));
    listEl.replaceChildren();
    try {
      const versions = await api(`/api/presentations/${id}/versions`);
      const arr = Array.isArray(versions) ? versions : [];
      if (!arr.length) {
        listEl.append(
          h('div', {
            class: 'empty-note',
            text: t('editor.versions.empty', 'No versions yet.'),
          }),
        );
        setStatus('');
        return;
      }
      for (const v of arr) {
        const who = v?.createdBy?.displayName || t('common.unknown', 'Unknown');
        const when = formatDayTime(v?.created);
        const reason = String(v?.reason || '').trim() || 'snapshot';
        const label = String(v?.label || '').trim();
        const slideCount =
          typeof v?.slideCount === 'number' ? v.slideCount : null;
        const row = h('div', { class: 'row spread is-wrap editor-callout' });
        const metaParts = [who, when];
        if (slideCount !== null) {
          metaParts.push(
            t(
              'editor.versions.slideCount',
              { one: '1 slide', many: '{count} slides' },
              {
                count: slideCount,
              },
            ),
          );
        }
        const left = h('div', { class: 'stack is-gap-xs' }, [
          h('div', {
            class: 'field-label',
            text: label
              ? `${label}`
              : reason === 'manual'
                ? t('editor.versions.reason.manual', 'Save point')
                : reason === 'pre_restore'
                  ? t(
                      'editor.versions.reason.preRestore',
                      'Backup (pre-restore)',
                    )
                  : reason === 'restore'
                    ? t('editor.versions.reason.restore', 'Restore')
                    : t('editor.versions.reason.auto', 'Autosave snapshot'),
          }),
          h('div', {
            class: 'help',
            text: metaParts.join(' · '),
          }),
        ]);

        // Preview button
        const previewBtn = h('button', {
          class: 'btn btn-ghost btn-sm',
          text: t('editor.versions.preview', 'Preview version'),
          onclick: () => {
            openVersionPreviewModal({
              root,
              api,
              presentationId: id,
              version: v,
              theme,
            });
          },
        });

        // Compare button
        const compareBtn = h('button', {
          class: 'btn btn-ghost btn-sm',
          text: t('editor.versions.compare', 'Compare'),
          onclick: () => {
            openVersionCompareModal({
              root,
              api,
              presentationId: id,
              currentPres: pres,
              version: v,
              theme,
            });
          },
        });

        // Export button
        const exportBtn = h('button', {
          class: 'btn btn-ghost btn-sm',
          text: t('editor.versions.export', 'Export'),
          onclick: () => {
            // Trigger download via hidden link
            const link = h('a', {
              href: `/api/presentations/${id}/versions/${v.id}/export/json`,
            });
            link.download = '';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          },
        });

        const restoreBtn = h('button', {
          class: 'btn btn-secondary btn-sm',
          text: t('editor.versions.restore', 'Restore'),
          onclick: async () => {
            if (isDirty?.()) {
              setStatus(t('common.savingFirst', 'Saving first…'));
              await requestSave?.();
              if (isDirty?.()) {
                setStatus(
                  t(
                    'editor.versions.restoreAborted',
                    'Could not save; restore aborted.',
                  ),
                );
                return;
              }
            }
            const ok = await confirmModal(root, {
              title: t('editor.versions.restore', 'Restore'),
              message: t(
                'editor.versions.confirmRestore',
                'Restore this version? The current state will first be saved as a backup.',
              ),
              confirmLabel: t('editor.versions.restore', 'Restore'),
            });
            if (!ok) return;
            setStatus(t('editor.versions.restoring', 'Restoring…'));
            try {
              const resp = await api(
                `/api/presentations/${id}/versions/${v.id}/restore`,
                {
                  method: 'POST',
                  headers: {
                    'If-Match': await ifMatchRevision({ api, id, pres }),
                  },
                },
              );
              const updated = resp?.presentation;
              if (updated && typeof updated === 'object') {
                pres.revision = updated.revision ?? pres.revision;
                pres.modified = updated.modified ?? pres.modified;
                pres.updatedBy = updated.updatedBy ?? pres.updatedBy;
              }
              setStatus(t('editor.versions.restored', 'Restored. Reloading…'));
              onRestored?.(resp);
              location.reload();
            } catch (e) {
              setStatus(String(e?.message || e));
            }
          },
        });

        const buttons = h('div', { class: 'row is-wrap is-gap-xs' }, [
          previewBtn,
          compareBtn,
          exportBtn,
          restoreBtn,
        ]);
        row.append(left, buttons);
        listEl.append(row);
      }
      setStatus('');
    } catch (e) {
      setStatus(String(e?.message || e));
    }
  };

  const savePointBtn = h('button', {
    class: 'btn btn-primary',
    text: t('editor.versions.createSavePoint', 'Create save point'),
    onclick: async () => {
      if (isDirty?.()) {
        setStatus(t('common.savingFirst', 'Saving first…'));
        await requestSave?.();
        if (isDirty?.()) {
          setStatus(t('common.saveFailedAborted', 'Could not save; aborted.'));
          return;
        }
      }
      const result = await openLabelModal({ root });
      if (!result?.ok) return;
      const label = result.label || '';
      setStatus(t('editor.versions.creatingSavePoint', 'Creating save point…'));
      try {
        await api(`/api/presentations/${id}/versions`, {
          method: 'POST',
          body: { label: label.trim() || undefined },
        });
        await load();
        setStatus(t('editor.versions.savePointCreated', 'Save point created.'));
        setTimeout(() => setStatus(''), 1600);
      } catch (e) {
        setStatus(String(e?.message || e));
      }
    },
  });

  modal.content.append(
    h('div', { class: 'row' }, [savePointBtn]),
    status,
    backupBanner,
    ...(lastChanged ? [lastChanged] : []),
    listEl,
  );
  modal.show(root);
  load();
}
