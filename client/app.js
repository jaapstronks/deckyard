import { $ } from './lib/dom/index.js';

// Ensure DOMPurify is available globally for the shared sanitize module.
// DOMPurify is loaded via script tag in index.html before this module runs.
if (typeof window !== 'undefined' && window.DOMPurify) {
  globalThis.DOMPurify = window.DOMPurify;
}

import {
  currentUrl,
  nav,
  route,
  setRenderer,
  startRouter,
} from './lib/state/router.js';
import { meWithMeta } from './lib/state/auth.js';
import { setFeatures } from './lib/state/features.js';
import { syncSandboxBanner } from './lib/dom/sandbox-banner.js';
import {
  startMaintenanceBanner,
  syncMaintenanceBanner,
} from './lib/dom/maintenance-banner.js';
import { refreshMaintenanceState } from './lib/state/maintenance.js';
import { setDocumentTitle } from './lib/theme/branding.js';
import { renderList } from './views/list/index.js';
import {
  renderEditor,
  showEditorLoadingSkeleton,
} from './views/editor/index.js';
import {
  renderPresenter,
  renderPresentWindow,
} from './views/presenter/index.js';
import {
  renderLogin,
  renderForgotPassword,
  renderResetPassword,
  renderMagicLogin,
} from './views/auth/index.js';
import { renderNotes, renderNotesJoin } from './views/notes/index.js';
import { renderFollow } from './views/follow/index.js';
import { renderShareViewer } from './views/share-viewer/index.js';
import { renderSettings } from './views/settings/index.js';
import {
  renderAnalytics,
  renderSharedReport,
  renderDashboard,
} from './views/analytics/index.js';
import { initUiMode } from './lib/theme/ui-mode.js';
import { fetchAppSettings, fetchMySettings } from './lib/net/settings.js';
import { setSupportedLangs, writeLangMode } from './lib/format/i18n.js';
import {
  applyViewerUiLocale,
  getSessionLocaleOverride,
  getUiLocale,
  resolveInitialUiLocale,
  serverLocaleIsChoice,
  setUiLocale,
  t,
} from './lib/ui-i18n.js';
import { escapeHtml } from '../shared/slide-types/helpers.js';

let cachedMe = null;
let cachedMeAt = 0;
let cleanup = null;
let renderGen = 0;

async function getMeCached() {
  const now = Date.now();
  // Avoid spamming /me on every rerender; 10s is plenty.
  if (cachedMe && now - cachedMeAt < 10_000) return cachedMe;
  const { user, features } = await meWithMeta();
  setFeatures(features);
  syncSandboxBanner();
  cachedMe = user;
  cachedMeAt = now;
  return user;
}

function renderFatal(root, err) {
  const msgRaw = String(err?.message || err);
  const stackRaw =
    typeof err?.stack === 'string' && err.stack.trim() ? err.stack : '';
  const details = escapeHtml(stackRaw || msgRaw);
  try {
    // eslint-disable-next-line no-console
    console.error('[fatal]', err);
  } catch {
    // ignore
  }
  root.innerHTML = `
    <div class="app-shell">
      <div class="panel" style="max-width:820px; margin: 60px auto; overflow-wrap:anywhere;">
        <h2>${escapeHtml(t('app.fatal.title', 'Something went wrong'))}</h2>
        <div class="help">
          ${escapeHtml(
            t(
              'app.fatal.help',
              'The app hit an error while loading. If you just enabled authentication, verify your server `.env` has `AUTH_SECRET` and `AUTH_ADMIN_EMAIL` set.',
            ),
          )}
        </div>
        <pre style="white-space:pre-wrap; overflow:auto; padding:12px; border-radius:12px; background:rgba(0,0,0,0.25); border:1px solid rgba(255,255,255,0.12);">${details}</pre>
      </div>
    </div>
  `;
}

/** The screens before signing in, per route name. */
const AUTH_SCREENS = {
  login: renderLogin,
  forgotPassword: renderForgotPassword,
  resetPassword: renderResetPassword,
  magicLogin: renderMagicLogin,
};

async function render() {
  const myGen = ++renderGen;
  const r = route();
  const root = $('#app');
  // The banner lives outside the view root, so the route decides it here:
  // it stays off the presenter and follow-along screens the audience sees.
  syncSandboxBanner(r.name);

  /**
   * Await a view's mount and take ownership of its cleanup.
   *
   * Views mount asynchronously (auth, settings, dynamic imports), so a second
   * render — a locale change, a fast back/forward — can start while the first
   * is still in flight. Assigning the late view's cleanup then clobbered the
   * live view's, leaking every window listener and timer the stale view had
   * attached with no way left to reach them. If this render has been
   * superseded, tear the stale view down here instead.
   *
   * @param {Promise<Function|void>} mounting - The view's render promise
   */
  const mount = async (mounting) => {
    const detach = (await mounting) || null;
    if (myGen !== renderGen) {
      try {
        detach?.();
      } catch (e) {
        // eslint-disable-next-line no-console
        console.warn('Stale view cleanup failed', e);
      }
      return;
    }
    cleanup = detach;
  };

  // Route-level page layout toggles (CSS-driven).
  // Keep these here so they always get reset correctly, even if a view throws.
  document.documentElement.classList.toggle('is-editor', r.name === 'edit');

  // Baseline browser-tab title (app name, from the served shell, so it holds
  // on the sign-in screens too). Views that own a document — the editor and
  // presenter — override this with the deck title once it loads.
  setDocumentTitle();

  // Unmount previous view (important for global key handlers like the presenter).
  if (typeof cleanup === 'function') {
    try {
      cleanup();
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('Cleanup failed', e);
    }
  }
  cleanup = null;

  root.replaceChildren();

  // The editor route fetches auth/settings/presentation before it can mount;
  // show its layout skeleton right away so the page never sits blank.
  // renderEditor reuses (and removes) this instance.
  if (r.name === 'edit') {
    try {
      showEditorLoadingSkeleton(root);
    } catch {
      // purely cosmetic; never block rendering on it
    }
  }

  try {
    const authScreen = AUTH_SCREENS[r.name];
    if (authScreen) {
      // Nobody is signed in, so there is no account language to load: a saved
      // choice or `?locale=`, else the visitor's browser.
      await applyViewerUiLocale();
      if (myGen !== renderGen) return;
      await mount(authScreen(root));
      return;
    }

    // Public routes (no auth)
    if (r.name === 'follow') {
      await mount(renderFollow(root, r.presentationId));
      return;
    }

    if (r.name === 'share') {
      await mount(renderShareViewer(root, r.token));
      return;
    }

    if (r.name === 'report') {
      await mount(renderSharedReport(root, r.token));
      return;
    }

    // The notes companion and its QR join page are capability-based: the
    // session id in the link is what authorizes them (server side:
    // routes/api/live-session-audience.js). A speaker who scans the QR on a
    // phone that is not logged in must land on the companion, not on a login
    // screen — and nothing here asks who they are: the Q&A moderator controls
    // are granted by the moderator route itself, which is the only surface
    // that can answer both of its gates (B365/D182).
    if (r.name === 'notes') {
      await mount(renderNotes(root, r.sessionId));
      return;
    }

    if (r.name === 'notesJoin') {
      await mount(renderNotesJoin(root, r.sessionId));
      return;
    }

    const user = await getMeCached();
    if (!user) {
      const returnTo = currentUrl();
      return nav(`/login?returnTo=${encodeURIComponent(returnTo)}`);
    }

    // Bootstrap settings once we're authenticated:
    // - app-wide supported slide languages (also drives language-mode UI)
    // - per-user default language mode
    try {
      const appSettings = await fetchAppSettings();
      if (Array.isArray(appSettings?.supportedSlideLangs))
        setSupportedLangs(appSettings.supportedSlideLangs);
      const mySettings = await fetchMySettings();
      // A `?locale=` URL param is an explicit per-session choice and
      // takes priority over the saved server preference for the whole session,
      // so we don't clobber it here (chiefly the sandbox guest, whose default
      // uiLocale is 'en' and would otherwise override a deep-linked ?locale=nl).
      if (
        !getSessionLocaleOverride() &&
        typeof mySettings?.uiLocale === 'string' &&
        mySettings.uiLocale !== getUiLocale()
      )
        await setUiLocale(mySettings.uiLocale, {
          persist: serverLocaleIsChoice(mySettings.uiLocale),
        });
      if (typeof mySettings?.uiLang === 'string')
        writeLangMode(mySettings.uiLang);
    } catch {
      // ignore; settings are non-critical for app boot
    }

    // If a newer render was triggered (e.g., by ui-locale-changed during
    // setUiLocale above), this render is stale — bail out so the newer
    // render can take over without us clobbering its DOM.
    if (myGen !== renderGen) return;

    if (r.name === 'list') {
      await mount(renderList(root, { user }));
      return;
    }
    if (r.name === 'slideLibrary') {
      await mount(
        renderList(root, {
          user,
          openSlideLibrary: { shelf: r.shelf, slideId: r.slideId },
        }),
      );
      return;
    }
    if (r.name === 'settings') {
      await mount(renderSettings(root, { user }));
      return;
    }
    if (r.name === 'insights') {
      await mount(renderDashboard(root, { user }));
      return;
    }
    if (r.name === 'edit') {
      await mount(renderEditor(root, r.id, { user }));
      return;
    }
    if (r.name === 'present') {
      await mount(renderPresenter(root, r.id, { user }));
      return;
    }
    if (r.name === 'presentWindow') {
      await mount(renderPresentWindow(root, r.id, { user }));
      return;
    }
    if (r.name === 'analytics') {
      await mount(renderAnalytics(root, r.presentationId, { user }));
      return;
    }
  } catch (err) {
    if (myGen !== renderGen) return;
    renderFatal(root, err);
  }
}

// Initialize UI mode as early as possible (bootstrap script in index.html prevents FOUC).
async function bootstrap() {
  initUiMode();
  try {
    // A `?locale=` URL param (validated against the manifest) wins over
    // the stored preference and is persisted inside resolveInitialUiLocale, so
    // an external origin can deep-link into a language — chiefly the anonymous
    // sandbox session. setUiLocale stays persist:false: resolve already wrote.
    await setUiLocale(await resolveInitialUiLocale(), { persist: false });
  } catch {
    // ignore
  }
  setRenderer(render);
  startRouter();
  // Re-render current route when UI locale changes (no full page reload needed).
  // Deliberately document-long: bootstrap() runs once per page load, so this
  // listener is a singleton with no teardown by design.
  let rerenderQueued = false;
  window.addEventListener('ui-locale-changed', () => {
    if (rerenderQueued) return;
    rerenderQueued = true;
    queueMicrotask(() => {
      rerenderQueued = false;
      syncSandboxBanner();
      syncMaintenanceBanner();
      render();
    });
  });

  // The maintenance banner outlives every route: a restart is equally confusing
  // in the deck list and in the editor, and the notice has to survive the view
  // root being cleared on navigation. Document-long by design, same as the
  // sandbox banner above.
  startMaintenanceBanner();
  refreshMaintenanceState();
  render();
}

bootstrap();
