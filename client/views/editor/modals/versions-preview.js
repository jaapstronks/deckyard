/**
 * Version Preview Modal
 * Shows slide thumbnails from a snapshot version
 */

import { createModal } from '../../../lib/dom/modal.js';
import { renderSlideElement } from '../../../lib/slide-runtime/slide-render.js';
import { resolveDeckLang } from '../../../../shared/i18n-utils.js';
import { formatFullDate } from '../../../lib/format/format-time.js';
import { t } from '../../../lib/ui-i18n.js';
import { h } from '../../../lib/dom/index.js';

/**
 * Opens a modal showing slide thumbnails for a version.
 * @param {Object} options
 * @param {HTMLElement} options.root - Root element for modal
 * @param {Function} options.api - API function
 * @param {string} options.presentationId - Presentation ID
 * @param {Object} options.version - Version metadata
 * @param {Object} options.theme - Theme for rendering
 */
export function openVersionPreviewModal({
  root,
  api,
  presentationId,
  version,
  theme,
} = {}) {
  const versionDate = formatFullDate(version?.created, { time: true });
  const versionLabel = version?.label || '';
  const titleText = versionLabel
    ? `${versionLabel} (${versionDate})`
    : t('editor.versions.preview.title', 'Preview: {date}', {
        date: versionDate,
      });

  const modal = createModal({
    title: titleText,
    modalClass: 'modal-wide',
    fill: true,
    closeOnBackdrop: true,
  });

  const status = h('div', {
    class: 'help modal-status',
    text: t('common.loading', 'Loading…'),
  });
  const grid = h('div', { class: 'version-preview-grid' });

  modal.content.append(status, grid);
  modal.show(root);

  // Load version data
  loadVersionData();

  async function loadVersionData() {
    try {
      const versionData = await api(
        `/api/presentations/${presentationId}/versions/${version.id}`,
      );
      const slides = versionData?.presentation?.slides || [];
      // The snapshot's own language, not today's: a version predates any later
      // language switch, and these thumbs render the version.
      const snapshotLang = resolveDeckLang(versionData?.presentation);

      if (!slides.length) {
        status.textContent = t(
          'editor.versions.preview.noSlides',
          'No slides in this version.',
        );
        return;
      }

      status.textContent = t(
        'editor.versions.preview.slideCount',
        { one: '1 slide', many: '{count} slides' },
        {
          count: slides.length,
        },
      );

      // Render slide thumbnails
      for (let i = 0; i < slides.length; i++) {
        const slide = slides[i];
        const item = h('div', { class: 'version-preview-item' });

        const thumb = h('div', { class: 'version-preview-thumb' });
        try {
          const slideEl = renderSlideElement(slide, {
            mode: 'thumb',
            theme,
            presentationId,
            renderVia: { kind: 'deck', id: presentationId },
            lang: snapshotLang,
          });
          thumb.append(slideEl);
        } catch {
          thumb.textContent = t(
            'editor.versions.preview.renderError',
            'Could not render',
          );
        }

        const label = h('div', {
          class: 'version-preview-label',
          text: `${i + 1}`,
        });

        item.append(thumb, label);
        grid.append(item);
      }
    } catch (e) {
      status.textContent = String(e?.message || e);
    }
  }

  return modal;
}
