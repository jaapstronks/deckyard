# Layers are ordered by how often their contents change, so a code change stores
# one small layer: the browser, the packages and the fonts each have their own,
# and the app comes last. BuildKit keys a `COPY --from` on file contents, so a
# stage that ran again and produced the same files still reuses the layer.
# tests/dockerfile-layers.test.js holds the parts that would break silently.

# The manifests, reduced to what decides the install. `version` changes with
# every release and `scripts` with any tooling edit; neither changes a package,
# and both would reinstall everything. Without `scripts` there is no root
# `postinstall` either: its two halves run below, in `fonts` and `app`.
FROM node:22-alpine AS manifest
WORKDIR /deps
COPY package.json package-lock.json ./
RUN node -e "const fs = require('node:fs'); \
  const edit = (file, fn) => { const json = JSON.parse(fs.readFileSync(file)); fn(json); fs.writeFileSync(file, JSON.stringify(json)); }; \
  edit('package.json', (p) => { delete p.version; delete p.scripts; }); \
  edit('package-lock.json', (l) => { delete l.version; delete l.packages[''].version; delete l.packages[''].hasInstallScript; });"

# Production dependencies exactly as locked. `optionalDependencies` stay in:
# puppeteer-core (PNG/PDF export), pptxgenjs and the rest are loaded
# through gated imports and belong to a full image. `vendor/` holds the local
# package an override points at.
FROM node:22-alpine AS deps
WORKDIR /deps
COPY --from=manifest /deps ./
COPY vendor ./vendor
RUN npm ci --omit=dev --no-audit --no-fund && rm -rf /root/.npm

# What the running server reads of those packages. Gone are:
# - the packages whose files `vendor:all` copies into `client/vendor/`, which
#   nothing imports at run time;
# - the parts of pdfjs-dist besides the legacy build and its data folders
#   (`server/utils/pdf-extract/pdfjs.js`);
# - native builds this musl image cannot load, and source maps;
# - npm's own copy of the lock, which nothing reads after the install.
FROM deps AS runtime-modules
RUN cd node_modules \
  && rm -rf .package-lock.json lucide-static hls.js prismjs katex \
    pdfjs-dist/build pdfjs-dist/web pdfjs-dist/types pdfjs-dist/image_decoders \
    pdfjs-dist/legacy/web pdfjs-dist/legacy/image_decoders \
    @img/sharp-wasm32 @img/sharp-linux-* @img/sharp-libvips-linux-* \
  && find . -type d -path '*/@napi-rs/canvas-linux-*-gnu' -prune -exec rm -rf {} + \
  && find . -type f -name '*.map' -delete

# The curated fonts, from the pinned lock. Only the downloader and what it
# imports are here, so a code change does not download them again. The two
# `custom/` files are a fork's own families and are absent upstream.
FROM node:22-alpine AS fonts
WORKDIR /fonts
RUN echo '{"type":"module"}' > package.json
COPY scripts/download-google-fonts.js scripts/google-fonts.lock.json ./scripts/
COPY scripts/lib/is-cli.js ./scripts/lib/
COPY shared/theme-fonts.js shared/custom-fonts-loader.js shared/custom-root.js ./shared/
COPY custom/fonts.js* custom/google-fonts.lock.json* ./custom/
RUN node scripts/download-google-fonts.js

# The app tree, without packages or fonts, but with the browser libraries
# vendored from the locked packages.
#
# The two directories the server writes, at the paths it uses without
# UPLOADS_DIR or DATA_DIR (`server/config/storage-paths.js`). `.dockerignore`
# keeps the checkout's copies out, so they are made here: a volume mounted on a
# path the image has takes the image's owner (`node`), one on a path it lacks
# is created root-owned and unwritable for the server.
FROM deps AS app
WORKDIR /app
COPY . .
RUN ln -s /deps/node_modules node_modules \
  && npm run vendor:all \
  && rm node_modules \
  && mkdir -p server/data server/uploads \
  && chmod +x scripts/docker-entrypoint.sh

# The closure scanner is a dev dependency: install the locked tree with it once
# and keep only the scanner (it has no dependencies of its own).
FROM node:22-alpine AS bundle-scanner
WORKDIR /deps
COPY --from=manifest /deps ./
COPY vendor ./vendor
RUN npm ci --ignore-scripts --no-audit --no-fund \
  && mv node_modules/es-module-lexer /es-module-lexer \
  && rm -rf node_modules /root/.npm

# The renderer this image publishes with, frozen into one content-addressed
# bundle (docs/reference/renderer-bundle.md). Built on top of `app`, so the
# vendored highlighter bytes it hashes are the ones the image serves. Only the
# finished store reaches the runtime stage. An operator exports it to the
# runner host and registers it after every release
# (scripts/export-renderer-bundle.sh, docs/ops/renderer-runner.md).
FROM app AS renderer-bundle
COPY --from=bundle-scanner /es-module-lexer /node_modules/es-module-lexer
RUN node scripts/build-renderer-bundle.js --store /renderer-store

FROM node:22-alpine

# PNG/PDF export (server-side): install chromium runtime for puppeteer-core.
# `chromium-chromedriver` is not needed; `chromium` ships the sandbox helper so
# the browser can run with its own sandbox enabled under a non-root user.
# `font-noto-emoji`: without a colour emoji font an emoji in a slide exports as
# tofu (or a stray glyph from a fallback face) in PNG, PDF and PPTX.
RUN apk add --no-cache \
  chromium \
  nss \
  freetype \
  harfbuzz \
  ca-certificates \
  ttf-freefont \
  font-noto-emoji

# Run as a non-root user. The `node` image ships an unprivileged `node`
# user (uid 1000); it owns the app dir so runtime writes (uploads, data/)
# succeed. A renderer compromise then lands as `node`, not root.
# The first COPY creates /app itself, so the directory is `node`'s too; a
# WORKDIR before it would leave /app owned by root. Ownership is set in the
# COPY: a `chown -R` in a layer of its own would store everything twice.
COPY --from=runtime-modules --chown=node:node /deps/node_modules /app/node_modules
COPY --from=fonts --chown=node:node /fonts/assets/fonts/google /app/assets/fonts/google
COPY --from=app --chown=node:node /app /app
# Root-owned and read-only for the server: the doctor reads its hash, nothing
# writes it (`server/render/renderer-bundle/current.js`).
COPY --from=renderer-bundle /renderer-store /app/renderer-store
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4177
ENV HOST=0.0.0.0
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

USER node

EXPOSE 4177

# An orchestrator (Docker, Coolify, compose `depends_on: service_healthy`)
# learns from this when the container serves, without its own configuration.
# `/health` answers before auth and touches no database. Node's own fetch, so
# the check needs nothing beyond the runtime (busybox `wget` is there too, and
# platform checks like Coolify's use it); PORT is the one the server binds.
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:' + (process.env.PORT || 4177) + '/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]

# The entrypoint applies pending database migrations and then execs the CMD, so
# a compose deploy needs no manual `db:migrate` step. PostgreSQL is the only
# storage backend, so this is unconditional. `docker compose exec` bypasses
# entrypoints, so one-off commands in a running container are unaffected.
ENTRYPOINT ["/app/scripts/docker-entrypoint.sh"]

CMD ["node", "server/server.js"]
