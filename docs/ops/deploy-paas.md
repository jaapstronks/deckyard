# Deploy on a PaaS (Coolify, Railway, Fly, Render)

A PaaS builds the repo's `Dockerfile`, runs the container behind its own TLS proxy and gives it a database. This page is the contract the image offers any platform, then the one platform-specific section we run ourselves (Coolify). For a bare VPS with the bundled compose stack, see [self-hosting.md](self-hosting.md) instead. For an agent doing the deploy, [agent-deploy.md](agent-deploy.md) walks this page and its neighbours in order.

## The contract

| Fact        | Value                                                                                                                                                                                                                              |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build       | The `Dockerfile` in the repo root (multi-stage; one stage freezes the image's renderer into `/app/renderer-store`; no build arguments). Needs BuildKit, the default builder since Docker 23. Choose "Dockerfile", not a buildpack. |
| Port        | `4177` (`PORT`, set in the image). The server listens on `0.0.0.0` (`HOST`, set in the image).                                                                                                                                     |
| Health      | `GET /health` answers `200` with no auth and no database. The image carries its own `HEALTHCHECK` on it, so the platform needs no health-check configuration.                                                                      |
| Migrations  | The entrypoint (`scripts/docker-entrypoint.sh`) applies pending migrations before the server starts, retrying while the database comes up. No release command, no manual `db:migrate`.                                             |
| Storage     | PostgreSQL 14+ (`DATABASE_URL`). Media on two persistent volumes, `/app/server/uploads` and `/app/server/data`, or in S3 (`S3_*`), then neither needs one (see below).                                                             |
| TLS         | Terminated by the platform. The repo's `Caddyfile` and the compose `caddy` service are not used. Set `APP_URL` to the `https://` origin and `TRUST_PROXY=true`.                                                                    |
| User        | The container runs as `node` (uid 1000). A mounted volume must be writable by that uid.                                                                                                                                            |
| Environment | The minimal block in [production-checklist.md](production-checklist.md); `npm run setup -- --profile production` writes it.                                                                                                        |
| Last step   | `node scripts/doctor.js` in the running container: every check green (or a warning you chose) before the first user. See [doctor.md](doctor.md).                                                                                   |

Two things that are not the platform's job and still go wrong: `DATABASE_HOST=localhost` inside a container points at the app itself (the entrypoint refuses it and says so), and a database on the platform's private network usually speaks plaintext, so set `DATABASE_SSL=false` for it. SSL is on by default for any non-localhost host.

The image has two directories the server writes, both owned by `node`, and uses them without `UPLOADS_DIR` or `DATA_DIR` set. Mount a volume on each path as it is: a volume on a path the image has takes the image's owner, so it is writable as created; a volume on any other path is created root-owned and the server cannot write it.

| Path                  | Holds                                                                                                                                                          | Volume?                                                              |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `/app/server/uploads` | Uploaded images and files, served under `/uploads/`.                                                                                                           | Yes, unless S3.                                                      |
| `/app/server/data`    | `private-media/`: uploaded font variants, which the database refers to by key and the app serves itself. `deck-thumbs/`: a thumbnail cache, rebuilt on demand. | Yes, unless S3: without it, uploaded fonts vanish at every redeploy. |

With S3 both uploads and font variants live in the bucket (`uploads/*` and `private/*`), so only the thumbnail cache stays on disk and it needs no volume.

## What a deploy costs in disk

The image keeps what changes rarely apart from what changes often, so a redeploy of a code change stores one small layer. Measured on arm64 at v1.108.0, in uncompressed bytes:

| Layer                      | Size   | New when                                                                            |
| -------------------------- | ------ | ----------------------------------------------------------------------------------- |
| Chromium and system fonts  | 872 MB | The base image or the `apk` line changes, or the build cache was cleared.           |
| `node_modules`             | 130 MB | A dependency or the lockfile changes; a new release number alone does not count.    |
| Curated Google Fonts       | 8 MB   | The font lock or the downloader changes, or a fork's `custom/fonts.js` or its lock. |
| App code and render bundle | 31 MB  | Every code change.                                                                  |

Layers stack in that order, so a change in one also stores the ones below it in the table again. The reuse lives in the build cache: a platform that clears the cache on every deploy pays for all of it each time. Prune by age or size instead.

Chromium stays the full package. Alpine's `chromium-headless-shell` pulls in the same GTK, Mesa and LLVM libraries, so it saves 95 of 840 MiB, once per host rather than per deploy, and it is a different browser build than the one the exports are checked against.

## Coolify

The two production instances we run are on Coolify. In the project:

1. **Database.** Add a PostgreSQL resource (16 is fine). Copy its **internal** connection URL; the app reaches it over Coolify's network by service name.
2. **Application.** Add a resource from the Git repository: the **GitHub App** for a private fork (it also gives you deploy-on-push), or a **deploy key** for a plain SSH clone. Build pack: **Dockerfile**. Ports exposed: `4177`.
3. **Domain.** Set the domain on the application (`https://slides.example.com`); Coolify's proxy fetches the certificate and forwards to port 4177.
4. **Environment.** Paste the block from `npm run setup -- --profile production` into the environment variables (Coolify accepts a whole `.env` at once), with `DATABASE_URL` = the internal URL from step 1 and `DATABASE_SSL=false`.
5. **Storage.** Add two persistent volumes, with destination paths `/app/server/uploads` and `/app/server/data` (skip both with S3). A volume Coolify creates takes the image's owner and is writable as is; if you bind a host directory instead, `chown 1000:1000` it on the host.
6. **Deploy**, wait for the container to turn healthy (the image's own `HEALTHCHECK`, or Coolify's own check when health checks are enabled on the application; either is fine), then open the application's **Terminal** and run `node scripts/doctor.js`.
7. **Auto deploy.** With the GitHub App, enable automatic deployment on push to the branch you deploy. A fork usually deploys a release tag rather than `main`: see [fork-setup.md](../reference/fork-setup.md).

**Publishing needs a renderer runner.** It is optional and lives outside the container: a Linux service, as a systemd service on the same host, reached through a bind-mounted socket and `RENDERER_RUNNER_SOCKET`. Without it the rest of the app works, but nobody can publish a deck (the Share dialog says so) and links to earlier published versions do not open. Installing it changes the container's user and group: [renderer-runner.md](renderer-runner.md) § Production installation on a Coolify host.

Back-ups of that database: [backup-restore.md](backup-restore.md) § Coolify.

## Other platforms

The contract above is all a platform needs; each names the same things in its own words. Railway, Render and Fly each build a `Dockerfile`, take `4177` as the internal port, and offer a managed PostgreSQL plus persistent volumes or disks to mount at `/app/server/uploads` and `/app/server/data`. Where the platform has no volumes, use S3. Whatever the platform, the last step is the same: the doctor in the running container.
