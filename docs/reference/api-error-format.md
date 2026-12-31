# Internal API error format

The internal `/api/*` routes return errors in one canonical envelope:

```json
{
  "ok": false,
  "error": "<machine_code>",
  "message": "<human text>",
  "details": {}
}
```

- **`ok: false`** — mirrors the `{ ok: true, … }` shape success responses use, so a
  client can discriminate on `ok` as well as on the HTTP status.
- **`error`** — a stable, snake_case **machine code**. This is the field clients
  branch on (never string-match the human text). Codes are lowercase
  (`rate_limited`, `not_found`, `invalid_password`, `forbidden`, …). One code
  per meaning: the 403 code is `forbidden` (`permission_denied` was folded into
  it, A7.19-C7g).
- **`message`** — optional human-readable text for display. Safe to show a user;
  never contains stack traces or internal detail (500s stay generic).
- **`details`** — optional structured extra, omitted when absent. **Its shape
  is decided by the code** (D78): `error` is the discriminator and `details`
  the payload that code carries, so the envelope is a tagged union, not an
  open bag. `details` is always a flat object, never a string or an array,
  and never carries the sentence of the error — that is what `message` is
  for. One register names the permitted keys per code; a code outside it
  sends no `details` at all.

  The **location shape** is what every storage refusal carries (any code in
  `server/storage/reasons.js`, via `storageError()`):

  | Key         | Meaning                                                                                                                                                         |
  | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `field`     | _Which_ input was bad. The standing case: a storage `invalid` says it here rather than in the code: the old `invalid_*` spellings were collapsed into it (D48). |
  | `index`     | Where in a list-valued `field` (0-based). Present only when the storage layer inspected the list entry by entry.                                                |
  | `itemIndex` | Where inside that entry, for a nested list (an `items` field's `itemFields`).                                                                                   |
  | `reason`    | A snake_case sub-code for the problem at that location, for a client that wants to translate. `message` still carries the English sentence.                     |

  Anything a storage result carries beyond these keys (a `where` label used
  to build the sentence) stays server-side. Client side, the location drives
  the inline refusal — see [`feedback-surfaces.md`](feedback-surfaces.md)
  § The envelope, mirrored.

  The **payload shapes**, one per code — the register is
  [`server/utils/error-details.js`](../../server/utils/error-details.js), and
  this table is its prose. A domain object rides under the name it has on the
  success body (`lock`, `report`, `holder`); loose facts ride flat. The keys
  are **permitted, not required** — a code sends the subset it has:

  | Code                         | Status | `details`                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
  | ---------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `bad_request`                | 400    | `{ errors }` when strict slide validation finds multiple field errors (`errors` is an array of strings).                                                                                                                                                                                                                                                                                                                                                                           |
  | `translation_partial`        | 502    | `{ completedBatches, totalBatches, retryable }` — completed slide groups were saved; repeat with `fillMissing: true` to fill the remaining text.                                                                                                                                                                                                                                                                                                                                   |
  | `current_password_incorrect` | 400    | `{ field }` — always `currentPassword`: the change-password form marks that input (B674).                                                                                                                                                                                                                                                                                                                                                                                          |
  | `invalid`                    | 400    | `{ field, index?, itemIndex?, reason?, use?, slideId?, lang?, errors? }` — a storage reason, so it carries the location keys; a declared slide-field refusal also names `slideId`, optional version `lang`, and that field’s `errors`, and on a new deck (create, JSON or `.deck` import) the slide's position as `index`; `use` is added when the refused field is a retired spelling and names the field to send instead (`themeId` → `theme`, `language` → `lang`; B446, B521). |
  | `unknown_field`              | 400    | `{ field, errors, slideId?, lang?, index? }` — a content key the slide's type does not declare (D359): the key, the refusal sentence, and the same slide location a declared-field `invalid` names (B863). A custom-type copy refused inside the content transaction names only `field`.                                                                                                                                                                                           |
  | `held`                       | 409    | `{ lock }` — the competing slide lock, as the acquire/list bodies name it.                                                                                                                                                                                                                                                                                                                                                                                                         |
  | `conflict`                   | 409    | `{ id, revision, modified, updatedBy, conflictingSlides? }` — the server copy the stale `If-Match` lost against, `updatedBy` its last writer as a display pair (`null` when none is recorded); `conflictingSlides` names the slides the slide-level merge could not reconcile. One builder: `revisionConflict()` (B217).                                                                                                                                                           |
  | `locked`                     | 423    | `{ slideId, lockKind, holder? }` — which slide, author or concurrent lock, who holds it (named, not addressed; D22).                                                                                                                                                                                                                                                                                                                                                               |
  | `conversion_failed`          | 422    | `{ report }` — the same conversion report the 201 body and the SSE stream carry.                                                                                                                                                                                                                                                                                                                                                                                                   |
  | `maintenance`                | 503    | `{ active, reason, retryAfter }` — the same object `GET /api/maintenance` returns.                                                                                                                                                                                                                                                                                                                                                                                                 |
  | `sandbox_quota_exceeded`     | 429    | `{ resource, limit, used }` with `resource` `decks` or `bytes`.                                                                                                                                                                                                                                                                                                                                                                                                                    |
  | `ai_quota_exceeded`          | 429    | `{ limit, used, retryAfter }` — the installation's daily ceiling on model calls (`AI_DAILY_CALL_LIMIT`, DY-844): the ceiling, today's calls, and seconds until the UTC day turns.                                                                                                                                                                                                                                                                                                  |
  | `in_use`                     | 409    | `{ usage }` — what still uses the custom slide type a delete refused for: `{ slides, decks, libraryItems, versions }`. `DELETE /api/custom-slide-types/:id?force=true` is the explicit second step (B414).                                                                                                                                                                                                                                                                         |
  | `field_in_use`               | 409    | `{ usage }` — the removed fields a custom slide type update refused for and where stored content still carries them: `{ fields, slides, decks, libraryItems, versions, comments }`. `PUT /api/custom-slide-types/:id?force=true` is the explicit second step, which strips them in the same transaction (B849).                                                                                                                                                                    |
  | `bad_gateway`                | 502    | `{ field, errors, slideId? }` when a model answered a slide the field validation refuses, on editor `convert-slide` and v1 `append-slides`. Any other failing model sends no `details`.                                                                                                                                                                                                                                                                                            |
  | `unsupported_conversion`     | 400    | `{ from, to, convertible }` — a slide-type change no conversion is declared for: the refused pair and the types the source does convert to (B624).                                                                                                                                                                                                                                                                                                                                 |
  | `missing_alt`                | 422    | `{ lang, slideIndex, slideId, field, itemIndex?, itemField?, count }` — the first picture a publish refused for having no alt text (D137): its language version (`null` without versions), its slide, its field and, inside an item, which item and sub-field; `count` is how many pictures in the deck need one.                                                                                                                                                                  |
  | `incomplete_slides`          | 422    | `{ slides }` — the 1-based numbers of the slides a publish refused for an empty essential picture (B590): the published page would leave them out. See [incomplete-slides.md](incomplete-slides.md).                                                                                                                                                                                                                                                                               |

  The register is **enforced**, at the two emission points that know the code:
  `jsonError()` and `AppError.toJSON()` both call `assertErrorDetails()` before
  `details` goes on the wire. An unregistered code, an unregistered key, a
  string or an array **throws outside production** and is let through unchanged
  in production — the same posture `getErrorStatus` takes (B104), because a
  contract slip made in development must never turn a running instance's 4xx
  into a 500. Pinned by `tests/api-error-envelope.test.js`.

This unified one envelope that used to have two shapes living side by side: prose
in `error` (from the `http.js` helpers) versus `{ ok:false, error:'code' }` (from
routes that echoed a storage `reason`).

## Producing it (server)

Always go through the shared surface — do not hand-roll `serveJson(res, status, { error })`:

| Helper (`server/utils/http.js`)     | Status | Code                                |
| ----------------------------------- | ------ | ----------------------------------- |
| `badRequest(res, msg)`              | 400    | `bad_request`                       |
| `unauthorized(res, msg)`            | 401    | `unauthorized`                      |
| `forbidden(res, msg)`               | 403    | `forbidden`                         |
| `notFound(res, msg)`                | 404    | `not_found`                         |
| `payloadTooLarge(res, msg)`         | 413    | `payload_too_large`                 |
| `rateLimited(res, retryAfter, msg)` | 429    | `rate_limited` (sets `Retry-After`) |
| `serverError(res, msg)`             | 500    | `internal_error`                    |
| `methodNotAllowed(res, allowed)`    | 405    | `method_not_allowed` (sets `Allow`) |

### 401 versus 403: who you are, versus what you may do

One rule, no exceptions (D68):

- **401 `unauthorized`** — there is no valid identity. No session cookie, an
  expired or unparseable one, a session that resolves to no user, a missing or
  invalid API key, wrong credentials on a login. The fix is to authenticate.
- **403 `forbidden`** — the identity is fine, the permission is not. Every
  `canRead…` / `canWrite…` / `canManage…` / `isAdmin` / `isOrganizationAdmin`
  refusal, every role and collaborator-ladder refusal, and a feature that is
  switched off for this instance. Authenticating again changes nothing.

Concretely: an authorization guard that asks _"may this caller do X?"_ answers
`forbidden(res)`, never `unauthorized(res)`. The single login gate in
`server/routes/api/index.js` answers 401 for anyone with no identity, so every
guard below it is judging a caller who is already identified. Only the routes
mounted _above_ that gate (login, password reset, magic link, SSO, and the
public audience endpoints) produce a 401 of their own.

The same split holds on the other two surfaces. The public `/api/v1` layer
sends 401 only for a missing/invalid API key and 403 for a key that lacks the
permission or the deck. MCP over SSE sends HTTP 401 only when the bearer key
does not validate and 403 when a session belongs to a different key owner;
per-deck refusals there are JSON-RPC tool errors, not HTTP statuses.

For a storage `reason` code, use **`storageError(res, result, message?)`** — it
reads `result.reason` for the code and the status, puts an optional
`result.field` on the wire as `details.field`, and, when the result carries a
located `fieldProblem` (a finding of
[`shared/slide-types/field-definitions.js`](../../shared/slide-types/field-definitions.js),
`{ code, index, itemIndex, … }`), adds those three as `details.index` /
`details.itemIndex` / `details.reason` (null indexes are omitted;
`tests/storage-error-details.test.js`). The finding's `code` travels as
`details.reason` because the envelope already spends `code` on the storage
reason. Spreading the result by hand
(`jsonError(res, getErrorStatus(result.reason), result.reason)`) drops all of
that, so `tests/storage-reason-vocabulary.test.js` refuses that form under
`server/routes/**`.
A service in `server/services/` answers no response of its own: it throws the same result through **`throwStorageFailure(result, message?)`** in `server/utils/errors.js` (D254), which reads the register the same way and carries `details.field` the same way, as an `AppError`; the contract's own error handler (`withErrorHandler`, `withV1ErrorHandler`, the MCP `toolError`) renders it, so no adapter translates a reason a second time.
`getErrorStatus` reads the closed `REASONS` register in
[`server/storage/reasons.js`](../../server/storage/reasons.js), which states one
status and one `kind` (`'caller'` 4xx / `'ours'` 5xx) per code. It takes **no**
second argument: an unknown reason is a hole in our vocabulary, not a malformed
request, so it throws outside production and answers 500 in production —
`getErrorStatus(reason, 500)` is the retired form, and the same test refuses it
(B104).
Thrown `AppError`s serialize via `toJSON()` into the same envelope (the code
defaults from the HTTP status, see `codeForStatus`); the top-level handler and
`withErrorHandler` emit it too.

### How long an error may be, and what is logged

A refusal often quotes what it refuses (`Unknown slide type: …`), so the caller
would decide how long the answer and the log line are, up to the request-body
cap. One bound covers both:

- **The answer**: `message`, and every string inside `details`, is at most
  `MAX_ERROR_TEXT` (2000) characters. A longer one is cut in the middle and says
  how many characters were left out. The emitters do this (`jsonError()`,
  `AppError.toJSON()`, `errorToResponse()`, `sendV1Error()`, `sseError()`, the
  MCP `toolError`), so code that throws may quote freely. Keys, codes, statuses
  and list lengths do not change. Source:
  [`server/utils/error-bounds.js`](../../server/utils/error-bounds.js).
- **The log**: a catch-all logs through `logFailure()`
  ([`server/utils/log-failure.js`](../../server/utils/log-failure.js)), never
  the caught error directly. Below 500 that is one bounded line with status,
  code and sentence, line breaks removed and no stack; from 500 up it is the
  whole error with its stack.

Pinned by `tests/refusal-bounds.test.js`, and through the real v1 router by
`tests/public-api-v1-uploads.test.js`.

## Consuming it (client)

`api()` (`client/lib/api.js`) is the single choke point. On a non-2xx JSON body it
throws an `Error` with:

- **`err.code`** — the machine code (`obj.error`). Branch on this.
- **`err.message`** — human text (`obj.message`, falling back to `error` for the
  prose stragglers).
  Safe to surface in a toast.
- **`err.statusCode`** — the HTTP status.
- **`err.details`** — structured detail, if any; its shape follows `err.code`
  (the location keys for a storage refusal, a payload for the registered
  codes — see above).

```js
try {
  await api('/api/share/abc/verify', { method: 'POST', body: { password } });
} catch (err) {
  if (err.code === 'invalid_password')
    passwordError.show(err.message, { control });
  else toast.error(err);
}
```

Which carrier an error belongs in — inline beside the control, a toast, a
persistent chip — is not a per-call-site choice: the kind of event decides.
The rules, the inline helper (`createInlineError()`), and the focus/ARIA
contract are in [`feedback-surfaces.md`](feedback-surfaces.md).

## SSE error events

Streaming routes (`text/event-stream`) do **not** use this envelope. An error on
an already-open stream is a named event, so its payload is:

```json
{ "message": "<human text>" }
```

- **No `ok`** — the `event: error` line is the discriminator. Repeating it in the
  payload duplicates the routing the client already dispatches on
  (`client/lib/net/sse.js`).
- **No `error` key** — on the HTTP side `error` means "machine code", and no SSE
  consumer branches on a cause today. Putting prose there is the exact habit the
  envelope work removed. `message` is also already what `status` events use for
  human text, so the two event kinds now read the same.
- **Endpoint-specific extras** ride alongside (`report` on the convert and Notion
  import streams).

If a client ever does need to branch on the cause, add
`error: '<snake_case_code>'` next to `message`, with the same meaning it has
here. That upgrade is additive; it never renames a field a client reads. The
export streams (`/api/presentations/:id/export/<fmt>/stream`) already carry it
(`export_failed`, or the refusal's own code), though no client branches on it
yet.

## Failed background jobs

`GET /api/jobs/:id` answers 200 for a job that failed: reading the status
succeeded, the work did not. So it is not the envelope either, and it carries
the one field that means display text:

```json
{ "id": "heavy-7", "state": "failed", "message": "Presentation not found" }
```

- **No `error` key** — nothing branches on a cause here, and `error` would
  claim the envelope's meaning (machine code) for text. This is where the job's
  raw `failedReason` used to go: the message of whatever the worker threw
  (`Unknown export type: …`, an `ENOENT` carrying a server path), untranslated
  and written for nobody (B646).
- **`message` is present only when the failure left a sentence**, decided by
  the predicate every contract uses: `isInternalFailure()`. An `AppError` was
  written for the caller whatever its status, so its sentence travels; any
  other throw is ours and the job says nothing, the way a 500 stays generic.
  The surface then uses its own wording (the export panel's "Export failed.
  Please try again.").
- The rule and the recording that carries it from worker to route live in
  [`server/jobs/queue/job-failure.js`](../../server/jobs/queue/job-failure.js);
  pinned by `tests/job-failure-message.test.js`. The raw reason stays
  server-side, in the worker's failure log and the queue's own record.

## MCP tool errors

A refused or failed MCP tool call is a successful JSON-RPC response with
`isError: true` (see § 401 versus 403), rendered in one place: `toolError` in
`server/mcp/protocol.js`. Its single text item starts with the human line
`Error: <message>`. When the tool threw an `AppError` (a service refusal, a
`throwStorageFailure`), the v1 envelope follows on the next lines as JSON, so an
agent reads the same machine code and the same `details` a v1 caller gets:

```text
Error: Invalid slide data
{
  "error": "bad_request",
  "message": "Invalid slide data",
  "details": { "errors": ["Slide.content.title is required"] }
}
```

A policy refusal (permission, quota, maintenance) carries the human line only.
An unexpected failure (a plain `Error`, or a 5xx that is not an `AppError`) is
logged and answered as `Error: Internal server error`, the rule
`withV1ErrorHandler` follows too: both ask `isInternalFailure()` in
`server/utils/errors.js`. A tool that means its sentence for the caller throws
an `AppError` with the fitting status. Pinned by
`tests/mcp/mcp-tool-error-details.test.js` (B621, B624).

## Scope

- The public **`/api/v1/*`** surface keeps its own openapi-documented error schema
  (`{ error, message?, details? }`, see `docs/openapi.yaml`) and is **not** part of
  this envelope. It carries the _same_ snake_case machine-code vocabulary in
  `error`, minus this envelope's `ok:false` discriminator (the HTTP status is the
  public surface's discriminator). Produced through `sendV1Error`/`apiError` and
  the `withV1ErrorHandler` wrap in
  `server/routes/public-api/v1/middleware.js`, which once spoke three shapes and
  now speaks this one (B61). Don't change it here. The wrap is the one v1
  error renderer (B619): no sub-handler catches a throw to answer it itself.
  It follows `withErrorHandler`'s rule: an `AppError` keeps its sentence, code
  and details at any status (a failing model is a 502 `bad_gateway` that says
  so), any other throw from 500 up answers "Internal server error", and every
  answer carries the key's rate-limit headers.
- Enforced/covered by `tests/api-error-envelope.test.js`.
- Internal API routes use `withErrorHandler` and the canonical helpers. The envelope guard also covers static routes and MCP transport HTTP errors; JSON-RPC responses keep their protocol-defined shape.

## MCP transport HTTP errors

The MCP GET and DELETE endpoints and unsupported HTTP methods use the same canonical envelope through `jsonError()`, with status-derived machine codes (`unauthorized`, `bad_request`, `not_found`, `method_not_allowed`; authentication service failures on GET use `unavailable`). POST JSON-RPC errors retain their protocol-defined `jsonrpc`, `id` and `error: { code, message }` shape.

The top-level HTTP handler preserves an `AppError`'s code, safe message and registered details through `errorToResponse()`. Unexpected 5xx errors return `internal_error` and `Internal server error`, without raw error messages or details. Plain errors with an explicit sub-500 status use the status-derived code and their intended display message.
