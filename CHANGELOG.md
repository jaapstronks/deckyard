# Changelog

Notable changes to Deckyard. The format follows
[Keep a Changelog](https://keepachangelog.com/); given the project's pace,
entries are grouped per release rather than exhaustively listed.

## [1.114.1](https://github.com/jaapstronks/deckyard/compare/v1.114.0...v1.114.1) (2026-12-31)


### Fixed

* keep the notification panel on screen on a phone held sideways (DY-955) ([#2112](https://github.com/jaapstronks/deckyard/issues/2112)) ([57cf838](https://github.com/jaapstronks/deckyard/commit/57cf8386e6d9656311924abbfba9a7c29fbc4f1f))
* keep the notification panel on screen on an older iPhone (DY-951) ([#2108](https://github.com/jaapstronks/deckyard/issues/2108)) ([82d1c33](https://github.com/jaapstronks/deckyard/commit/82d1c33e26927b99cc4627f954c4ac0474a156ca))
* let the notification panel grow with enlarged text ([#2113](https://github.com/jaapstronks/deckyard/issues/2113)) ([6c42c19](https://github.com/jaapstronks/deckyard/commit/6c42c1988374e5ea0f5cf7e7270812ee843aaa28))
* show the whole notification panel on a phone (DY-954) ([#2111](https://github.com/jaapstronks/deckyard/issues/2111)) ([6edb46b](https://github.com/jaapstronks/deckyard/commit/6edb46bf0ebea28c802df0db0ee16658ef38c9bd))

## [1.114.0](https://github.com/jaapstronks/deckyard/compare/v1.113.0...v1.114.0) (2026-12-31)


### ⚠ BREAKING CHANGES

* a renderer runner host needs a fresh installation from this release (new crun, units and runnerId); an installed runner keeps working until then.

### Fixed

* a deck saved just now reads "just now" on a slow clock (DY-938) ([#2097](https://github.com/jaapstronks/deckyard/issues/2097)) ([1f69d6d](https://github.com/jaapstronks/deckyard/commit/1f69d6d085453629f05486a0d5cd44f8e180a6b0))
* an issued share link can no longer be changed (DY-918) ([#2088](https://github.com/jaapstronks/deckyard/issues/2088)) ([f2296df](https://github.com/jaapstronks/deckyard/commit/f2296dfd73669e83c05f8025c6d13c8de979f4e4))
* bullets stay visible on a theme background in the accent colour (DY-933) ([#2090](https://github.com/jaapstronks/deckyard/issues/2090)) ([66a2295](https://github.com/jaapstronks/deckyard/commit/66a2295aa920cc475d833773b7938cef04fe6b67))
* dates read as words, in the form the screen asks for (DY-932) ([#2091](https://github.com/jaapstronks/deckyard/issues/2091)) ([528a118](https://github.com/jaapstronks/deckyard/commit/528a11899524b27d05e87e9c3d6d655e132cda28))
* keep every runner load path inside the installation (DY-892) ([#2092](https://github.com/jaapstronks/deckyard/issues/2092)) ([0fa4c54](https://github.com/jaapstronks/deckyard/commit/0fa4c54565c320b00e79ea30c7cbab7182901b94))
* keep line breaks in confirm and prompt messages (DY-945) ([#2100](https://github.com/jaapstronks/deckyard/issues/2100)) ([63d7a6f](https://github.com/jaapstronks/deckyard/commit/63d7a6f75192d7de92a91e116c8f7bcbb2295ce3))
* keep search and bell apart on Home with large text (DY-944) ([#2099](https://github.com/jaapstronks/deckyard/issues/2099)) ([f9df78d](https://github.com/jaapstronks/deckyard/commit/f9df78dd093025fd4e1de2887144389d5a386667))
* keep search off the logo on Home with large text (DY-947) ([#2104](https://github.com/jaapstronks/deckyard/issues/2104)) ([4acb8fb](https://github.com/jaapstronks/deckyard/commit/4acb8fbc9d4283bb5317dc32bdac91d07ea21c98))
* keep the editor's top bar on screen on an iPad (DY-950) ([#2106](https://github.com/jaapstronks/deckyard/issues/2106)) ([0e5f671](https://github.com/jaapstronks/deckyard/commit/0e5f671b23ac18048da0c05b358f0f0b1060f972))
* keep the editor's top bar on screen with large text (DY-949) ([#2105](https://github.com/jaapstronks/deckyard/issues/2105)) ([6f7cf9b](https://github.com/jaapstronks/deckyard/commit/6f7cf9b59942533f331ab6e82cc41f4139f7515c))
* keep the Home top bar on one row on a phone (DY-940) ([#2095](https://github.com/jaapstronks/deckyard/issues/2095)) ([60ce063](https://github.com/jaapstronks/deckyard/commit/60ce063a0e118b31b38d5f5e485bfa59780cde20))
* keep the top bar menus on screen with large text (DY-946) ([#2102](https://github.com/jaapstronks/deckyard/issues/2102)) ([4ce1456](https://github.com/jaapstronks/deckyard/commit/4ce145602ff3dde5aebc6848470c907a29d14a05))
* matrix cells read on every slide background (DY-934) ([#2093](https://github.com/jaapstronks/deckyard/issues/2093)) ([6e7e6f6](https://github.com/jaapstronks/deckyard/commit/6e7e6f60b9c8e502a10041439f4ed63ace3cfb2a))
* the weekly digest writes its dates in the reader's language (DY-935) ([#2094](https://github.com/jaapstronks/deckyard/issues/2094)) ([29d3b73](https://github.com/jaapstronks/deckyard/commit/29d3b73236e4296b4d6f1db4b7ae8c7a842158fc))
* views per day and API usage name the stored day (DY-937) ([#2096](https://github.com/jaapstronks/deckyard/issues/2096)) ([ad648c1](https://github.com/jaapstronks/deckyard/commit/ad648c102215e3045443057f48dac10bd400eb36))


### Changed

* release the runner load paths as a beta minor ([05565e5](https://github.com/jaapstronks/deckyard/commit/05565e5d64a2960c48258fe695cb6b1d1d0cf279))

## [1.113.0](https://github.com/jaapstronks/deckyard/compare/v1.112.1...v1.113.0) (2026-12-24)


### Added

* upload an image through the public API (DY-916) ([#2086](https://github.com/jaapstronks/deckyard/issues/2086)) ([430a47c](https://github.com/jaapstronks/deckyard/commit/430a47c563f6294c02eefb4613841fd09ace2198))

## [1.112.1](https://github.com/jaapstronks/deckyard/compare/v1.112.0...v1.112.1) (2026-12-24)


### Fixed

* publishing refuses where no renderer runner is configured (DY-911) ([#2082](https://github.com/jaapstronks/deckyard/issues/2082)) ([2bf534b](https://github.com/jaapstronks/deckyard/commit/2bf534bae799a797a6edb92cbb84ccd7734e5273))
* the sign-in screens follow the browser language (DY-906) ([#2083](https://github.com/jaapstronks/deckyard/issues/2083)) ([f2d99a0](https://github.com/jaapstronks/deckyard/commit/f2d99a0a1fb9461ea24278c96fb4f539d610639d))


### Security

* a client that never reads cannot exhaust the collab server (DY-922) ([#2081](https://github.com/jaapstronks/deckyard/issues/2081)) ([3e5810b](https://github.com/jaapstronks/deckyard/commit/3e5810b9e83cc81555eb415a223a880048c8b0c9))

## [1.112.0](https://github.com/jaapstronks/deckyard/compare/v1.111.0...v1.112.0) (2026-12-23)


### ⚠ BREAKING CHANGES

* MCP refuses three values it accepted before: an empty `label` and an `expiresAt` in the past on `create_share_link`, and an empty `message` on `revoke_share_link` and `remove_collaborator`. A client that sent `""` for "not set" has to leave the field out. No stored data, environment variable or existing public API endpoint changes.

### Added

* share presentations through the public API (DY-901) ([#2077](https://github.com/jaapstronks/deckyard/issues/2077)) ([c02b361](https://github.com/jaapstronks/deckyard/commit/c02b361894b89dca3bdca94d509c441b3f94ca5a))


### Fixed

* an absent sharing setting is left out, null is refused (DY-917) ([#2079](https://github.com/jaapstronks/deckyard/issues/2079)) ([3d8dad8](https://github.com/jaapstronks/deckyard/commit/3d8dad8399f2a9c2ad012e40424b2b626cf0a708))
* an empty text is not a sharing setting left out (DY-919) ([#2080](https://github.com/jaapstronks/deckyard/issues/2080)) ([1dd70fd](https://github.com/jaapstronks/deckyard/commit/1dd70fd43d8b7e09a59f95335e1244d9ba088fdd))

## [1.111.0](https://github.com/jaapstronks/deckyard/compare/v1.110.0...v1.111.0) (2026-12-23)


### ⚠ BREAKING CHANGES

* an API key whose owner address has no account on the instance no longer works at all: every request to the public API and MCP answers 401 `unauthorized` and names the reason. That is a key made with `scripts/create-api-key.js` for an address without a user, and every key on an installation with authentication off where no user was added. Create a user with that address under Settings, Users, or issue the key for an existing user. On a multi-organization instance the owner must also be a current member of the key's organization. Deleting a user revokes that user's keys.

### Security

* an API key stops when its owner may no longer act (DY-912) ([#2075](https://github.com/jaapstronks/deckyard/issues/2075)) ([767a8f5](https://github.com/jaapstronks/deckyard/commit/767a8f59742e4b68ea46886756141473de53d9bc))


### Changed

* release the key owner boundary as a beta minor ([3cc2fd5](https://github.com/jaapstronks/deckyard/commit/3cc2fd52ec3cedb7eea3d407a5f0b92386315eaf))

## [1.110.0](https://github.com/jaapstronks/deckyard/compare/v1.109.0...v1.110.0) (2026-12-23)


### ⚠ BREAKING CHANGES

* an API key whose owner address has no account on the instance can no longer create or duplicate a deck over MCP or the public API; the call answers 403 `forbidden`. That is a key made with `scripts/create-api-key.js` for an address that never signed in, and every key on an installation with authentication off. Create a user with that address (the user administration works with authentication off as well) or issue the key for an existing user. On a multi-organization instance the owner must also be a current member of the key's organization. A fork that derives the acting user per request is refused the same way for a user without an account.

### Security

* a new deck needs an owner who can open it (DY-898) ([#2073](https://github.com/jaapstronks/deckyard/issues/2073)) ([66f5996](https://github.com/jaapstronks/deckyard/commit/66f5996ae4d3b90b576df1b44f72bb9edc6d0b7c))


### Changed

* release the deck owner rule as a beta minor ([f8a2f0d](https://github.com/jaapstronks/deckyard/commit/f8a2f0d70663c9095bc33d87d51f32659d99aaf1))

## [1.109.0](https://github.com/jaapstronks/deckyard/compare/v1.108.0...v1.109.0) (2026-12-23)


### ⚠ BREAKING CHANGES

* The Docker image no longer runs `postinstall`. A fork that added its own step there has to add it to the new `vendor:all` script in package.json, which both `postinstall` and the image run. The Dockerfile needs BuildKit, the default builder since Docker 23; the classic builder cannot build it. A checkout installed with `npm install` or `npm ci` behaves as before, and no stored data, API or environment variable changes.

### Changed

* **docker:** keep packages and fonts out of the layer a code change rewrites ([#2069](https://github.com/jaapstronks/deckyard/issues/2069)) ([c12e1f1](https://github.com/jaapstronks/deckyard/commit/c12e1f151452eca424e759aea7cc2c5633f6b36e))
* release the Docker layer split as a beta minor ([c5945df](https://github.com/jaapstronks/deckyard/commit/c5945df8bf7d96afbd274fd54d64449bca6ee57b))

## [1.108.0](https://github.com/jaapstronks/deckyard/compare/v1.107.1...v1.108.0) (2026-12-22)


### Added

* add a compact ruled style to the table slide ([#2064](https://github.com/jaapstronks/deckyard/issues/2064)) ([e8ccbc8](https://github.com/jaapstronks/deckyard/commit/e8ccbc8f502d2681c0732318b0515ffb68aa95b3))
* serve the slide PDF as a file on the public API ([#2065](https://github.com/jaapstronks/deckyard/issues/2065)) ([fa8a564](https://github.com/jaapstronks/deckyard/commit/fa8a564536c980b70a51b9c444426ac6300d015c))


### Fixed

* read only real currency codes and no year-month as a figure in table cells ([#2067](https://github.com/jaapstronks/deckyard/issues/2067)) ([08cc749](https://github.com/jaapstronks/deckyard/commit/08cc749f6e068e991c8e01d5b1577c68768cbe11))

## [1.107.1](https://github.com/jaapstronks/deckyard/compare/v1.107.0...v1.107.1) (2026-12-17)


### Fixed

* export the renderer bundle from a never-started container and drop the stray bullmq lock entry ([#2062](https://github.com/jaapstronks/deckyard/issues/2062)) ([275645e](https://github.com/jaapstronks/deckyard/commit/275645e6038f3975a88f16e7b2a78bde9fc1973d))

## [1.107.0](https://github.com/jaapstronks/deckyard/compare/v1.106.0...v1.107.0) (2026-12-09)


### ⚠ BREAKING CHANGES

* a renderer runner host needs a fresh installation from this release: new runnerId, build.json schema 2, and the `build` command takes the runtime directory instead of the crun path. The wire contract, host.js and the webapp are unchanged.

### Fixed

* enforce slide field limits on machine translations ([#2052](https://github.com/jaapstronks/deckyard/issues/2052)) ([9c64524](https://github.com/jaapstronks/deckyard/commit/9c645241a6e13292cf5e7d9976d42edbc4047fd7))
* run the renderer runner on its own pinned libc ([#2054](https://github.com/jaapstronks/deckyard/issues/2054)) ([c519ad5](https://github.com/jaapstronks/deckyard/commit/c519ad5717ad91278d50feff34c37ba12ffa1882))


### Changed

* record the 1.107.0 beta version for the runner libc change ([236335d](https://github.com/jaapstronks/deckyard/commit/236335de4eaac74f7147dd29db2e2bf01da28e8d))

## [1.106.0](https://github.com/jaapstronks/deckyard/compare/v1.105.1...v1.106.0) (2026-12-08)


### Added

* manage collaborators and share links through MCP ([#2049](https://github.com/jaapstronks/deckyard/issues/2049)) ([026cea9](https://github.com/jaapstronks/deckyard/commit/026cea96b8c170ae3a49e2a98638fe784b7e5a72))


### Fixed

* count translated slide fields with the organization registry ([#2051](https://github.com/jaapstronks/deckyard/issues/2051)) ([52c2acd](https://github.com/jaapstronks/deckyard/commit/52c2acdfb5e2d2303277e4d6b1f3b133b9a6fc42))

## [1.105.1](https://github.com/jaapstronks/deckyard/compare/v1.105.0...v1.105.1) (2026-12-08)


### Fixed

* dispatch only complete SSE frames (DY-886) ([#2047](https://github.com/jaapstronks/deckyard/issues/2047)) ([0619f3c](https://github.com/jaapstronks/deckyard/commit/0619f3cbc87259a5401c871f92a0d7ad343dc020))
* document the public API AI quota response (DY-887) ([#2048](https://github.com/jaapstronks/deckyard/issues/2048)) ([83f889e](https://github.com/jaapstronks/deckyard/commit/83f889e6fc50661e4a04ffd776ef7cb61d442675))
* prune presentation versions atomically (DY-885) ([#2045](https://github.com/jaapstronks/deckyard/issues/2045)) ([dc988c3](https://github.com/jaapstronks/deckyard/commit/dc988c348964a9fe388b73b9bcc129c03236f79e))


### Security

* a translation loads nothing its source did not (DY-868) ([#2020](https://github.com/jaapstronks/deckyard/issues/2020)) ([60e06b3](https://github.com/jaapstronks/deckyard/commit/60e06b37a9f421f18bc58e625027cc34a3772109))
* the slide sanitizer drops what sits inside a select (DY-867) ([#2021](https://github.com/jaapstronks/deckyard/issues/2021)) ([459c318](https://github.com/jaapstronks/deckyard/commit/459c3185812f0670485ae0b4a615aa23933ebced))

## [1.105.0](https://github.com/jaapstronks/deckyard/compare/v1.104.1...v1.105.0) (2026-12-08)


### Added

* builds can be switched on and off while presenting (DY-881) ([#2035](https://github.com/jaapstronks/deckyard/issues/2035)) ([f3efd74](https://github.com/jaapstronks/deckyard/commit/f3efd74b559de5d1091bf25689c8beb586c45293))


### Fixed

* a clicked presenter control hands focus back to the deck (DY-882) ([#2036](https://github.com/jaapstronks/deckyard/issues/2036)) ([95a92b2](https://github.com/jaapstronks/deckyard/commit/95a92b29ecefb55bcb6d341cda081b62132f0bc7))
* capture browsers start with spellcheck off (DY-878) ([#2037](https://github.com/jaapstronks/deckyard/issues/2037)) ([4d7536a](https://github.com/jaapstronks/deckyard/commit/4d7536aaa0b30600484a9c21a8986a82b15beaf3))
* inviting a colleague gives edit by default, and the button names the role (DY-876) ([#2032](https://github.com/jaapstronks/deckyard/issues/2032)) ([7155cbc](https://github.com/jaapstronks/deckyard/commit/7155cbc255588c273fec0b171713c1f97888aa86))
* the Dutch invite mail names the deck before the verb (DY-877) ([#2034](https://github.com/jaapstronks/deckyard/issues/2034)) ([ebb1a6b](https://github.com/jaapstronks/deckyard/commit/ebb1a6bbe3f4e143075a9ec8d8c4447be40c7038))


### Security

* hide trashed decks from ordinary reads (DY-884) ([#2040](https://github.com/jaapstronks/deckyard/issues/2040)) ([d403205](https://github.com/jaapstronks/deckyard/commit/d4032055de225f2031541e83f2156437d30d01fa))

## [1.104.1](https://github.com/jaapstronks/deckyard/compare/v1.104.0...v1.104.1) (2026-11-25)


### Fixed

* a save notice names the version on screen, and a language version can be removed (DY-874) ([#2029](https://github.com/jaapstronks/deckyard/issues/2029)) ([632aa00](https://github.com/jaapstronks/deckyard/commit/632aa006da161160de4409d0e2b0a57a0e1cf1bd))

## [1.104.0](https://github.com/jaapstronks/deckyard/compare/v1.103.0...v1.104.0) (2026-11-13)


### ⚠ BREAKING CHANGES

* Fork impact of #2012. `imagesInBatch` is removed from server/utils/ai/source-images.js; use `heldInSlides` (renamed from `mediaInSlides` in #2017; it returns `{ media, fields }`) from server/utils/ai/model-media.js. `convertSlideWithAi(slide, toType, { slideTypes })` and `analyzePresentation(pres, { slideTypes })` throw a TypeError without the merged type map. `resolveSourceImages` returns `{ used, unusable }`; a caller that composes model slides passes `unusable` to `leaveOut`. An AI-generated embed slide, or a video slide whose source is a URL, is left out with a warning (`_aiWarnings`, on MCP and v1 `warnings`); MCP `append_slides` can answer `appended: 0`, and single-slide iterate and convert can answer 502 `bad_gateway`. Core renderers of image, background, embed and video fields read through the new `mediaValue()` (shared/slide-types/helpers.js), so a non-string renders nothing; a fork type with its own reading of such a field should use it. The background layer renders no background for a value with an apostrophe, a backslash, a control character, or one the URL parser refuses. No route, tool or parameter changes; openapi.yaml is unchanged.
* `imagesInBatch` is removed from server/utils/ai/source-images.js; use `heldInSlides` (renamed from `mediaInSlides` in #2017; it returns `{ media, fields }`) from server/utils/ai/model-media.js. `convertSlideWithAi` and `analyzePresentation` require `slideTypes` in their options. `resolveSourceImages` also returns `unusable`, the slides its caller leaves out. An AI-generated embed slide, or a video slide with a URL, is no longer stored with the address the model wrote: generation, append and iterate leave that slide out and say so in the warnings. A slide background whose value the URL parser refuses, or whose CSS string cannot carry it, renders no background.

### Fixed

* a nested list is checked as deep on a new item as on a stored one ([#2015](https://github.com/jaapstronks/deckyard/issues/2015)) ([68d1681](https://github.com/jaapstronks/deckyard/commit/68d16819e112ae19cc55004058f5275ef856a7a1))
* a video slide exports to PDF and PNG as the slide itself (DY-871) ([#2026](https://github.com/jaapstronks/deckyard/issues/2026)) ([c52de24](https://github.com/jaapstronks/deckyard/commit/c52de24aeb61142b7c16fe98446e7b98be65eed6))
* an image URL with a broken percent sequence no longer breaks the render (DY-866) ([#2022](https://github.com/jaapstronks/deckyard/issues/2022)) ([f7955f2](https://github.com/jaapstronks/deckyard/commit/f7955f254c3aea46804be505f9ccede29b98febf))
* every collab peer hears which field did not save ([#2013](https://github.com/jaapstronks/deckyard/issues/2013)) ([1a12f99](https://github.com/jaapstronks/deckyard/commit/1a12f99709d87d05f1da9b3a8140a7a8b38f14ee))


### Security

* a model's answer brings no remote media of its own ([7eed4d7](https://github.com/jaapstronks/deckyard/commit/7eed4d7491bb52a09796c521b779be3cafb468f1))
* a model's answer loads nothing beyond the media fields either (DY-863) ([#2017](https://github.com/jaapstronks/deckyard/issues/2017)) ([8e3cf15](https://github.com/jaapstronks/deckyard/commit/8e3cf15521473e1da5a69b3e506426856832f6b9))
* the export fetches only what its CSS loads, not text (DY-865) ([#2023](https://github.com/jaapstronks/deckyard/issues/2023)) ([6de6314](https://github.com/jaapstronks/deckyard/commit/6de631453cb724187e3296c3506bfce17bd38860))


### Changed

* release the model-media rule as a beta minor ([adc23dc](https://github.com/jaapstronks/deckyard/commit/adc23dc986cf3e162d353672658e6b420e1442ed))

## [1.103.0](https://github.com/jaapstronks/deckyard/compare/v1.102.0...v1.103.0) (2026-11-06)


### ⚠ BREAKING CHANGES

* MCP iterate_presentation writes nothing without `apply: [indexes]`, and never removes a slide (removals come back under `proposals`). MCP compress_presentation's `apply` is a list of slide indexes to remove, not a boolean. POST /api/ai/compress-deck no longer takes `applyChanges` and answers `{ recommendations }`. Removed export: `applyCompression` (server/utils/ai/compress-deck.js, utils/ai/index.js). `iteratePresentation` takes `targetSlideIndexes` instead of `currentSlideIndex`; `applyIterationPlan` no longer applies `remove`.

### Security

* a model's plan writes only the slides the starter named ([#2010](https://github.com/jaapstronks/deckyard/issues/2010)) ([6c97d92](https://github.com/jaapstronks/deckyard/commit/6c97d92b23ffca710134ea56314e570065e46a81))


### Changed

* release the plan-scope fix as a beta minor ([4eafffa](https://github.com/jaapstronks/deckyard/commit/4eafffa53b9df40e47665dac3ec49dc7d0e0fd15))

## [1.102.0](https://github.com/jaapstronks/deckyard/compare/v1.101.0...v1.102.0) (2026-11-05)


### Added

* count every model call per organization, refuse past a daily ceiling ([#2001](https://github.com/jaapstronks/deckyard/issues/2001)) ([b584782](https://github.com/jaapstronks/deckyard/commit/b58478277c999b37579ef587751bc12d19f7839b))


### Fixed

* a wizard past the AI ceiling refuses instead of returning fallback slides ([#2002](https://github.com/jaapstronks/deckyard/issues/2002)) ([e3ade26](https://github.com/jaapstronks/deckyard/commit/e3ade26a3c9fa88f42b8a181523f2dc71f6dbc7b))
* an auth-off install is told to leave the MCP owner out, not to sign in ([#2007](https://github.com/jaapstronks/deckyard/issues/2007)) ([54b5aa9](https://github.com/jaapstronks/deckyard/commit/54b5aa9cd3b0513395bf76081952fc458a12064b))
* an organization admin no longer reads the installation's AI call total ([#2004](https://github.com/jaapstronks/deckyard/issues/2004)) ([b520989](https://github.com/jaapstronks/deckyard/commit/b520989d80deb85c6e30f1f50eab2d8fab6ca137))
* the runner install refuses an unsafe host path before its first write ([#2008](https://github.com/jaapstronks/deckyard/issues/2008)) ([10b9dcc](https://github.com/jaapstronks/deckyard/commit/10b9dccf316eced4d58d59ea539ac256b0792e62))


### Security

* a reader's copy of a deck carries no notes or hidden slides ([#2009](https://github.com/jaapstronks/deckyard/issues/2009)) ([97a929c](https://github.com/jaapstronks/deckyard/commit/97a929c4e953954e2b46c3faf696e1d4b233f903))
* four more paths refuse an unsafe link in slide content ([#2000](https://github.com/jaapstronks/deckyard/issues/2000)) ([f23f3a2](https://github.com/jaapstronks/deckyard/commit/f23f3a242ccc59e4a8836cfe8b492b4dd2e1f118))

## [1.101.0](https://github.com/jaapstronks/deckyard/compare/v1.100.0...v1.101.0) (2026-11-05)


### ⚠ BREAKING CHANGES

* The stdio MCP server refuses to start when DECKYARD_MCP_OWNER_EMAIL names an address no user has. An auth-off install has no users, so leave the variable out there; otherwise set it to an existing user. In server/export, buildStandaloneHtml, buildReaderHtml and renderCanvasDocument no longer take context 'published' and the description option is gone with it. buildPrismKatexTags in server/utils/prism-katex.js no longer takes mode and always inlines, and its export PRISM_KATEX_MODES is removed. A fork that calls these builds a published page with prepareEditionInput and renderEdition.

### Fixed

* a bulk create accepts every slide-type spelling it validates ([#1988](https://github.com/jaapstronks/deckyard/issues/1988)) ([48a8628](https://github.com/jaapstronks/deckyard/commit/48a8628868f277d309612c8d770883248e38b2bf))
* an export inlines a fork image under a root the markup carries ([#1998](https://github.com/jaapstronks/deckyard/issues/1998)) ([864693f](https://github.com/jaapstronks/deckyard/commit/864693f9774cef0646a0fa97652c265803a589d6))
* an MCP preview is small enough for a client to show it ([#1994](https://github.com/jaapstronks/deckyard/issues/1994)) ([f1dce10](https://github.com/jaapstronks/deckyard/commit/f1dce10db1a1b8f8f065b79668e4eca43d966d48))
* an MCP preview shows the theme logo without a network ([#1997](https://github.com/jaapstronks/deckyard/issues/1997)) ([bc142e2](https://github.com/jaapstronks/deckyard/commit/bc142e2e751387271740145f821fd3b8e0f97ff1))
* deckyard.py get sends presentationId ([#1990](https://github.com/jaapstronks/deckyard/issues/1990)) ([59938b8](https://github.com/jaapstronks/deckyard/commit/59938b820e2c2a35845a7d81ebb309948c68188d))
* links in an embed's top bar leave the frame ([#1993](https://github.com/jaapstronks/deckyard/issues/1993)) ([3d25f8d](https://github.com/jaapstronks/deckyard/commit/3d25f8df7285dd752b5f5138d8724d76655f6760))
* the stdio MCP server refuses an owner with no user row ([#1991](https://github.com/jaapstronks/deckyard/issues/1991)) ([b5fc73f](https://github.com/jaapstronks/deckyard/commit/b5fc73fe7485b2bbbe10d8fd65ad515eee362923))
* the team digest no longer carries an owner address it never shows ([#1995](https://github.com/jaapstronks/deckyard/issues/1995)) ([0332bfa](https://github.com/jaapstronks/deckyard/commit/0332bfabb87bd38ae81282c4cc6aee50c1fc610b))


### Security

* three AI actions in the editor ask for write permission on the deck ([4ac489a](https://github.com/jaapstronks/deckyard/commit/4ac489a018476155ff902ea7ed16682b070c4437))


### Changed

* release the stdio owner refusal as a beta minor ([5fc3838](https://github.com/jaapstronks/deckyard/commit/5fc38384f417d9a8bdd6f89eb002d0ac01892e80))

## [1.100.0](https://github.com/jaapstronks/deckyard/compare/v1.99.0...v1.100.0) (2026-11-05)


### Added

* the bare edition address answers the reader for new editions ([#1987](https://github.com/jaapstronks/deckyard/issues/1987)) ([a1fb466](https://github.com/jaapstronks/deckyard/commit/a1fb4665e7c34e4c7cb474edbf39b1ae435de53c))

## [1.99.0](https://github.com/jaapstronks/deckyard/compare/v1.98.1...v1.99.0) (2026-11-05)


### Added

* make an edition's canvas and reader equal views ([#1986](https://github.com/jaapstronks/deckyard/issues/1986)) ([ba6ca95](https://github.com/jaapstronks/deckyard/commit/ba6ca951d2163639ff33890dc2db4c287e1e95cb))


### Security

* confine the vision helper to served assets ([#1984](https://github.com/jaapstronks/deckyard/issues/1984)) ([f0c490c](https://github.com/jaapstronks/deckyard/commit/f0c490c4484d7b5500e3e38c6a915e736ef821cc))

## [1.98.1](https://github.com/jaapstronks/deckyard/compare/v1.98.0...v1.98.1) (2026-11-05)


### Security

* bound digest text and keep colleagues out of the team prompt ([#1981](https://github.com/jaapstronks/deckyard/issues/1981)) ([b3808b4](https://github.com/jaapstronks/deckyard/commit/b3808b46fd2cf40fa22918bceedd11f2d34f8197))

## [1.98.0](https://github.com/jaapstronks/deckyard/compare/v1.97.5...v1.98.0) (2026-11-05)


### ⚠ BREAKING CHANGES

* The text of an MCP tool result is no longer bare JSON or HTML: it is one line followed by an <untrusted-data> fence, so a client that parses content[0].text reads what stands between the two tags. A user prompt in a fork's custom/ai/prompts.js must fence its content with untrustedData() or starterRequest(), because a user message without a fence is refused, and iteration prompt builders no longer receive command.

### Security

* fence user content in every model prompt ([#1978](https://github.com/jaapstronks/deckyard/issues/1978)) ([9e2e8f4](https://github.com/jaapstronks/deckyard/commit/9e2e8f4cf9904feb8290669d4ce72febf6d1ef55))
* mark every MCP tool result as data for the agent ([#1980](https://github.com/jaapstronks/deckyard/issues/1980)) ([917ef2b](https://github.com/jaapstronks/deckyard/commit/917ef2b3a1b803d07062b4a4a71a9d2a7cef7db8))


### Changed

* release the two fence fixes as a beta minor ([02d1cc7](https://github.com/jaapstronks/deckyard/commit/02d1cc7efe1c183836257f1c2b2b9fb95dd44e4a))

## [1.97.5](https://github.com/jaapstronks/deckyard/compare/v1.97.4...v1.97.5) (2026-11-04)


### Security

* rebuild the Bunny embed src from its ids instead of echoing the paste ([#1976](https://github.com/jaapstronks/deckyard/issues/1976)) ([80b3125](https://github.com/jaapstronks/deckyard/commit/80b3125522dc8e903e4da38f0d8a3009f677779f))

## [1.97.4](https://github.com/jaapstronks/deckyard/compare/v1.97.3...v1.97.4) (2026-11-03)


### Fixed

* cancel long tasks when their view is torn down ([#1971](https://github.com/jaapstronks/deckyard/issues/1971)) ([141d421](https://github.com/jaapstronks/deckyard/commit/141d42109bcbddd1914e266c866bbf85a299f100))
* write mixed opening summaries as connected prose (DY-801) ([#1969](https://github.com/jaapstronks/deckyard/issues/1969)) ([d2e83bb](https://github.com/jaapstronks/deckyard/commit/d2e83bbd8e320e36f039a35ca582111dc1866cd4))


### Security

* guard bulk export image downloads against SSRF ([#1973](https://github.com/jaapstronks/deckyard/issues/1973)) ([1e156f6](https://github.com/jaapstronks/deckyard/commit/1e156f68366d8bbd93bbd7ed3d47dbb29922f2b4))

## [1.97.3](https://github.com/jaapstronks/deckyard/compare/v1.97.2...v1.97.3) (2026-11-01)


### Fixed

* fit the complete export dialog in the capture viewport (DY-795) ([#1966](https://github.com/jaapstronks/deckyard/issues/1966)) ([1801a2b](https://github.com/jaapstronks/deckyard/commit/1801a2b64f3d6b87c6eb2fbeb251559dfe5ec0f9))

## [1.97.2](https://github.com/jaapstronks/deckyard/compare/v1.97.1...v1.97.2) (2026-11-01)


### Fixed

* copy image URLs in the append routes before slides are returned (DY-793) ([#1964](https://github.com/jaapstronks/deckyard/issues/1964)) ([f5f07e9](https://github.com/jaapstronks/deckyard/commit/f5f07e98b6383a5361e30567970c9f58ca14da1a))

## [1.97.1](https://github.com/jaapstronks/deckyard/compare/v1.97.0...v1.97.1) (2026-11-01)


### Fixed

* copy image URLs from source text before a generated deck is saved (DY-791) ([#1963](https://github.com/jaapstronks/deckyard/issues/1963)) ([3e3b6c7](https://github.com/jaapstronks/deckyard/commit/3e3b6c74be9da26d9b1b424b8a1a652fc1c14209))
* exclude generated renderer store from lint (DY-790) ([#1960](https://github.com/jaapstronks/deckyard/issues/1960)) ([0abc768](https://github.com/jaapstronks/deckyard/commit/0abc7682e735860c69ba2133549e5fc2bc952e0d))
* restore card header contrast in static exports (DY-792) ([#1962](https://github.com/jaapstronks/deckyard/issues/1962)) ([3ad25c8](https://github.com/jaapstronks/deckyard/commit/3ad25c88f4e4b014c39852a53e94d06aa9ccad3b))

## [1.97.0](https://github.com/jaapstronks/deckyard/compare/v1.96.0...v1.97.0) (2026-11-01)


### ⚠ BREAKING CHANGES

* sandbox requires a random AUTH_SECRET of at least 32 characters installed before upgrading. Old unsigned guest cookies are invalid and their ephemeral decks become inaccessible. Disable COLLAB_ENABLED in sandbox mode.

### Fixed

* omit contrast source bookkeeping from sealed editions ([#1958](https://github.com/jaapstronks/deckyard/issues/1958)) ([b9aedff](https://github.com/jaapstronks/deckyard/commit/b9aedff22ab06af7ad260b140a0332d8f56bd0ef))


### Security

* sign sandbox guests and refuse sandbox collaboration ([#1957](https://github.com/jaapstronks/deckyard/issues/1957)) ([3d84e2a](https://github.com/jaapstronks/deckyard/commit/3d84e2a264deb4ebcf69973c3197d261e62c28e7))


### Changed

* apply beta minor policy to sandbox security release ([56e8125](https://github.com/jaapstronks/deckyard/commit/56e8125c3e3b1058773c57858a89d85047495b78))

## [1.96.0](https://github.com/jaapstronks/deckyard/compare/v1.95.0...v1.96.0) (2026-11-01)


### Added

* **editor:** lock linked library slides of others with Unlink and edit (B905) ([#1951](https://github.com/jaapstronks/deckyard/issues/1951)) ([e046495](https://github.com/jaapstronks/deckyard/commit/e046495a3eabde257c633f0375178cd0db78f91e))
* **slide-library:** comment thread on a shared library item (B906) ([#1955](https://github.com/jaapstronks/deckyard/issues/1955)) ([469370e](https://github.com/jaapstronks/deckyard/commit/469370eeeeb3f3db04db4fabb34fbf0c22949c5b))


### Fixed

* seal disk-served /uploads/ refs from disk before the S3 bucket ([#1953](https://github.com/jaapstronks/deckyard/issues/1953)) ([3da0f28](https://github.com/jaapstronks/deckyard/commit/3da0f282fef82be5b043f26d0dbbb4c40f602575))
* seal S3 upload refs with a literal space in the filename (DY-786) ([#1956](https://github.com/jaapstronks/deckyard/issues/1956)) ([6e307f2](https://github.com/jaapstronks/deckyard/commit/6e307f22193fc0b15a33f4971a7c673c3a8259b8))

## [1.95.0](https://github.com/jaapstronks/deckyard/compare/v1.94.0...v1.95.0) (2026-11-01)


### Added

* **capture:** launch video takes, terminal payoff and five app clips ([#1947](https://github.com/jaapstronks/deckyard/issues/1947)) ([40efebe](https://github.com/jaapstronks/deckyard/commit/40efebe027020bd166bb3ecfb287d9e9ed906fb1))
* **editor:** show newer library revisions on linked slides with View, Update and Ignore (B904) ([#1950](https://github.com/jaapstronks/deckyard/issues/1950)) ([66e36fd](https://github.com/jaapstronks/deckyard/commit/66e36fdc6c29de012a9e3bb6fc3190b737b4482c))
* **library:** record library provenance on deck slides and notify owners of new revisions (B904) ([#1949](https://github.com/jaapstronks/deckyard/issues/1949)) ([7403fb8](https://github.com/jaapstronks/deckyard/commit/7403fb85544abc2c89aff7fa9cf95a8659df1cb2))


### Fixed

* count publication edition visits in deck analytics ([#1945](https://github.com/jaapstronks/deckyard/issues/1945)) ([206950f](https://github.com/jaapstronks/deckyard/commit/206950fd2d5c07ec2c384f2530508f3c42eb9b8c))
* seal publication editions from configured S3 uploads ([#1948](https://github.com/jaapstronks/deckyard/issues/1948)) ([62e5257](https://github.com/jaapstronks/deckyard/commit/62e525746bc455dc2a6f2d6798736c4ee8a30c82))

## [1.94.0](https://github.com/jaapstronks/deckyard/compare/v1.93.1...v1.94.0) (2026-10-31)


### ⚠ BREAKING CHANGES

* Publishing now creates an immutable edition at `/p/{publicationId}/{version}`. The internal and v1 publish endpoints require `{expectedRevision, idempotencyKey}`; creation returns 201 and an idempotent replay returns 200. Update API callers before upgrading. Slug editing and preview regeneration endpoints have been removed. Unpublishing revokes every edition in the series; edition URLs then return 410.
* Existing `/p/{hex8}-{slug}`, reader and `/embed/{hex8}` links return 404 until explicitly converted with `scripts/migrate-publications-to-editions.js`; after conversion they redirect permanently to edition 1, never the latest edition. Edition visits currently do not contribute to visitor analytics. The old embed SDK controls are unavailable on edition canvases.

### Upgrade instructions

1. Take and verify a restorable database backup before deploying. Startup migrations 103 and 104 add edition storage and revocations; migration 105 adds legacy links, drops `presentations.published` and removes `settings.ogPreview`. The old publication index remains for conversion. Migration down functions are development rollback helpers, not a production restore strategy.
2. Deploy the release. On runner installations export and register this release's renderer bundle and require a green `renderer-runner` doctor check before publishing. Keep older renderer registrations for existing editions. See `docs/ops/renderer-runner.md`.
3. Run `node scripts/migrate-publications-to-editions.js` without `--apply` and preserve the dry-run report. Review every refusal, including missing or trashed sources and publication gate failures; do not automatically apply an unexplained report. Old links remain unavailable until conversion.
4. After review, run the same script with `--apply`, preserve its report and test the old links. The conversion is resumable and idempotent. Then run `node scripts/sweep-published-previews.js --check`, review it, and use `--apply` to remove obsolete generated previews.

### Added

* **publishing:** publish editions and point old links at their first (T1.5) ([#1943](https://github.com/jaapstronks/deckyard/issues/1943)) ([1c3231f](https://github.com/jaapstronks/deckyard/commit/1c3231f5c5860dbb3edfbd07a86f1447873f7986))
* **publishing:** seal a deck into a frozen edition input (T1.2) ([#1932](https://github.com/jaapstronks/deckyard/issues/1932)) ([cf4dfa2](https://github.com/jaapstronks/deckyard/commit/cf4dfa256cf431cbce92dbc8d114888dfefc5f52))
* **publishing:** serve editions from their own bytes at /p/:id/:version (T1.4) ([ff18eee](https://github.com/jaapstronks/deckyard/commit/ff18eee84d55ebcf2e56738798b32421841e1f0f))
* **publishing:** store immutable editions with one atomic publish (T1.3) ([#1935](https://github.com/jaapstronks/deckyard/issues/1935)) ([bd2a7a1](https://github.com/jaapstronks/deckyard/commit/bd2a7a1ae72c1bd63858be121ef0f9ac7718c5ec))


### Fixed

* **editor:** "This card" writes into its own item after a remote change (B892) ([#1934](https://github.com/jaapstronks/deckyard/issues/1934)) ([f26c0ce](https://github.com/jaapstronks/deckyard/commit/f26c0ce85775f497270f78bdf1f2da8e30724a44))
* **editor:** pin the per-language deck title live and keep the pencil (B893) ([#1936](https://github.com/jaapstronks/deckyard/issues/1936)) ([334b238](https://github.com/jaapstronks/deckyard/commit/334b2388c4559ccc443d575605b5a6c80ee1d506))
* **editor:** the canvas selection follows its item after a remote move (B894) ([#1938](https://github.com/jaapstronks/deckyard/issues/1938)) ([e9503e7](https://github.com/jaapstronks/deckyard/commit/e9503e74a1b614ce708c792a63da154e3ed90d34))
* **markdown:** no placeholder reaches the output, no exponent in start (B897) ([#1941](https://github.com/jaapstronks/deckyard/issues/1941)) ([5150fe9](https://github.com/jaapstronks/deckyard/commit/5150fe922124400fe454f46db72d4f7bfd8b1ea5))
* **renderer:** render markdown in editions, escaped by construction ([#1940](https://github.com/jaapstronks/deckyard/issues/1940)) ([98109a3](https://github.com/jaapstronks/deckyard/commit/98109a3df63677ddb5fa0b41ba52162491d3075a))
* **storage:** a bare i18n write no longer erases a language version (B895) ([#1937](https://github.com/jaapstronks/deckyard/issues/1937)) ([c86bdef](https://github.com/jaapstronks/deckyard/commit/c86bdef16250c8fcd65e4a5169e2fdc650988aaf))

## [1.93.1](https://github.com/jaapstronks/deckyard/compare/v1.93.0...v1.93.1) (2026-10-30)


### Fixed

* **capture:** a stage-tally timeout reports server, stage and live traffic (B889) ([#1930](https://github.com/jaapstronks/deckyard/issues/1930)) ([e757564](https://github.com/jaapstronks/deckyard/commit/e757564d4ab9d85d9dd6e12ae811a7275c1c9286))
* **editor:** a remote item move no longer sends Fields-form edits into the wrong item (DY-781) ([#1931](https://github.com/jaapstronks/deckyard/issues/1931)) ([238ea49](https://github.com/jaapstronks/deckyard/commit/238ea49319e6bcf83b8af6fdb1f85e35deee8f8b))
* **i18n:** content-field terms outside the detector follow batch13a (B861) ([#1928](https://github.com/jaapstronks/deckyard/issues/1928)) ([a1c421c](https://github.com/jaapstronks/deckyard/commit/a1c421cd584b7166a24a2a1aa565483436ac73ba))
* **i18n:** Danish duplicate labels use Duplikér (B860) ([#1925](https://github.com/jaapstronks/deckyard/issues/1925)) ([62f98e7](https://github.com/jaapstronks/deckyard/commit/62f98e72c8e25086328e59ee128d86329d077e13))
* **i18n:** Dutch action labels use the infinitive (B854) ([#1920](https://github.com/jaapstronks/deckyard/issues/1920)) ([48a7420](https://github.com/jaapstronks/deckyard/commit/48a74207a26b764eb6f20832ad9ebfda9a73ceb1))
* **i18n:** it and nl progress labels follow the glossary form (B856) ([#1923](https://github.com/jaapstronks/deckyard/issues/1923)) ([339b7e1](https://github.com/jaapstronks/deckyard/commit/339b7e13ea37fa88a7c9fdba9abe9891267402cd))
* **i18n:** nl, sv and pl follow the batch13b terms (B865) ([#1926](https://github.com/jaapstronks/deckyard/issues/1926)) ([4859004](https://github.com/jaapstronks/deckyard/commit/4859004fd3d1a5b396526538ed02fb2519f5a508))
* **i18n:** pt validation messages drop "Por favor" (B888) ([#1927](https://github.com/jaapstronks/deckyard/issues/1927)) ([a56b049](https://github.com/jaapstronks/deckyard/commit/a56b049d3acc2fb0c6d75d9c6acff44cd149c55c))
* **i18n:** retry messages follow their locale's register (B858) ([#1924](https://github.com/jaapstronks/deckyard/issues/1924)) ([156c9c6](https://github.com/jaapstronks/deckyard/commit/156c9c6fda406d11c9f2529a6eef29d4c95f5924))
* **modals:** hold every dialog to the screen on a phone (B887) ([#1921](https://github.com/jaapstronks/deckyard/issues/1921)) ([e603a85](https://github.com/jaapstronks/deckyard/commit/e603a859bd96c852d64b6609be59bf105b57db1d))
* **runner:** no false alarms on supervisor stop, name three silent failure paths ([#1929](https://github.com/jaapstronks/deckyard/issues/1929)) ([156c3d1](https://github.com/jaapstronks/deckyard/commit/156c3d132fb37a5a3e0974f93bf89e5dd33687c0))

## [1.93.0](https://github.com/jaapstronks/deckyard/compare/v1.92.1...v1.93.0) (2026-10-29)


### Added

* **capture:** a recipe for the follow-along invite shot (B883) ([#1915](https://github.com/jaapstronks/deckyard/issues/1915)) ([efcb7c4](https://github.com/jaapstronks/deckyard/commit/efcb7c43c43ad28691aa029466d8ff1f94f46aa1))
* **export:** export one slide or a selection as PDF or PNG ZIP (B871) ([#1916](https://github.com/jaapstronks/deckyard/issues/1916)) ([014f098](https://github.com/jaapstronks/deckyard/commit/014f0986f51b27eb877372d90de7618131507ae7))


### Fixed

* **auth:** the password forms show their translated error when the server sent no sentence (B859) ([#1910](https://github.com/jaapstronks/deckyard/issues/1910)) ([3a4c1d8](https://github.com/jaapstronks/deckyard/commit/3a4c1d8fbc3ddede25ff303bd22e68264cdedb57))
* **capture:** advanced-import-dialog opens the .deck sub-tab (B882) ([#1914](https://github.com/jaapstronks/deckyard/issues/1914)) ([1f72d6d](https://github.com/jaapstronks/deckyard/commit/1f72d6d08b7e3128c8a3dfd6fe56c9c7aba340be))
* **capture:** AI-fill and dashboard recipes seed their own state (B886) ([#1919](https://github.com/jaapstronks/deckyard/issues/1919)) ([e06bdb6](https://github.com/jaapstronks/deckyard/commit/e06bdb63e506d6bcf85d3a954b45290ae5ea7034))
* **comments:** the card on a spot posts only through the comments pane (B881) ([#1913](https://github.com/jaapstronks/deckyard/issues/1913)) ([b8c97dc](https://github.com/jaapstronks/deckyard/commit/b8c97dcbe75d1e1a31ca03ffb49aaf5e1432d101))
* **editor:** a live-only slide gets no Accessibility section (B884) ([#1917](https://github.com/jaapstronks/deckyard/issues/1917)) ([946e238](https://github.com/jaapstronks/deckyard/commit/946e2388d1fcf183bbee50ec16562972950e660c))
* **editor:** a refused shared link names the active language (B879) ([#1911](https://github.com/jaapstronks/deckyard/issues/1911)) ([67fffc8](https://github.com/jaapstronks/deckyard/commit/67fffc8da996dae10db693240369aef76e54bd92))
* **editor:** the live-session facets travel on /api/slide-types (B885) ([#1918](https://github.com/jaapstronks/deckyard/issues/1918)) ([b8d16b9](https://github.com/jaapstronks/deckyard/commit/b8d16b92f260e59c6f28f1ab11222a39a89e346d))
* **i18n:** failed requests show each form's translated copy when the server sent no sentence (B880) ([#1912](https://github.com/jaapstronks/deckyard/issues/1912)) ([6d94f70](https://github.com/jaapstronks/deckyard/commit/6d94f700d4d23f398a41d0ac0ca87de15b12d9cc))
* **i18n:** Polish counts 2-4 in their own case, "3 linki" (B878) ([#1907](https://github.com/jaapstronks/deckyard/issues/1907)) ([eeccf34](https://github.com/jaapstronks/deckyard/commit/eeccf34e450d57552f69611b3743019a80264045))
* **i18n:** tables and live edits follow every language per item; four editor follow-ups (B875) ([#1909](https://github.com/jaapstronks/deckyard/issues/1909)) ([7428d9b](https://github.com/jaapstronks/deckyard/commit/7428d9bc32c2a54f9fbf48ed3c991a1b1612b006))

## [1.92.1](https://github.com/jaapstronks/deckyard/compare/v1.92.0...v1.92.1) (2026-10-29)


### Fixed

* an agent-made gallery without images gets no demo photos (B866) ([#1893](https://github.com/jaapstronks/deckyard/issues/1893)) ([a9c7c37](https://github.com/jaapstronks/deckyard/commit/a9c7c37a7d8c12cd09306f30bb301caab4e51d84))
* an imported or AI gallery without images gets no demo photos (B862) ([#1889](https://github.com/jaapstronks/deckyard/issues/1889)) ([038eedf](https://github.com/jaapstronks/deckyard/commit/038eedf2bd85764bfa3b0a7d3a6f416b203fb22c))
* **i18n:** collection removes and reorders follow every language per item; missing-fill translates per path (DY-773) ([#1900](https://github.com/jaapstronks/deckyard/issues/1900)) ([9854b8c](https://github.com/jaapstronks/deckyard/commit/9854b8c04e07600d30d9c3e5d440b27e4602f052))
* **i18n:** dates, times and counts follow the UI locale (B868) ([#1894](https://github.com/jaapstronks/deckyard/issues/1894)) ([ce55433](https://github.com/jaapstronks/deckyard/commit/ce55433b8d6732a72d1f1c388434b6f2fc0f7345))
* **i18n:** one relative-time formatter on Intl.RelativeTimeFormat (B148 batch14) ([#1891](https://github.com/jaapstronks/deckyard/issues/1891)) ([3059464](https://github.com/jaapstronks/deckyard/commit/3059464c01895ef6ca54d3908585e4ccce951cc3))
* **i18n:** one word per content field and object name; Table split from Grid ([#1884](https://github.com/jaapstronks/deckyard/issues/1884)) ([df0638c](https://github.com/jaapstronks/deckyard/commit/df0638c58b04458e13da015dfc7586eb23ae2cd2))
* **i18n:** one word per field, status and on/off label (B148 batch13b) ([#1888](https://github.com/jaapstronks/deckyard/issues/1888)) ([1cb856d](https://github.com/jaapstronks/deckyard/commit/1cb856db94b7ca09ccdc5f141e9c73d84361ed3c))
* **i18n:** the invite modal's invalid-email message matches the other validation messages (B853) ([#1897](https://github.com/jaapstronks/deckyard/issues/1897)) ([887fd6f](https://github.com/jaapstronks/deckyard/commit/887fd6ff5ff33dd7ebff14cbf6ca2e051530553f))
* **i18n:** the Polish share dialog writes its diacritics and says "Więcej opcji" (B877) ([#1905](https://github.com/jaapstronks/deckyard/issues/1905)) ([0d4ad76](https://github.com/jaapstronks/deckyard/commit/0d4ad763444dbb503e56c7318523339d3e811217))
* **i18n:** the share dialog's status line speaks every locale (B873) ([#1904](https://github.com/jaapstronks/deckyard/issues/1904)) ([0ded36a](https://github.com/jaapstronks/deckyard/commit/0ded36a907e8ade9295802243dee18ea72a08285))
* **i18n:** the UI names the shared tenant organization, never workspace (B869) ([#1898](https://github.com/jaapstronks/deckyard/issues/1898)) ([e72efaf](https://github.com/jaapstronks/deckyard/commit/e72efafe7b4f4a984c79addda25aa9e38b4ad36e))
* no released background read deadlocks the PostgreSQL suite's truncate (B857) ([#1896](https://github.com/jaapstronks/deckyard/issues/1896)) ([dd1c053](https://github.com/jaapstronks/deckyard/commit/dd1c0535f95b1dd07fff579ed0a2af1cb1d2e722))
* register unknown_field details so an undeclared key is a 400 (B863) ([#1886](https://github.com/jaapstronks/deckyard/issues/1886)) ([00c1087](https://github.com/jaapstronks/deckyard/commit/00c1087342ecf237c15714cde7fd8de0bf5e49c5))
* **share:** the collaborator list keeps every row whole inside the Team panel at 320 px (B876) ([#1906](https://github.com/jaapstronks/deckyard/issues/1906)) ([6813bf9](https://github.com/jaapstronks/deckyard/commit/6813bf9b0d957410e1405c69bbc19438291cf4cd))
* **share:** the invite row keeps search, role and Invite inside the Team panel at 320 px (B872) ([#1902](https://github.com/jaapstronks/deckyard/issues/1902)) ([e3517dc](https://github.com/jaapstronks/deckyard/commit/e3517dcc34583eda321e85c8cd6a77c3ea9fc887))
* **share:** the visibility options stay inside their card at 320 px and 200 % zoom (B870) ([#1899](https://github.com/jaapstronks/deckyard/issues/1899)) ([cdc82cf](https://github.com/jaapstronks/deckyard/commit/cdc82cfda770d7952515b562c60d506f5f22c269))
* the lightbox comment card is laid out like a thread (B867) ([#1895](https://github.com/jaapstronks/deckyard/issues/1895)) ([dd77d62](https://github.com/jaapstronks/deckyard/commit/dd77d62dcb6ff55d428ea2264972674b28e51143))
* the notification bell's header actions wrap inside the panel (B850) ([#1901](https://github.com/jaapstronks/deckyard/issues/1901)) ([f928a82](https://github.com/jaapstronks/deckyard/commit/f928a82f3b2a6092d48d516d357481d50a9cab15))
* the ownership filter chips wrap inside the Presentations header (B852) ([#1903](https://github.com/jaapstronks/deckyard/issues/1903)) ([ac7ab9c](https://github.com/jaapstronks/deckyard/commit/ac7ab9c25224fa8c9a883f5c239c071e74c255f6))
* the render supervisor starts at boot; protocol.js is the shared wire contract ([7e37665](https://github.com/jaapstronks/deckyard/commit/7e376654ce681cfeaf88bdc4b5bc4742a89d3693))
* the supervisor relaunches a broker that dies before registration ([#1892](https://github.com/jaapstronks/deckyard/issues/1892)) ([c6856bc](https://github.com/jaapstronks/deckyard/commit/c6856bc1511c8ffc8bf7164d564a37e5e240e785))

## [1.92.0](https://github.com/jaapstronks/deckyard/compare/v1.91.1...v1.92.0) (2026-10-28)


### Added

* AI review layout with picture suggestions and one review shape (B590 PR B) ([#1879](https://github.com/jaapstronks/deckyard/issues/1879)) ([cb0835c](https://github.com/jaapstronks/deckyard/commit/cb0835c79c8e7042281cf90b3062fc9258fb5165))
* ground AI slide review in verified source passages ([#1866](https://github.com/jaapstronks/deckyard/issues/1866)) ([2ae012e](https://github.com/jaapstronks/deckyard/commit/2ae012e9eb5ee50ec66300e8a585ae55bc0432d5))
* one public review explanation (reviewNote) and a review URL (B590 PR C) ([#1885](https://github.com/jaapstronks/deckyard/issues/1885)) ([539e1f2](https://github.com/jaapstronks/deckyard/commit/539e1f27efe11c58e08a88e9258e916bbe3689d5))
* **render:** connect host.js to the Linux renderer runner ([#1875](https://github.com/jaapstronks/deckyard/issues/1875)) ([6f60fa4](https://github.com/jaapstronks/deckyard/commit/6f60fa40bc94ec4fccd9360848d5673208c170a7))
* **render:** Linux operator runner for frozen renderer bundles ([15f61d2](https://github.com/jaapstronks/deckyard/commit/15f61d2e12f5ed20ba92bc4c171d243164abb21d))
* **themes:** add title background presets to four core themes ([#1863](https://github.com/jaapstronks/deckyard/issues/1863)) ([54e8fa5](https://github.com/jaapstronks/deckyard/commit/54e8fa54e36eaea1b4dcadfdf3bc33a4f737e404))


### Fixed

* accept the ImageKit provenance key where an image pick writes it ([#1881](https://github.com/jaapstronks/deckyard/issues/1881)) ([7f976cd](https://github.com/jaapstronks/deckyard/commit/7f976cdd58f664e15a68dcd5e0ee24a9bb1f4f91))
* **i18n:** align presentation totals and explain selection agreement ([#1869](https://github.com/jaapstronks/deckyard/issues/1869)) ([cc5c7ab](https://github.com/jaapstronks/deckyard/commit/cc5c7abb97a5d3cc88b7032416e2916da2f65c8f))
* **i18n:** align progress and error terms and split slide-type switch failure ([#1876](https://github.com/jaapstronks/deckyard/issues/1876)) ([39cef44](https://github.com/jaapstronks/deckyard/commit/39cef44135fb8c03806957dd3d3ed4ebcc3945a8))
* **i18n:** align revocation and share-link lifetime terms ([#1867](https://github.com/jaapstronks/deckyard/issues/1867)) ([6ccbf77](https://github.com/jaapstronks/deckyard/commit/6ccbf77fa55fb0574db0f01089cbef4d41e0ca1e))
* **i18n:** align the retry error with its heading and register ([#1878](https://github.com/jaapstronks/deckyard/issues/1878)) ([477cd68](https://github.com/jaapstronks/deckyard/commit/477cd68425da2bf72050daf395167d6dee3e2788))
* **i18n:** clarify library actions and selection terminology ([#1868](https://github.com/jaapstronks/deckyard/issues/1868)) ([213c3e3](https://github.com/jaapstronks/deckyard/commit/213c3e3c06dcd00a337b41ba1c3f9bc5babfdd6c))
* **i18n:** judge a fork merge round against the merged tag's sidecar ([#1882](https://github.com/jaapstronks/deckyard/issues/1882)) ([8885ad1](https://github.com/jaapstronks/deckyard/commit/8885ad13806872beee689745b9eea7eed387e852))
* **i18n:** one word per copy, apply, save, reset and duplicate action ([#1880](https://github.com/jaapstronks/deckyard/issues/1880)) ([0b83228](https://github.com/jaapstronks/deckyard/commit/0b83228b6ea638f5e138d919e6143c6a45e69928))
* **i18n:** split identity labels and align form and login terms ([#1871](https://github.com/jaapstronks/deckyard/issues/1871)) ([16c3cf1](https://github.com/jaapstronks/deckyard/commit/16c3cf14ad62da1b40a49e3f6df180adad4354d8))
* **i18n:** split search and preview roles and align navigation terms ([#1870](https://github.com/jaapstronks/deckyard/issues/1870)) ([6c24597](https://github.com/jaapstronks/deckyard/commit/6c2459767b8fb6c387d6ed102214a4447c394c1a))
* **i18n:** unify sharing and role terminology ([61f9a96](https://github.com/jaapstronks/deckyard/commit/61f9a9648f61a531eba338f1996cd75286700273))
* leave slides with an empty essential image out of every output ([#1877](https://github.com/jaapstronks/deckyard/issues/1877)) ([1de42d6](https://github.com/jaapstronks/deckyard/commit/1de42d6fa6075d7abe8e043a4b9bfebd9d1952f8))
* **render:** runner iteration 2 for activation conditions 1-3 ([#1873](https://github.com/jaapstronks/deckyard/issues/1873)) ([d4b4863](https://github.com/jaapstronks/deckyard/commit/d4b48639b7d544ce356e81c0f902bc404a124979))
* **render:** runner iteration 3 for activation condition 4 and nits ([#1874](https://github.com/jaapstronks/deckyard/issues/1874)) ([51edb5c](https://github.com/jaapstronks/deckyard/commit/51edb5cba265cd9ee78ef277e01e0c12928c1f8c))

## [1.91.1](https://github.com/jaapstronks/deckyard/compare/v1.91.0...v1.91.1) (2026-10-27)


### Fixed

* **editor:** preserve authoring flow through validation failures ([#1861](https://github.com/jaapstronks/deckyard/issues/1861)) ([be31e36](https://github.com/jaapstronks/deckyard/commit/be31e3699f9efc1d0718ec686bc6044abaa47bbd))

## [1.91.0](https://github.com/jaapstronks/deckyard/compare/v1.90.0...v1.91.0) (2026-10-27)


### ⚠ BREAKING CHANGES

* Every authored write, including the editor, API v1 and MCP add_slide/update_slide, rejects undeclared top-level content keys with `unknown_field`; `/api/v1/schema` closes content `propertyNames` against the same declarations. Remove unsupported keys from integrations before writing slides.
* Migration 102 irreversibly strips undeclared keys from stored decks and their languages, version snapshots, comment snapshots and slide-library items and their languages. It preserves inputs still consumed by the read funnel and leaves unresolved slide types unchanged. Changed decks lose their collaboration binary cache, which is rebuilt on the next open. Back up the database before upgrading; removed keys cannot be restored by a down migration. Migration logs list each stripped `type :: key`.
* The undeclared payoff `tagline` and per-slide `content.videoOverride` are no longer consumed. Use declared fields and the configured live video layer instead.
* Removing or renaming a custom field that is in use returns `409 field_in_use` with usage counts. Explicitly confirmed removal (`?force=true` for API clients) strips that field atomically from stored content and active collaboration documents, preserving other concurrent edits. Content writes serialize within each organization and validate against its committed field definitions; throughput has not been benchmarked.

### Added

* **i18n:** bind every translation to the English it was reviewed against ([#1853](https://github.com/jaapstronks/deckyard/issues/1853)) ([3591ac4](https://github.com/jaapstronks/deckyard/commit/3591ac497ca2a168627d7b73b81992d89d9ec03a))
* one inclusion vocabulary, undeclared keys refused on every write ([#1855](https://github.com/jaapstronks/deckyard/issues/1855)) ([feeaed8](https://github.com/jaapstronks/deckyard/commit/feeaed87b6f2593cd1e0169014acd1294c646eb6))


### Fixed

* **i18n:** distinguish custom slide types and sharp corners ([#1852](https://github.com/jaapstronks/deckyard/issues/1852)) ([1b69f19](https://github.com/jaapstronks/deckyard/commit/1b69f1942fd31f6e2377416dfe02fbed7cae94c3))
* **i18n:** make Dark, Light, All and None agree with their nouns ([#1856](https://github.com/jaapstronks/deckyard/issues/1856)) ([46f9d8f](https://github.com/jaapstronks/deckyard/commit/46f9d8f3d1f084b5d453aba82fe36db7fe90268d))
* **i18n:** one word per typography and alignment label ([#1857](https://github.com/jaapstronks/deckyard/issues/1857)) ([c147f6b](https://github.com/jaapstronks/deckyard/commit/c147f6b14d6f9119d105ab749a3c811aef6a0963))
* **i18n:** record the reviewed B148 batch 03 translations ([#1854](https://github.com/jaapstronks/deckyard/issues/1854)) ([c0e386c](https://github.com/jaapstronks/deckyard/commit/c0e386c542f9bb39b880bbad2cb631e0c86f55e4))
* **i18n:** stop promising the trash cannot be undone ([#1858](https://github.com/jaapstronks/deckyard/issues/1858)) ([51434d2](https://github.com/jaapstronks/deckyard/commit/51434d2aa1f761be4a6893709340b28e635c75a6))
* **i18n:** unify analytics terminology across locales ([#1849](https://github.com/jaapstronks/deckyard/issues/1849)) ([5ead974](https://github.com/jaapstronks/deckyard/commit/5ead974d1237e3d19c684a2bf25fd2be9e2ef921))
* unify analytics metric labels across locales ([#1851](https://github.com/jaapstronks/deckyard/issues/1851)) ([a58def4](https://github.com/jaapstronks/deckyard/commit/a58def4bdc4160e26de3e1752a6067bf3df05104))


### Changed

* record beta release review for strict content keys ([092b5aa](https://github.com/jaapstronks/deckyard/commit/092b5aa06d7b0fc492be5e06c70c64f5fa08da1a))

## [1.90.0](https://github.com/jaapstronks/deckyard/compare/v1.89.1...v1.90.0) (2026-10-26)


### ⚠ BREAKING CHANGES

* support explicit transactional mail transports ([#1848](https://github.com/jaapstronks/deckyard/issues/1848))
* Outgoing mail now requires an explicit `MAIL_TRANSPORT` (`smtp`, `brevo`, `scaleway`, `mailgun`; `none` disables mail). Existing Brevo installs must add `MAIL_TRANSPORT=brevo`, keep `BREVO_API_KEY`, and rename `BREVO_SENDER_EMAIL` to `MAIL_FROM` and `BREVO_SENDER_NAME` to `MAIL_FROM_NAME`. Stored instance sender settings remain supported; no database migration is required.
* Forks importing the removed `server/integrations/brevo.js` must use the public `server/integrations/email/index.js` seam. Legacy environment aliases and the old module shim are removed.

### Added

* support explicit transactional mail transports ([#1848](https://github.com/jaapstronks/deckyard/issues/1848)) ([fdd0be8](https://github.com/jaapstronks/deckyard/commit/fdd0be88f849bf5fd61568e2b988a747caa79eeb))


### Fixed

* refresh capture recipes for the current editor ([#1846](https://github.com/jaapstronks/deckyard/issues/1846)) ([9da4b53](https://github.com/jaapstronks/deckyard/commit/9da4b53376051241e1f366a7b9e71648306e791f))


### Changed

* identify the transactional mail upgrade boundary ([0a9300d](https://github.com/jaapstronks/deckyard/commit/0a9300d05bf70feaacde03278fd517ba7639c760))

## [1.89.1](https://github.com/jaapstronks/deckyard/compare/v1.89.0...v1.89.1) (2026-10-26)


### Fixed

* apply organization theme offering to v1 and MCP ([#1842](https://github.com/jaapstronks/deckyard/issues/1842)) ([fa3c2f2](https://github.com/jaapstronks/deckyard/commit/fa3c2f27c1b2059c0d8b7cc4dd6e37d69707225c))
* normalize descriptive image alt text before saving ([#1844](https://github.com/jaapstronks/deckyard/issues/1844)) ([6c6f2f3](https://github.com/jaapstronks/deckyard/commit/6c6f2f3def7e0b78de6154499742ed892108e1f4))
* restore deck description metadata search ([#1839](https://github.com/jaapstronks/deckyard/issues/1839)) ([4f31deb](https://github.com/jaapstronks/deckyard/commit/4f31debd0b4d1ab864d2c99bdf5e0a5f233cbe4c))
* stop retrying interrupted import streams ([#1841](https://github.com/jaapstronks/deckyard/issues/1841)) ([5974157](https://github.com/jaapstronks/deckyard/commit/5974157c8eb9989574bab0d454f6194bc02a465a))

## [1.89.0](https://github.com/jaapstronks/deckyard/compare/v1.88.0...v1.89.0) (2026-10-25)


### ⚠ BREAKING CHANGES

* `escapeHtml` is no longer re-exported from `server/utils/html-utils.js` and `themeVarsCssText` no longer from `server/utils/themes.js`. Import them from `shared/slide-types/helpers.js` and `server/utils/theme-vars-css.js`.

### Added

* Add the architecture proof for content-addressed renderer bundles. Historical renderer execution remains disabled in production pending an OS-isolated runner; this release does not enable immutable publication editions. ([#1833](https://github.com/jaapstronks/deckyard/issues/1833)) ([a9a31e2](https://github.com/jaapstronks/deckyard/commit/a9a31e2d0981ff19a472475a0e9277f12366af45))


### Fixed

* keep analytics and user management within narrow screens (B842) ([#1836](https://github.com/jaapstronks/deckyard/issues/1836)) ([8c908f3](https://github.com/jaapstronks/deckyard/commit/8c908f3e1ccb96e0dd375bb6257b2aef26b8c244))


Upgrade: forks using the moved helpers must update the two imports listed above. No new database migration or required configuration accompanies this release.

## [1.88.0](https://github.com/jaapstronks/deckyard/compare/v1.87.0...v1.88.0) (2026-10-24)


### ⚠ BREAKING CHANGES

* Forks importing `server/storage/analytics/index.js` (or its concern modules): replace `getViewSessionsForPresentation` with `listViewSessions` and `getPresentationsWithAnalytics` with `listDashboardPresentations`; `ANALYTICS_LIST_SORTS` is removed. These lists, `listAnalyticsReports`, `listOrganizationMembers` and `listUsers` now require a page argument and return `{ items, next }` instead of arrays or offset/total envelopes. See `docs/reference/storage-layer.md`.
* `parsePaginationParams` is removed from `server/utils/request-validators.js`; use `parseListPage` or, for bounded searches, `parseListLimit` from `server/services/list-page.js`.
* The internal dashboard, viewer-session, report, organization-member and admin-user list endpoints now use `limit`/`cursor` and return the named list plus `nextCursor`; `offset` is refused and `total` is removed. The dashboard deck list rejects `sort` and orders by last modification; members and users are newest first. Public v1 and MCP contracts are unchanged in this release.

### Upgrade

* Migration 101 backfills missing creation timestamps in analytics reports, organization memberships and users, makes those timestamps required and adds/replaces list indexes. It deletes no rows. Back up the database before upgrading; index creation can hold locks while startup migrations run. No new dependency or configuration setting.

### Added

* the last lists are read a page at a time (B825) ([#1831](https://github.com/jaapstronks/deckyard/issues/1831)) ([e819113](https://github.com/jaapstronks/deckyard/commit/e81911358cbe3407f0b0f4b201d00c572ab29cc3))


### Fixed

* a revoked editor loses the analytics dashboard (B841) ([509a33c](https://github.com/jaapstronks/deckyard/commit/509a33c9263951fb982e93f8f5786404e473b797))

## [1.87.0](https://github.com/jaapstronks/deckyard/compare/v1.86.0...v1.87.0) (2026-10-22)


### ⚠ BREAKING CHANGES

* comment lists are read a page at a time (B824) ([0a0b402](https://github.com/jaapstronks/deckyard/commit/0a0b402d4512b95ca3aa3e6bd0c44a6f6fe9d6a4))
* `GET /api/v1/presentations/{id}/comments` and the MCP tools `list_comments` and `list_recent_comments` move onto the list-page contract: `{ limit, cursor }` in, `{ comments, nextCursor }` out, ordered `(created_at desc, id desc)`; a deck page counts threads, each with all its replies. `total` is gone; `offset` is refused with 400 and `use: 'cursor'`; `limit` outside 1..100 is refused (MCP allowed up to 200). The internal comment routes, the share-link guest comments and `GET /api/activity` / the Home activity rail (B823) follow the same contract.
* Migration 099 backfills `activity_events.created_at` (now) where NULL, makes it NOT NULL and replaces `idx_activity_events_org_created` with `(organization_id, created_at DESC, id DESC)`. Migration 100 does the same backfill and NOT NULL on `presentation_comments.created_at` and adds `(presentation_id, created_at DESC, id DESC)` and `(organization_id, created_at DESC, id DESC)`.

### Added

* a PowerPoint file is the source of editable slides (B829) ([#1828](https://github.com/jaapstronks/deckyard/issues/1828)) ([287a1fe](https://github.com/jaapstronks/deckyard/commit/287a1fea12258f4ae4352fb0e83e254616eaa0a7))
* comment lists are read a page at a time (B824) ([0a0b402](https://github.com/jaapstronks/deckyard/commit/0a0b402d4512b95ca3aa3e6bd0c44a6f6fe9d6a4))


### Fixed

* a list in an unknown slide type keeps its translation (B836) ([#1830](https://github.com/jaapstronks/deckyard/issues/1830)) ([b4c817b](https://github.com/jaapstronks/deckyard/commit/b4c817b88217e01771760e3a553154324e802673))
* an activity page is full and only holds events you may see (B823) ([#1827](https://github.com/jaapstronks/deckyard/issues/1827)) ([161dcfd](https://github.com/jaapstronks/deckyard/commit/161dcfd01872cad3f16b67646eb3e5fc40861908))
* the tag count on Presentations leaves trashed decks out (B835) ([#1824](https://github.com/jaapstronks/deckyard/issues/1824)) ([e37feda](https://github.com/jaapstronks/deckyard/commit/e37feda6f3814b494b65324437d71104fd95b19b))
* the unknown-type placeholder keeps each language's text (B833) ([#1825](https://github.com/jaapstronks/deckyard/issues/1825)) ([9dafcf6](https://github.com/jaapstronks/deckyard/commit/9dafcf67fc26667988ccc8387c78c90d9fcd2efd))


## [1.86.0](https://github.com/jaapstronks/deckyard/compare/v1.85.0...v1.86.0) (2026-10-22)


### ⚠ BREAKING CHANGES

* slide library, collections and image library on the list-page contract (B822) ([#1823](https://github.com/jaapstronks/deckyard/issues/1823))
* `GET /api/v1/slide-library` and `GET /api/v1/image-library` move onto the list-page contract: `{ limit, cursor }` in, `{ items, nextCursor }` resp. `{ images, nextCursor }` out, ordered `(created_at desc, id desc)`. `offset`, `total` and `pagination` are gone; `offset` is refused with 400 and `use: 'cursor'`, and `limit` outside 1..100 is refused with 400 instead of clamped. The image `categories` list moves to `GET /api/v1/image-library/categories`, and the unused `Pagination` schema leaves the OpenAPI document.
* Migration 098 backfills `created_at` (from `updated_at`, else now) on `slide_library`, `slide_collections` and `image_library`, makes it NOT NULL, folds `image_library.uploaded_by` to the normalized address and adds four keyset indexes. Migration 097 adds `idx_presentations_trash_keyset` for the trash list.

### Added

* Home, shared-with-me and the trash page on the list-page contract (B821) ([#1821](https://github.com/jaapstronks/deckyard/issues/1821)) ([9fb4880](https://github.com/jaapstronks/deckyard/commit/9fb4880d82f2df5fcc737dfdbc8706644542fcab))
* slide library, collections and image library on the list-page contract (B822) ([#1823](https://github.com/jaapstronks/deckyard/issues/1823)) ([f4d938f](https://github.com/jaapstronks/deckyard/commit/f4d938f4f30fc5f4f48f198d3063e603a9f10303))


## [1.85.0](https://github.com/jaapstronks/deckyard/compare/v1.84.0...v1.85.0) (2026-10-22)


### ⚠ BREAKING CHANGES

* the deck list is one SQL query, paged by keyset (B820) ([#1819](https://github.com/jaapstronks/deckyard/issues/1819))
* `GET /api/v1/presentations` moves onto the list-page contract: `{ limit, cursor }` in, `{ presentations, nextCursor }` out, ordered `(modified_at desc, id desc)`. `offset` and `pagination` are gone; `offset` is refused with 400 and `use: 'cursor'`, and `limit` outside 1..100 is refused with 400 instead of clamped.
* MCP `list_presentations` loses `total` and takes `cursor` / returns `nextCursor`.
* Migration 096 backfills `presentations.modified_at` from `created_at`, makes it NOT NULL and replaces `idx_presentations_modified` with `idx_presentations_list_keyset` (`(organization_id, modified_at DESC, id DESC) WHERE trashed_at IS NULL`).

### Added

* the deck list is one SQL query, paged by keyset (B820) ([#1819](https://github.com/jaapstronks/deckyard/issues/1819)) ([3ede840](https://github.com/jaapstronks/deckyard/commit/3ede840cb8f48e5c46dde3abc96b6c50a4a026c0))

## [1.84.0](https://github.com/jaapstronks/deckyard/compare/v1.83.5...v1.84.0) (2026-10-22)


### Added

* the notification inbox loads past its first twenty, on one list-page contract (B819) ([#1814](https://github.com/jaapstronks/deckyard/issues/1814)) ([2347847](https://github.com/jaapstronks/deckyard/commit/2347847cc70de5d0d6b66ee56db3aa6502fb6ee7))


### Fixed

* a theme naming a title type this instance lacks no longer breaks deck creation (B832) ([#1815](https://github.com/jaapstronks/deckyard/issues/1815)) ([a4f7a3d](https://github.com/jaapstronks/deckyard/commit/a4f7a3d07088481c7b42ed2931133aefde0946fd))

## [1.83.5](https://github.com/jaapstronks/deckyard/compare/v1.83.4...v1.83.5) (2026-10-22)


### Fixed

* a chart beside text is cut out of its page, and a repeated logo is left out (B831) ([#1812](https://github.com/jaapstronks/deckyard/issues/1812)) ([ddaf3c0](https://github.com/jaapstronks/deckyard/commit/ddaf3c08cb8c9a65a989f23585078d4842003a7c))
* a page with a picture has no second home without it, and the report carries error codes (B826) ([#1808](https://github.com/jaapstronks/deckyard/issues/1808)) ([2fb7f5d](https://github.com/jaapstronks/deckyard/commit/2fb7f5d1674b2e7e1cd6c3cf6f57dbc538487276))
* an imported slide follows the layout and background of its page (B830) ([#1811](https://github.com/jaapstronks/deckyard/issues/1811)) ([d6a2cae](https://github.com/jaapstronks/deckyard/commit/d6a2caee55ffd6c83e9e4fdd32572269da1deaa9))
* derived background keys are machine values, not translatable text (B818) ([#1806](https://github.com/jaapstronks/deckyard/issues/1806)) ([1ea5732](https://github.com/jaapstronks/deckyard/commit/1ea57320aa45515ff104f85531509a13cd655f3b))

## [1.83.4](https://github.com/jaapstronks/deckyard/compare/v1.83.3...v1.83.4) (2026-10-21)


### Fixed

* the translation view shows fields with text by default and drops "No suggestion yet" (B815) ([#1803](https://github.com/jaapstronks/deckyard/issues/1803)) ([a4f5436](https://github.com/jaapstronks/deckyard/commit/a4f543665c0721c66b4caddb4976e33e13a108b6))

## [1.83.3](https://github.com/jaapstronks/deckyard/compare/v1.83.2...v1.83.3) (2026-10-21)


### Security

* withdraw generated previews from a remote origin (B806) ([#1800](https://github.com/jaapstronks/deckyard/issues/1800)) ([100fc33](https://github.com/jaapstronks/deckyard/commit/100fc33efc6f8f2f187c76b02ed728912daf2b75))

## [1.83.2](https://github.com/jaapstronks/deckyard/compare/v1.83.1...v1.83.2) (2026-10-21)


### Fixed

* a typed write in the translation view no longer stamps provenance (B817) ([#1801](https://github.com/jaapstronks/deckyard/issues/1801)) ([788f09c](https://github.com/jaapstronks/deckyard/commit/788f09c8acb5fc49932f1b3aae8e19c88ad61607))

## [1.83.1](https://github.com/jaapstronks/deckyard/compare/v1.83.0...v1.83.1) (2026-10-21)


### Fixed

* duplicate names every language version and the translate view saves source-language slide text (B816) ([#1797](https://github.com/jaapstronks/deckyard/issues/1797)) ([27505fa](https://github.com/jaapstronks/deckyard/commit/27505fad7fd59da92c99f290ec15f62b78198cda))

## [1.83.0](https://github.com/jaapstronks/deckyard/compare/v1.82.0...v1.83.0) (2026-10-21)


### Added

* edit the permissions of an existing API key (B813) ([#1793](https://github.com/jaapstronks/deckyard/issues/1793)) ([303051e](https://github.com/jaapstronks/deckyard/commit/303051e5e30bfa682666064451fcc14160dfa246))


### Fixed

* give the deck-settings capture a viewport its General section fits in (B812) ([#1792](https://github.com/jaapstronks/deckyard/issues/1792)) ([c629830](https://github.com/jaapstronks/deckyard/commit/c6298307de8e76f768eae99d8dee55980931a8ad))
* skip follow-up CI jobs when a run is cancelled (B814) ([#1794](https://github.com/jaapstronks/deckyard/issues/1794)) ([c445054](https://github.com/jaapstronks/deckyard/commit/c4450540d1263143b776b63b4ca487be641a9de6))

## [1.82.0](https://github.com/jaapstronks/deckyard/compare/v1.81.0...v1.82.0) (2026-10-21)


### Added

* give the sandbox banner a self-host exit (A4) ([#1791](https://github.com/jaapstronks/deckyard/issues/1791)) ([dfa3d6b](https://github.com/jaapstronks/deckyard/commit/dfa3d6b6d49184912a8e4bdf1c165d67b0e3cc81))


### Fixed

* insert between slides from a thin seam instead of a fixed strip (B497) ([#1788](https://github.com/jaapstronks/deckyard/issues/1788)) ([d12a470](https://github.com/jaapstronks/deckyard/commit/d12a470ad013c0f3efac667c6a7a7abf2604d941))
* size slide-list thumbnails from their rendered width (B810) ([#1790](https://github.com/jaapstronks/deckyard/issues/1790)) ([21edb1a](https://github.com/jaapstronks/deckyard/commit/21edb1a41c8bc9733d43e92c94a501f7b3914552))

## [1.81.0](https://github.com/jaapstronks/deckyard/compare/v1.80.0...v1.81.0) (2026-10-21)


### Added

* let MCP agents share a deck privately with a colleague (B807) ([#1786](https://github.com/jaapstronks/deckyard/issues/1786)) ([9390ec0](https://github.com/jaapstronks/deckyard/commit/9390ec09619c4a9564fb8bee30f8f05d6a39ad68))

## [1.80.0](https://github.com/jaapstronks/deckyard/compare/v1.79.0...v1.80.0) (2026-10-21)


### Added

* give deck settings an addressable pane in the editor (B804) ([#1782](https://github.com/jaapstronks/deckyard/issues/1782)) ([30b2549](https://github.com/jaapstronks/deckyard/commit/30b254943654ce9b5b38b95c8884f3580634e636))


### Security

* drop the share-link verification log and its route (B784) ([#1783](https://github.com/jaapstronks/deckyard/issues/1783)) ([4dc5468](https://github.com/jaapstronks/deckyard/commit/4dc5468abba4e0db24847cf8183c8b92258d8733))

## [1.79.0](https://github.com/jaapstronks/deckyard/compare/v1.78.0...v1.79.0) (2026-10-20)


### Added

* make settings navigation addressable and keep form edits safe (B805) ([#1779](https://github.com/jaapstronks/deckyard/issues/1779)) ([c42e1b9](https://github.com/jaapstronks/deckyard/commit/c42e1b9216f209acfbcb5585509956bf1ff7bd2b))


### Security

* keep revoked-link attempt records for the notification window only (B785) ([#1781](https://github.com/jaapstronks/deckyard/issues/1781)) ([10c020c](https://github.com/jaapstronks/deckyard/commit/10c020cf77c1c0a3339c18512b6f2fe890947c30))

## [1.78.0](https://github.com/jaapstronks/deckyard/compare/v1.77.5...v1.78.0) (2026-10-20)


### Added

* group settings by scope and preserve policy boundaries ([#1772](https://github.com/jaapstronks/deckyard/issues/1772)) ([34becc5](https://github.com/jaapstronks/deckyard/commit/34becc508540861da484c1588426ac2054871ef4))


### Security

* project public previews and refuse stale publication rasters ([#1777](https://github.com/jaapstronks/deckyard/issues/1777)) ([600400e](https://github.com/jaapstronks/deckyard/commit/600400eb6296d61c11d8d414c076b4de63a7d63a))

## [1.77.5](https://github.com/jaapstronks/deckyard/compare/v1.77.4...v1.77.5) (2026-10-20)


### Security

* preserve reader audience through exports and queued downloads ([#1775](https://github.com/jaapstronks/deckyard/issues/1775)) ([30842ab](https://github.com/jaapstronks/deckyard/commit/30842ab14e7e1cf9578c14bb0827a599af85e098))

## [1.77.4](https://github.com/jaapstronks/deckyard/compare/v1.77.3...v1.77.4) (2026-10-20)


### Fixed

* project follow audience data and state (B769.2) ([#1773](https://github.com/jaapstronks/deckyard/issues/1773)) ([75e5695](https://github.com/jaapstronks/deckyard/commit/75e5695b59e87d24589561628339edde0cce3fa3))

## [1.77.3](https://github.com/jaapstronks/deckyard/compare/v1.77.2...v1.77.3) (2026-10-20)


### Fixed

* keep author notes and hidden slides out of reader JSON and MCP ([#1770](https://github.com/jaapstronks/deckyard/issues/1770)) ([8f4160c](https://github.com/jaapstronks/deckyard/commit/8f4160c3c6f187f9ca8e50b4f8a3de59a2b4fa0b))

## [1.77.2](https://github.com/jaapstronks/deckyard/compare/v1.77.1...v1.77.2) (2026-10-20)


### Fixed

* validate collaboration WebSocket origins ([#1767](https://github.com/jaapstronks/deckyard/issues/1767)) ([3ba480f](https://github.com/jaapstronks/deckyard/commit/3ba480f3e0e54d689d37e5e200311030b822fa94))

## [1.77.1](https://github.com/jaapstronks/deckyard/compare/v1.77.0...v1.77.1) (2026-10-20)


### Fixed

* normalize legacy background text through deck and collab reads ([#1766](https://github.com/jaapstronks/deckyard/issues/1766)) ([a99c569](https://github.com/jaapstronks/deckyard/commit/a99c569a1aba8f23bb8a5da0ad1090b7e6915ee8))
* translate large decks in saved batches ([#1763](https://github.com/jaapstronks/deckyard/issues/1763)) ([2511ed0](https://github.com/jaapstronks/deckyard/commit/2511ed0ef6853129b74f2afca2484ea96fbdf90a))

## [1.77.0](https://github.com/jaapstronks/deckyard/compare/v1.76.0...v1.77.0) (2026-10-20)


### Added

* add creation view screenshot recipes (B798) ([#1756](https://github.com/jaapstronks/deckyard/issues/1756)) ([e48ff29](https://github.com/jaapstronks/deckyard/commit/e48ff29e9810adb5db16b028e66ec7927bea5d21))

## [1.76.0](https://github.com/jaapstronks/deckyard/compare/v1.75.0...v1.76.0) (2026-10-19)


### Added

* **ai:** a report in two columns reaches the AI column by column (B777) ([#1741](https://github.com/jaapstronks/deckyard/issues/1741)) ([216bf56](https://github.com/jaapstronks/deckyard/commit/216bf56ba3b2f1b873856f6cfff235f058f5941e))
* **ai:** a report PDF reaches the AI as a document with headings (B773) ([#1735](https://github.com/jaapstronks/deckyard/issues/1735)) ([a8950c3](https://github.com/jaapstronks/deckyard/commit/a8950c3e5753ea76ecc9a5e2d31bfa5a83ee85fe))
* **ai:** a Word document keeps its headings and lists (B774) ([#1740](https://github.com/jaapstronks/deckyard/issues/1740)) ([1682290](https://github.com/jaapstronks/deckyard/commit/1682290966e54c26682fab8783cd89b8fc5ebaf7))
* **ai:** images from a source document are candidates the AI places (B775) ([#1736](https://github.com/jaapstronks/deckyard/issues/1736)) ([c4352c7](https://github.com/jaapstronks/deckyard/commit/c4352c773ee957fa14a10ae83510e532905e3a7a))
* **ai:** send Word sources as continuous documents ([#1742](https://github.com/jaapstronks/deckyard/issues/1742)) ([0ab6ccf](https://github.com/jaapstronks/deckyard/commit/0ab6ccf32a475e5ebfb793c4838aef2c9df8fc14))
* **editor:** navigate slides in the translation view (B764) ([#1731](https://github.com/jaapstronks/deckyard/issues/1731)) ([fc4aef7](https://github.com/jaapstronks/deckyard/commit/fc4aef724765e231deb5df39862e1fb683b7badd))
* preview slide translations before accepting them (B478) ([e76b48e](https://github.com/jaapstronks/deckyard/commit/e76b48e14fd879086baecec746eb140f4519c59d))
* track translation source provenance per field ([#1749](https://github.com/jaapstronks/deckyard/issues/1749)) ([be2cdb9](https://github.com/jaapstronks/deckyard/commit/be2cdb9c51ba2c6572d796a30046620b8b45a05c))


### Fixed

* **ai:** the AI route reads a PDF without its footnotes (B772) ([#1733](https://github.com/jaapstronks/deckyard/issues/1733)) ([450ca29](https://github.com/jaapstronks/deckyard/commit/450ca296d9e63a28ebe20654dec6e9af2e10212b))
* align v1 slide type catalogue with organization registry ([#1745](https://github.com/jaapstronks/deckyard/issues/1745)) ([a035828](https://github.com/jaapstronks/deckyard/commit/a035828acbeeb7c8bf7fcfa379bc9be0961a999a))
* **doctor:** detect unwritable thumbnail cache (B779) ([#1743](https://github.com/jaapstronks/deckyard/issues/1743)) ([e6ba6ea](https://github.com/jaapstronks/deckyard/commit/e6ba6ea9f3cbb8a55b6f05e4a2298b2211bd1efa))
* frame slides panel docs capture in editor (B797) ([#1754](https://github.com/jaapstronks/deckyard/issues/1754)) ([def150a](https://github.com/jaapstronks/deckyard/commit/def150a377e7908d2daf7e7591dceecfa656bd36))
* **i18n:** an icon name is not untranslated text (B770) ([#1734](https://github.com/jaapstronks/deckyard/issues/1734)) ([5b362a8](https://github.com/jaapstronks/deckyard/commit/5b362a837fa08c521bcd829c48193fd725274448))
* **import:** chart labels in a tagged PDF come out once (B778) ([#1739](https://github.com/jaapstronks/deckyard/issues/1739)) ([cf0aec7](https://github.com/jaapstronks/deckyard/commit/cf0aec7e839788bc40c2cd0c3bc3565a25da75b0))
* share confirmed image upload transport (B781) ([#1744](https://github.com/jaapstronks/deckyard/issues/1744)) ([0c8ca60](https://github.com/jaapstronks/deckyard/commit/0c8ca602f14aa3e8f8f61640037fa93e7f967c27))

## [1.75.0](https://github.com/jaapstronks/deckyard/compare/v1.74.0...v1.75.0) (2026-10-18)


### Added

* **editor:** translate the whole deck side by side (B763) ([#1730](https://github.com/jaapstronks/deckyard/issues/1730)) ([f1f5434](https://github.com/jaapstronks/deckyard/commit/f1f5434dc261e432bd391ef8018d52a54dc9e2e2))
* **editor:** write text into any language version, not only the active one (B762) ([#1728](https://github.com/jaapstronks/deckyard/issues/1728)) ([a3a7ab8](https://github.com/jaapstronks/deckyard/commit/a3a7ab833a8315e19e2ddfbaab3bfb48a1844c49))


### Fixed

* **ai:** the slide carries the core again, the notes the explanation (B765) ([#1725](https://github.com/jaapstronks/deckyard/issues/1725)) ([66d68c6](https://github.com/jaapstronks/deckyard/commit/66d68c667b08319d227e57471b2638c5c4aa6aff))


### Security

* the AI notes per slide stay with the author (B767) ([#1729](https://github.com/jaapstronks/deckyard/issues/1729)) ([fc02f07](https://github.com/jaapstronks/deckyard/commit/fc02f075213322ac20ac9e1cf544f576e5672707))


### Changed

* **ai:** phase 2 sends its rules and catalog as a cached prefix (B766) ([#1727](https://github.com/jaapstronks/deckyard/issues/1727)) ([988a339](https://github.com/jaapstronks/deckyard/commit/988a339ec295fd5aac267544b6f9605da2760a49))

## [1.74.0](https://github.com/jaapstronks/deckyard/compare/v1.73.0...v1.74.0) (2026-10-18)


### Added

* import an existing slide PDF as editable slides (B752) ([#1717](https://github.com/jaapstronks/deckyard/issues/1717)) ([ab67b31](https://github.com/jaapstronks/deckyard/commit/ab67b31e95a7e8eb90cf605d1b3898a39a9eb290))
* offer "as editable slides" beside "as images" when importing a deck (B753) ([#1718](https://github.com/jaapstronks/deckyard/issues/1718)) ([e99b319](https://github.com/jaapstronks/deckyard/commit/e99b3199b1d5bb7c563e3529f51c9cf2a26b61f2))
* read a slide PDF's page structure without a browser (B751) ([30d1acd](https://github.com/jaapstronks/deckyard/commit/30d1acd0e5f08961f78b670d1fd82f53460be1be))


### Fixed

* a password-protected share link unfurls without the deck title (B750) ([#1721](https://github.com/jaapstronks/deckyard/issues/1721)) ([3ed4fb1](https://github.com/jaapstronks/deckyard/commit/3ed4fb1a5be1bdfd82ba38ec6a6ebeda2c09e585))
* file and Notion imports keep notes, theme context and review metadata (B757) ([#1720](https://github.com/jaapstronks/deckyard/issues/1720)) ([0f19887](https://github.com/jaapstronks/deckyard/commit/0f198877133f2351ee9788d2c708dc829b40aed7))
* make the two comment scopes visible in the pane, on the canvas and for readers (B747) ([#1714](https://github.com/jaapstronks/deckyard/issues/1714)) ([431c0e5](https://github.com/jaapstronks/deckyard/commit/431c0e5ad2c2135eb14aecf715dfee1e2d16cdf0))
* name comment markers by author and comment start (B746) ([#1712](https://github.com/jaapstronks/deckyard/issues/1712)) ([8c63e41](https://github.com/jaapstronks/deckyard/commit/8c63e411367605b2ef6abf82b5df51b3dd6aedfc))
* one generation pipeline behind the wizard and MCP (B756) ([ce47a6d](https://github.com/jaapstronks/deckyard/commit/ce47a6daf2c76019a5ae70d9bd5b3a989399ef30))
* one progress sequence for file, Notion and wizard imports (B758) ([#1722](https://github.com/jaapstronks/deckyard/issues/1722)) ([95d1d7c](https://github.com/jaapstronks/deckyard/commit/95d1d7c75e5c9e9d9bc789ca25c8e3547d047018))
* slide-type hints, countdown controls and list names follow the deck language (B749) ([#1716](https://github.com/jaapstronks/deckyard/issues/1716)) ([b5a1043](https://github.com/jaapstronks/deckyard/commit/b5a104395a46c9abe15068947751f6ec4e61a551))
* the JSON and public v1 wizards run the one generation pipeline (B759) ([#1723](https://github.com/jaapstronks/deckyard/issues/1723)) ([b37dd27](https://github.com/jaapstronks/deckyard/commit/b37dd276d7c4717d3869393f6ae55933396f7830))


### Security

* a share link's password guards its guest discussion and its revoked notice (B761) ([#1724](https://github.com/jaapstronks/deckyard/issues/1724)) ([2911bb6](https://github.com/jaapstronks/deckyard/commit/2911bb6c868827a9d6646e18a6194039dd7d756f))

## [1.73.0](https://github.com/jaapstronks/deckyard/compare/v1.72.0...v1.73.0) (2026-10-17)


### Added

* **ai:** a list holds only its own kind; remarks about it move out (B596) ([#1698](https://github.com/jaapstronks/deckyard/issues/1698)) ([e663dcc](https://github.com/jaapstronks/deckyard/commit/e663dcc41662953fe5a7fd7e5c5c56a1e265339a))
* import an existing deck as image slides into a new deck (B306) ([#1699](https://github.com/jaapstronks/deckyard/issues/1699)) ([e93ded7](https://github.com/jaapstronks/deckyard/commit/e93ded7a2d363841f0b26a7ec54fe2454576fd07))
* the creation view offers generate and import as two routes before the file (B306) ([#1701](https://github.com/jaapstronks/deckyard/issues/1701)) ([4847466](https://github.com/jaapstronks/deckyard/commit/4847466431675e626b9eca3979145cb978b14481))
* the slide menu follows the keyboard (B734) ([#1695](https://github.com/jaapstronks/deckyard/issues/1695)) ([dd73ffd](https://github.com/jaapstronks/deckyard/commit/dd73ffdf8b9c53564d8ca72a838bc7fdafcc831c))


### Fixed

* a withdrawn share link unfurls generically and the fallback line follows the deck language (B745) ([#1708](https://github.com/jaapstronks/deckyard/issues/1708)) ([cedc7b8](https://github.com/jaapstronks/deckyard/commit/cedc7b868ac5764046aa2d60ea53a8ec891c5e31))
* a write without i18n lands in the dominant language version (B740) ([#1705](https://github.com/jaapstronks/deckyard/issues/1705)) ([da47e71](https://github.com/jaapstronks/deckyard/commit/da47e71e4e0841b5e71ec36c04e93d6a87721da3))
* an empty background renders the type's own standard (B733) ([#1700](https://github.com/jaapstronks/deckyard/issues/1700)) ([b0fd887](https://github.com/jaapstronks/deckyard/commit/b0fd88744d94d63f28f5ef2567de75a0cba5d5f2))
* author words in the editor: no format in labels, no uploads path, three schema words renamed (B742) ([#1710](https://github.com/jaapstronks/deckyard/issues/1710)) ([3a38080](https://github.com/jaapstronks/deckyard/commit/3a38080a67ee9d829c36d527b697878987e21662))
* one theme card shows the real title slide in the creation view and on Home (B743) ([#1711](https://github.com/jaapstronks/deckyard/issues/1711)) ([62b5c30](https://github.com/jaapstronks/deckyard/commit/62b5c30551876574bff413612de56f2e948c0c99))
* remote slide updates follow the server's slide order (B739) ([#1704](https://github.com/jaapstronks/deckyard/issues/1704)) ([61fa03c](https://github.com/jaapstronks/deckyard/commit/61fa03c93b8661ed73b6c92ce1daef608d0ae22b))
* route five i18n leaks through keys and make the audit catch the shape (B741) ([#1706](https://github.com/jaapstronks/deckyard/issues/1706)) ([29e965e](https://github.com/jaapstronks/deckyard/commit/29e965e87ee773721aa070a8bcd8979c69e4a569))
* routes that write a loaded deck back keep the active language version (B748) ([#1707](https://github.com/jaapstronks/deckyard/issues/1707)) ([9e2e0b3](https://github.com/jaapstronks/deckyard/commit/9e2e0b3f34b789349989aac7dce7f063189ceff5))
* the image width on image-text has one home, the split tiles (B731) ([#1697](https://github.com/jaapstronks/deckyard/issues/1697)) ([ddc4f34](https://github.com/jaapstronks/deckyard/commit/ddc4f342c9b14ce1f62b26fc18bfc3c8041d815a))
* the inspector drawer starts below 1024, so 1024 gets the desktop (B728) ([#1702](https://github.com/jaapstronks/deckyard/issues/1702)) ([cef57c2](https://github.com/jaapstronks/deckyard/commit/cef57c2765601d8232e2b79fee819200b5d61b97))
* the share dialog opens on Guests, keeps access in view and folds the extras (B744) ([#1709](https://github.com/jaapstronks/deckyard/issues/1709)) ([01b886b](https://github.com/jaapstronks/deckyard/commit/01b886b86b973cb5372a5add1fb2fbc31015a15a))

## [1.72.0](https://github.com/jaapstronks/deckyard/compare/v1.71.0...v1.72.0) (2026-10-17)


### Added

* canvas fields in the Tab order, Enter edits, Escape returns (B725) ([#1690](https://github.com/jaapstronks/deckyard/issues/1690)) ([3e75cb7](https://github.com/jaapstronks/deckyard/commit/3e75cb7393b758490c9b3de0b5de5d67fdc72b51))
* empty canvas fields carry a name, ghost labels in Dutch (B732) ([#1694](https://github.com/jaapstronks/deckyard/issues/1694)) ([9c35fac](https://github.com/jaapstronks/deckyard/commit/9c35facd67cbfd45120862783bd3994812fcd3d8))
* lead with the image card while the image is empty, one card per image (D347, B723) ([#1693](https://github.com/jaapstronks/deckyard/issues/1693)) ([e4b9a6a](https://github.com/jaapstronks/deckyard/commit/e4b9a6ad1f6f6ca5b8709c47cc2d78ec2bb74161))
* mark the default option and offer "Back to default" on a deviation (B722) ([#1689](https://github.com/jaapstronks/deckyard/issues/1689)) ([469e1a0](https://github.com/jaapstronks/deckyard/commit/469e1a0d0bd4a16eaaead6e23b1ae84259bdecb6))
* one focus ring from the app tokens on every stop (B727) ([#1692](https://github.com/jaapstronks/deckyard/issues/1692)) ([d7f9ad3](https://github.com/jaapstronks/deckyard/commit/d7f9ad38b743d5ef268ebb625e5f8cd89516fb92))
* show export, import and AI progress in one loading modal with cancel (B716) ([#1682](https://github.com/jaapstronks/deckyard/issues/1682)) ([629252c](https://github.com/jaapstronks/deckyard/commit/629252cf540b0e0e03fe356e1cd644d2438d7bce))
* the slide list is one Tab stop with arrow keys (B726) ([#1691](https://github.com/jaapstronks/deckyard/issues/1691)) ([ec2ceae](https://github.com/jaapstronks/deckyard/commit/ec2ceaea0b0fe9fa622865384e400ed62a07c050))
* turn block alignment in "This text" into an action to the Layout row (B721) ([#1687](https://github.com/jaapstronks/deckyard/issues/1687)) ([f78d039](https://github.com/jaapstronks/deckyard/commit/f78d03965739e0854e4b7d4231f72ace507e00b8))


### Fixed

* downsample images in the HTML export and the published page (B717) ([#1679](https://github.com/jaapstronks/deckyard/issues/1679)) ([18ad3fd](https://github.com/jaapstronks/deckyard/commit/18ad3fdf53452955b220fab256bf5731e332a36e))
* downsample images in the PNG preview page (B729) ([#1683](https://github.com/jaapstronks/deckyard/issues/1683)) ([6302a21](https://github.com/jaapstronks/deckyard/commit/6302a2159edd7d05d082222c54924e3de1f20102))
* drop the literal "null" above the image library search (B720) ([#1685](https://github.com/jaapstronks/deckyard/issues/1685)) ([1915baa](https://github.com/jaapstronks/deckyard/commit/1915baa182129cdcfd9e4ab97f5148932da81f8f))
* let an inspector click land right after typing on the canvas (B730) ([#1684](https://github.com/jaapstronks/deckyard/issues/1684)) ([430252a](https://github.com/jaapstronks/deckyard/commit/430252ac436f99cf74e80a93731312ebe9af7382))
* name stored theme slugs at boot and refuse them on library create (B718) ([#1686](https://github.com/jaapstronks/deckyard/issues/1686)) ([ef63ce9](https://github.com/jaapstronks/deckyard/commit/ef63ce9db01f789ac50ca4068fdcd637173f653d))
* one label per scope in the inspector (B724) ([#1688](https://github.com/jaapstronks/deckyard/issues/1688)) ([5d42421](https://github.com/jaapstronks/deckyard/commit/5d42421f78c002188c1435f28415da77b6147ad9))
* show a style or layout commit on the canvas during an inline edit (B719) ([#1680](https://github.com/jaapstronks/deckyard/issues/1680)) ([3f78a98](https://github.com/jaapstronks/deckyard/commit/3f78a988b134dc2ab51b19d89318a41ee245e9b8))

## [1.71.0](https://github.com/jaapstronks/deckyard/compare/v1.70.0...v1.71.0) (2026-10-16)


### Added

* edit a slide's content as a form in the canvas column, the Fields tab replaces the All text modal (B703) ([#1668](https://github.com/jaapstronks/deckyard/issues/1668)) ([86f73a0](https://github.com/jaapstronks/deckyard/commit/86f73a0914509948f4d75532b1e881c02137acfd))
* fold slide-type presets into one tile per type with a variants row (B709) ([#1670](https://github.com/jaapstronks/deckyard/issues/1670)) ([453c9e6](https://github.com/jaapstronks/deckyard/commit/453c9e6bdb11caac79567a723ba66a3f6c4e5cbe))
* fold the library editor into the Fields form and drop the bulk surface (B703 PR 4) ([#1674](https://github.com/jaapstronks/deckyard/issues/1674)) ([c612f15](https://github.com/jaapstronks/deckyard/commit/c612f15946860403806fb0dcf8e672d3b58acaeb))
* give chart data one route, live in the data editor with Done (B707) ([#1666](https://github.com/jaapstronks/deckyard/issues/1666)) ([0024ced](https://github.com/jaapstronks/deckyard/commit/0024ced08477a3ed907a97ea1ea651d483b19480))
* move Layout into the inspector, make the type pill a menu and give the slide actions to the slide list (B703 PR 3) ([#1673](https://github.com/jaapstronks/deckyard/issues/1673)) ([afcfdbd](https://github.com/jaapstronks/deckyard/commit/afcfdbd815d637c87733e917a58434c24fc22038))
* open the slide picker on "Start here" and drop the library strip (B710) ([#1671](https://github.com/jaapstronks/deckyard/issues/1671)) ([9a36abd](https://github.com/jaapstronks/deckyard/commit/9a36abd6273324825225176c9f1216aa5377e6bd))
* split the Media shelf into "One image" and "Collection", and name team cards "Image cards" (B711) ([#1669](https://github.com/jaapstronks/deckyard/issues/1669)) ([8dec54e](https://github.com/jaapstronks/deckyard/commit/8dec54ebd1e11f016ca59dfbe2c53d6abbcc8a5a))


### Fixed

* let deck-card thumbnails say pending or unavailable, and the doctor launch the browser (B283) ([#1676](https://github.com/jaapstronks/deckyard/issues/1676)) ([b797476](https://github.com/jaapstronks/deckyard/commit/b79747612b71ebf02cb5b0e0bbb25d9da3c06387))
* let every export modal row fetch its own file instead of opening a blank tab (B715) ([#1678](https://github.com/jaapstronks/deckyard/issues/1678)) ([457dbac](https://github.com/jaapstronks/deckyard/commit/457dbace121925db0d47b9fa194ead946a042910))
* let the core prose guards skip fork-owned paths (B712) ([#1672](https://github.com/jaapstronks/deckyard/issues/1672)) ([af34189](https://github.com/jaapstronks/deckyard/commit/af3418907bf7bf676c7707316213f1217fa0ad4b))
* let the shared export browser remember only a live Chrome (B714) ([#1677](https://github.com/jaapstronks/deckyard/issues/1677)) ([64a36d0](https://github.com/jaapstronks/deckyard/commit/64a36d09d7f606710ce484735a906bddaacc9bd1))
* point capture recipes at the column tabs, the Fields view and the AI box ([#1675](https://github.com/jaapstronks/deckyard/issues/1675)) ([dbceca1](https://github.com/jaapstronks/deckyard/commit/dbceca1dfb6ee4eaa0af4e85ba2e1c0d9fb3dfff))

## [1.70.0](https://github.com/jaapstronks/deckyard/compare/v1.69.1...v1.70.0) (2026-10-15)


### Added

* head the canvas and inspector columns with tabs, three editor tones ([#1662](https://github.com/jaapstronks/deckyard/issues/1662)) ([3513afd](https://github.com/jaapstronks/deckyard/commit/3513afdc0620747a4a254ffac6d5637f0ca0a82d))
* keep the speaker notes when importing slides as images (PDF + PowerPoint) ([ea77cbb](https://github.com/jaapstronks/deckyard/commit/ea77cbb3a77de629b686609bd6d27f9293618dde))
* make the inspector a drawer at 1024px and below, the canvas keeps the height (B708) ([#1664](https://github.com/jaapstronks/deckyard/issues/1664)) ([4195dd2](https://github.com/jaapstronks/deckyard/commit/4195dd20a072ad42fbcd7df2f9dd20c0c629de3a))
* open an image slide's inspector on the image itself (B705) ([#1665](https://github.com/jaapstronks/deckyard/issues/1665)) ([d0bcc39](https://github.com/jaapstronks/deckyard/commit/d0bcc39c98c61fa935ffa1732aa6f64072339cec))
* tab through every canvas field and ghost, show ghosts while editing ([#1661](https://github.com/jaapstronks/deckyard/issues/1661)) ([242ba63](https://github.com/jaapstronks/deckyard/commit/242ba63278dd3e18a7b6c7fbda0175ae8c760301))


### Fixed

* name the image width 37% · 50% · 63% in the layout switcher and the inspector (B706) ([d3e2811](https://github.com/jaapstronks/deckyard/commit/d3e28116b032b7e25b40076513cdaa141957e8aa))
* read a PowerPoint import in deck order and pair notes through the relationships ([#1660](https://github.com/jaapstronks/deckyard/issues/1660)) ([5b9333b](https://github.com/jaapstronks/deckyard/commit/5b9333b48bd26c0d9d8c7610cf613a5a175e5247))
* stop the sandbox compose file defaulting to a removed theme ([#1658](https://github.com/jaapstronks/deckyard/issues/1658)) ([c901094](https://github.com/jaapstronks/deckyard/commit/c90109411d986ae04dbc4d5c3650c7e5ff34a8eb))

## [1.69.1](https://github.com/jaapstronks/deckyard/compare/v1.69.0...v1.69.1) (2026-10-15)


### Fixed

* compare server addresses bare in the client, fold only typed input ([#1654](https://github.com/jaapstronks/deckyard/issues/1654)) ([6815abf](https://github.com/jaapstronks/deckyard/commit/6815abfa990fd5e3857edec7c4899e99cd6b8d15))
* import a PDF as images without navigating to it ([#1656](https://github.com/jaapstronks/deckyard/issues/1656)) ([1cd4ba9](https://github.com/jaapstronks/deckyard/commit/1cd4ba9b1844d914857dd935057888028c42ddbb))

## [1.69.0](https://github.com/jaapstronks/deckyard/compare/v1.68.0...v1.69.0) (2026-10-15)


### ⚠ BREAKING CHANGES

* `server/utils/normalize.js` no longer exports `normalizeEmail`; import it from `shared/email.js`. Migration 092 rewrites the casing of stored e-mail addresses in users, user_settings, presentation_collaborators, presentations.trashed_by, presentation_versions, slide_library, slide_collections and view_sessions.

### Added

* create the first admin from AUTH_ADMIN_EMAIL on a fresh install ([#1647](https://github.com/jaapstronks/deckyard/issues/1647)) ([a62fbea](https://github.com/jaapstronks/deckyard/commit/a62fbeab09561094bf553db5b1281f10431ca459))


### Fixed

* fold e-mail addresses once, in shared/email.js ([#1652](https://github.com/jaapstronks/deckyard/issues/1652)) ([5f11cc7](https://github.com/jaapstronks/deckyard/commit/5f11cc7ad3cbf69b5f915d6e9df551063a0162fc))
* leave hidden slides out of every language version for viewers ([#1650](https://github.com/jaapstronks/deckyard/issues/1650)) ([5d82604](https://github.com/jaapstronks/deckyard/commit/5d826044b65003a3ec8d8b974f741d9adeb62c8e))
* let itemLabelField name an item by any readable string ([#1653](https://github.com/jaapstronks/deckyard/issues/1653)) ([48e166e](https://github.com/jaapstronks/deckyard/commit/48e166e9a14c1d431f13fe420c46edef3c1770be))
* run converter imports through the shared field validation ([#1645](https://github.com/jaapstronks/deckyard/issues/1645)) ([112388e](https://github.com/jaapstronks/deckyard/commit/112388e03344446fc74a15932d1d9bdad002a5d8))

## [1.68.0](https://github.com/jaapstronks/deckyard/compare/v1.67.0...v1.68.0) (2026-10-14)


### ⚠ BREAKING CHANGES

* Removed checkRateLimitRedis(key, { capacity, windowSeconds }) from server/utils/rate-limit-redis.js; forks must use allowRequestRedisDetails(key, { capacity, refillPerSec }). Redis rate limiting now uses token-bucket semantics and the ratelimit:token-bucket: namespace.
* Fork impact, with no aliases at the old names:

  | Module | Change |
  | --- | --- |
  | `server/utils/rate-limit-redis.js` | `checkRateLimitRedis(key, { capacity, windowSeconds })` is removed; use `allowRequestRedisDetails(key, { capacity, refillPerSec }, runWithRedis?)`. Keys live under `ratelimit:token-bucket:`; old keys expire on their own |
  | `server/routes/api/admin-users.js` | Admin user creation uses the shared limiter: burst 20, refill 20 per hour, keyed by admin email across organizations (was a per-process hourly counter) |
  | `shared/slide-types/semantic-projection.js` | The projection option `slideIds` is renamed `slideJumps` (`{ deck, document }`, from `slideJumpsFor()`); `#N` always means the Nth slide of the stored deck, and a renderer without the deck order renders no link |
  | `server/export/pptx.js` | `buildPptxBuffer` / `buildEditablePptxBuffer` take the stored deck and leave live-only slides out themselves; print/PDF routes pass the stored deck to `buildPrintHtml`. View-only responses pin jumps with `pinSlideJumps()` (`shared/slide-types/deck.js`) |

### Fixed

* export in-deck slide jumps in the portable positional form ([#1643](https://github.com/jaapstronks/deckyard/issues/1643)) ([129a58b](https://github.com/jaapstronks/deckyard/commit/129a58b0e50ac78dde27b45c18250bf2d3955a53))
* read #N jumps against the stored deck in PPTX, print and view-only ([#1646](https://github.com/jaapstronks/deckyard/issues/1646)) ([d99976a](https://github.com/jaapstronks/deckyard/commit/d99976a39a72d219839bedf975f374d0dc22f547))
* read #N slide jumps against the deck order in every renderer ([#1644](https://github.com/jaapstronks/deckyard/issues/1644)) ([7fef135](https://github.com/jaapstronks/deckyard/commit/7fef13583592da0fc019818dde654d237f7b9f32))
* unify request limits with atomic Redis token buckets ([#1638](https://github.com/jaapstronks/deckyard/issues/1638)) ([2ae87bf](https://github.com/jaapstronks/deckyard/commit/2ae87bf22332fa1215bafa1f7f36b1157e72c92e))
* validate declared slide fields on create and deck imports ([#1641](https://github.com/jaapstronks/deckyard/issues/1641)) ([3ad598e](https://github.com/jaapstronks/deckyard/commit/3ad598e38336c6cf4ca487adf270b6210e536211))

## [1.67.0](https://github.com/jaapstronks/deckyard/compare/v1.66.0...v1.67.0) (2026-10-13)


### ⚠ BREAKING CHANGES

* deleteOldActivityEvents, cleanupExpiredSlideLocks, listSeedThemes, resolveSeedThemeSlug, installationDefaultThemeId, replaceTagLinks and getUserIdByEmail take a scope first; withDbGuard moved to server/db/client.js, initializeStorage and closeStorage to server/db/lifecycle.js, pendingMigrationsError and strandedFileDataError to server/db/boot-check.js; __resetStorageForTests removed.
* Fork impact, with no re-export shims at the old paths:

  | Module | Change |
  | --- | --- |
  | `server/storage/activity-events.js` | `deleteOldActivityEvents(scope, olderThan)`: instance retention scope only |
  | `server/storage/slide-locks.js` | `cleanupExpiredSlideLocks(scope)`: instance retention scope only |
  | `server/storage/themes.js` | `listSeedThemes(scope)`: organization or reasoned instance scope |
  | `server/storage/settings.js` | `resolveSeedThemeSlug(scope, slug)`, `installationDefaultThemeId(scope)`: organization or reasoned instance scope |
  | `server/storage/tags.js` | `replaceTagLinks(scope, { linkTable, rowId, tagNames })`: the `orgId` field is removed; the organization comes from the scope |
  | `server/storage/utils/index.js` | `getUserIdByEmail(scope, db, email)`: the `orgId` argument is removed; the organization comes from the scope |
  | `server/db/client.js` | `withDbGuard(fallback, fn)` moved from `server/storage/utils/db-guard.js`; no longer exported by `server/storage/utils/index.js` |
  | `server/db/lifecycle.js` | `initializeStorage()`, `closeStorage()` moved from `server/storage/lifecycle.js` |
  | `server/db/boot-check.js` | `pendingMigrationsError()`, `strandedFileDataError(repoRoot)` moved from `server/storage/boot-check.js` |

  The no-op `__resetStorageForTests` is removed, and with it `uninstallFacadeStorage()` from `tests/pg/helpers/harness.js`; fork pg tests drop that call (`closeTestDb()` is the whole teardown). See `docs/reference/storage-scope.md`.

### Changed

* finish scope-first storage exports and move DB infrastructure to server/db ([#1639](https://github.com/jaapstronks/deckyard/issues/1639)) ([35b48c3](https://github.com/jaapstronks/deckyard/commit/35b48c3ee18bacff3e8d2a4b7c1bf22bfca46999))

## [1.66.0](https://github.com/jaapstronks/deckyard/compare/v1.65.0...v1.66.0) (2026-10-13)


### ⚠ BREAKING CHANGES

* Fork callers of the 42 analytics, live-session, interaction-slide and share-link storage exports listed below (and in docs/reference/storage-scope.md) must insert StorageScope as the first argument; every old argument shifts one position, including explicit database arguments. No legacy overload is supported.
* Request X-RateLimit-* headers describe the actual per-key budget instead of theoretical daily totals. getRateLimitHeaders in server/storage/api-usage.js accepts only explicit ai or exports limits; request callers use checkRequestRateLimit from server/utils/rate-limit.js. The allowRequestRedis export in server/utils/rate-limit-redis.js becomes allowRequestRedisDetails and returns a decision object; use its .allowed value, or use allowRequest from server/utils/rate-limit.js for boolean admission.


The complete changed-export list (paths relative to the repository root):

| Module | Exports receiving a new first `scope` argument |
| --- | --- |
| `server/storage/analytics/aggregations.js` | `getCompletionCounts`, `getDetailedSlideEngagement`, `getInteractionHeatmapData`, `getPresentationAnalyticsOverview`, `getViewerJourneyData` |
| `server/storage/analytics/dashboard.js` | `getDashboardSummary`, `getDashboardTimeline`, `getPresentationsWithAnalytics`, `getSourceBreakdown`, `getTopPresentations` |
| `server/storage/analytics/slide-views.js` | `deleteOldSlideViews`, `endAllSlideViewsForSession`, `transitionToSlide` |
| `server/storage/analytics/view-sessions-gdpr.js` | `anonymizeOldIpAddresses`, `deleteUserAnalyticsData`, `eraseAnalyticsDataForDevice`, `eraseAnalyticsDataForSession`, `exportUserAnalyticsData` |
| `server/storage/analytics/view-sessions.js` | `createViewSession`, `deleteOldViewSessions`, `getActiveViewerCount`, `getViewSessionsForPresentation` |
| `server/storage/analytics/weekly-summary.js` | `getTeamWeeklyAnalytics`, `getWeeklyAnalyticsForUser` |
| `server/storage/interaction-slides.js` | `ensureInteractionSlide`, `getInteractionSlide`, `updateInteractionSlide` |
| `server/storage/live-sessions/close.js` | `closeSession` |
| `server/storage/live-sessions/db.js` | `countPersistedSessions`, `deletePersistedSession`, `hydrateSession`, `hydrateSessionsForPresentation`, `persistSession`, `schedulePersist`, `sweepExpiredSessions` |
| `server/storage/live-sessions/sse.js` | `touchSessionSync` |
| `server/storage/share-links/access-log.js` | `getShareLinkAccessLog`, `logShareLinkAccess` |
| `server/storage/share-links/crud.js` | `getValidShareLinkById`, `shareLinkCreatorNames` |
| `server/storage/share-links/guests.js` | `requestGuestVerification` |
| `server/storage/share-links/index.js` | `cleanupExpiredShareLinks` |

Every previous argument shifts one position, including the database argument in `getCompletionCounts(scope, db, ...)` and `getValidShareLinkById(scope, db, ...)`. Import paths stay unchanged. Pass an organization scope, or a reasoned instance scope for the data-subject, token-capability and retention paths described in docs/reference/storage-scope.md.

### Fixed

* report actual public API request limits ([#1637](https://github.com/jaapstronks/deckyard/issues/1637)) ([57bba34](https://github.com/jaapstronks/deckyard/commit/57bba34772b5d3e316c9c710d000a6e7208fc9b0))


### Security

* enforce SSO on local authentication endpoints ([#1634](https://github.com/jaapstronks/deckyard/issues/1634)) ([dcb3b4d](https://github.com/jaapstronks/deckyard/commit/dcb3b4d7c2d9685fbcfef444774b07c5848a6174))


### Changed

* make analytics and audience storage scope-first ([#1636](https://github.com/jaapstronks/deckyard/issues/1636)) ([30375e8](https://github.com/jaapstronks/deckyard/commit/30375e8322dfb798fdc263a945a41dc523f1dec4))

## [1.65.0](https://github.com/jaapstronks/deckyard/compare/v1.64.0...v1.65.0) (2026-10-13)


### ⚠ BREAKING CHANGES

* Fork callers of the 35 actor/organization/identity storage exports listed in docs/reference/storage-scope.md must insert StorageScope as the first argument. Global login identity, provisioning and instance audit paths require an explicit reasoned cross-organization scope; organization mutations require their target scope. Import paths remain unchanged; old signatures are removed.


The complete changed-export list (paths relative to the repository root):

| Module | Exports receiving a new first `scope` argument |
| --- | --- |
| `server/storage/collaborators.js` | `addCollaborator`, `getCollaboratorPermission`, `listCollaborators`, `removeCollaborator`, `updateCollaboratorPermission` |
| `server/storage/display-identity.js` | `resolveDisplayNames`, `resolveNamesForAddresses` |
| `server/storage/identity-resolver.js` | `resolveIdentity`, `resolveIdentityByEmail` |
| `server/storage/identity-verification.js` | `verifyIdentityConsistency` |
| `server/storage/identity.js` | `getUserByEmailGlobal`, `resolveActiveMembership`, `resolveActiveOrganization` |
| `server/storage/login-membership.js` | `ensureMembership` |
| `server/storage/password-reset.js` | `cleanupOldAuditLogs`, `getPasswordChangedAt`, `hasDatabaseCredentials`, `logAuthEvent`, `verifyUserPassword` |
| `server/storage/user-organizations/memberships.js` | `addMember`, `countOrganizationMembers`, `getMembership`, `getMembershipByEmail`, `getOrganizationMember`, `listOrganizationMembers`, `listUserOrganizations`, `removeMember`, `transferOwnership`, `updateMemberDesigner`, `updateMemberRole` |
| `server/storage/user-organizations/organizations.js` | `createOrganization`, `deleteOrganization`, `getOrganizationById`, `getOrganizationBySlug`, `updateOrganization` |

Every previous argument shifts one position, including the database argument in `ensureMembership(scope, db, ...)`. Import paths stay unchanged. Organization-bound mutations use the target organization scope; pre-authentication, provisioning and instance-wide identity/audit operations require an explicit instance scope with a reason.

### Fixed

* validate declared slide fields on every save path ([#1632](https://github.com/jaapstronks/deckyard/issues/1632)) ([6653b40](https://github.com/jaapstronks/deckyard/commit/6653b40c42a58421cf135e501a9f4e31abd9a0cb))


### Changed

* enumerate scope-first upgrade calls for beta release ([75bb258](https://github.com/jaapstronks/deckyard/commit/75bb258066c75c0af3eb30cbb88cb21d879c5fea))
* require actor and organization storage scopes ([#1631](https://github.com/jaapstronks/deckyard/issues/1631)) ([8ec1b7e](https://github.com/jaapstronks/deckyard/commit/8ec1b7e9fa569cae0fb4137a95c4245458b26abd))

## [1.64.0](https://github.com/jaapstronks/deckyard/compare/v1.63.0...v1.64.0) (2026-10-13)


### ⚠ BREAKING CHANGES

* App CSS source paths move without shims. Paths relative to client/styles/app/:  - `shell/20-editor-layout.css`, `shell/21-editor-skeleton.css`, `shell/107-collab-presence.css` -> Same filenames under `editor/`  - `shell/05-avatar.css`, `shell/99-notification-bell.css` -> Same filenames under `user/`  - `shell/96-activity-feed.css` -> `list/96-activity-feed.css`  - `list/17-deck-grid.css` -> `editor/17-deck-grid.css`  - `settings/103-data-source.css` -> `editor/103-data-source.css`  - `editor/modals/10-modals-base.css` -> `components/10-modals-base.css`; slide-picker and translation variants in `editor/modals/10-modals-editor.css`  - `editor/modals/11-modals-loading.css` -> `components/11-modals-loading.css`  - `editor/106-shortcuts-overlay.css` -> `components/106-shortcuts-overlay.css`  - `components.css` (declarations) -> `components/00-components.css`; `components.css` is now generated  - `editor/modals/13-modals-misc.css` (theme-picker section) -> `theme-select/13-theme-picker.css`  - `shell/110-sandbox-banner.css` (example shelf) -> `list/110-sandbox-examples.css`; the global banner remains in shell  - `share-viewer/75-share-viewer.css` (revocation dialog) -> `editor/modals/19-modals-revoke.css`; viewer styles remain in share-viewer

Shared modal bases now load before all feature styles, and editor layout follows shell utilities. Check fork overrides that rely on source order; selectors and declaration values are preserved.

### Changed

* align app CSS with feature and DOM ownership ([b1646d5](https://github.com/jaapstronks/deckyard/commit/b1646d5814382fe21420cc6e03cb8d03fa1b5f8d))
* clarify CSS path migration release policy ([b8a4712](https://github.com/jaapstronks/deckyard/commit/b8a47122546d425c596f929c9e0ea2f4fdc7c5ba))

## [1.63.0](https://github.com/jaapstronks/deckyard/compare/v1.62.0...v1.63.0) (2026-10-13)


### ⚠ BREAKING CHANGES

* **storage:** `upsertThemeSeeds(db, seeds)` moved from `server/utils/theme-seeds.js` to `server/storage/themes.js` as `upsertThemeSeeds(scope, seeds)`. Fork callers must update the import and pass an explicit instance scope instead of a database handle.

* **storage:** server/storage/presentations/crud/enforce-slide-locks.js exports enforceSlideLocks and enforceSlideWritePolicy now take (scope, opts) instead of ({ctx, ...opts}). Fork callers must pass the organization scope first and remove opts.ctx. Import paths are unchanged.

### Fixed

* **storage:** enforce scope-first slide lock policies and gate ([99fa167](https://github.com/jaapstronks/deckyard/commit/99fa1673e236a96da7088b98067e68cc0ea63616))

## [1.62.0](https://github.com/jaapstronks/deckyard/compare/v1.61.0...v1.62.0) (2026-10-12)


### ⚠ BREAKING CHANGES

* The optional ciiic-translation-rules package is no longer loaded by server/utils/openai/translate.js. Move its terminology and per-target-language style text into Settings > Admin > Translation instructions (/settings#admin), stored as organizations.settings.translationInstructions. There is no automatic migration; remove the obsolete package and its Dockerfile installation after transferring the content.
* Fork imports of client/views/presenter/step.js must use client/lib/slide-runtime/step.js; imports of client/views/presenter/auto-advance.js must use client/lib/slide-runtime/auto-advance.js. Old paths are removed without shims.

### Added

* add organization translation instructions ([33938c9](https://github.com/jaapstronks/deckyard/commit/33938c91e07b54fe2b1e137d23949420e7597d38))


### Security

* isolate remaining sandbox guest sharing channels ([#1621](https://github.com/jaapstronks/deckyard/issues/1621)) ([5d920ed](https://github.com/jaapstronks/deckyard/commit/5d920edaa4375324eb83a0976985f3bffdfb121f))


### Changed

* clarify explicit release ownership transfers ([c6ee82c](https://github.com/jaapstronks/deckyard/commit/c6ee82c82141897989d83f0bd077bab73c174460))
* enforce public client feature seams ([6aee542](https://github.com/jaapstronks/deckyard/commit/6aee54251a0c6cebbc258bdfd05e028fa6ccd9ab))

## [1.61.0](https://github.com/jaapstronks/deckyard/compare/v1.60.0...v1.61.0) (2026-10-12)


### ⚠ BREAKING CHANGES

* Import createTagEditor from client/views/tags/index.js instead of client/views/list/tag-editor.js. No shim remains at the old path. Fork guidance is in docs/reference/fork-setup.md.

### Changed

* clarify beta release override path ([158e435](https://github.com/jaapstronks/deckyard/commit/158e435cb38c769af6e4a341a7a4dbf2dfe7fcbd))
* expose tag editor through its feature seam ([b0a590f](https://github.com/jaapstronks/deckyard/commit/b0a590f53bd2ad99cb7d732771983fcb5a0b6963))

## [1.60.0](https://github.com/jaapstronks/deckyard/compare/v1.59.1...v1.60.0) (2026-10-12)


### ⚠ BREAKING CHANGES

* **client:** these core module import paths moved without compatibility shims:

- `client/views/editor/comment-markers.js` → `client/views/comments/comment-markers.js`.
- `client/views/editor/comments-api.js` → `client/views/comments/comments-api.js`.
- `client/views/editor/comments-panel.js` → `client/views/comments/comments-panel.js`.
- `client/views/editor/comments-panel-actions.js` → `client/views/comments/comments-panel-actions.js`.
- `client/views/editor/comments-panel-renderers.js` → `client/views/comments/comments-panel-renderers.js`.
- `client/views/editor/comments-panel-sse.js` → `client/views/comments/comments-panel-sse.js`.
- `client/views/editor/comments-read-state.js` → `client/views/comments/comments-read-state.js`.

Fork callers should import `createCommentMarkers`, `createCommentsApi` and `createCommentsPanel` through `client/views/comments/index.js`. The other moved files are internal feature concerns. No stored-data migration or new configuration is required.

### Fixed

* translate published deck metadata and reader label ([#1610](https://github.com/jaapstronks/deckyard/issues/1610)) ([d5fc1e4](https://github.com/jaapstronks/deckyard/commit/d5fc1e48091e8aada0e143debf0f2f0dd3bc739e))


### Changed

* clarify beta release correction verification ([c628a2a](https://github.com/jaapstronks/deckyard/commit/c628a2af6e13227bb9b2101cacd7aabeb32a6a3e))
* **client:** move comments behind their feature seam ([#1615](https://github.com/jaapstronks/deckyard/issues/1615)) ([43c48a3](https://github.com/jaapstronks/deckyard/commit/43c48a3f73afd21507f44677b96f3d6ec43174fa))

## [1.59.1](https://github.com/jaapstronks/deckyard/compare/v1.59.0...v1.59.1) (2026-10-12)


### Fixed

* load live QR renderer in marketing capture ([#1607](https://github.com/jaapstronks/deckyard/issues/1607)) ([6708354](https://github.com/jaapstronks/deckyard/commit/67083546f9481c507458ecdc68fda3dfa68ab6ab))
* refuse malformed library language versions before storage ([#1601](https://github.com/jaapstronks/deckyard/issues/1601)) ([8815871](https://github.com/jaapstronks/deckyard/commit/881587186e76359c3dc42d3089d21c12a897f314))

## [1.59.0](https://github.com/jaapstronks/deckyard/compare/v1.58.0...v1.59.0) (2026-10-12)


### ⚠ BREAKING CHANGES

* **client:** Client module import paths moved without compatibility shims. Update fork imports: client/lib/util/clipboard.js -> client/lib/dom/clipboard.js; client/lib/format/lang-selector.js -> client/lib/dom/lang-selector.js; client/lib/util/qr.js -> client/lib/dom/qr.js; client/views/ui-mode-switcher.js -> client/lib/dom/ui-mode-switcher.js; client/lib/util/file.js -> client/lib/net/file.js; client/lib/util/debug.js -> client/lib/state/debug.js; client/lib/util/dev-runtime.js -> client/lib/state/dev-runtime.js; client/lib/util/id.js -> client/lib/state/id.js; client/lib/collab/live-doc-binder.js -> client/views/editor/live-edits/live-doc-binder.js; client/lib/collab/presence-session.js -> client/views/editor/live-edits/presence-session.js; client/lib/collab/textarea-merge.js -> client/views/editor/live-edits/textarea-merge.js; client/views/notes-join.js -> client/views/notes/notes-join.js; client/views/present-window.js -> client/views/presenter/present-window.js; client/views/theme-select.js -> client/views/theme-select/index.js.

### Changed

* **client:** place views and widgets with their owners ([#1600](https://github.com/jaapstronks/deckyard/issues/1600)) ([819d1cd](https://github.com/jaapstronks/deckyard/commit/819d1cd7a1abd844a01f9b31aa8a2fb7acac4784))

## [1.58.0](https://github.com/jaapstronks/deckyard/compare/v1.57.0...v1.58.0) (2026-10-12)


### ⚠ BREAKING CHANGES

* QR helpers renderQrToCanvas and createQrDataUrl move from client/lib/slide-runtime/poll.js to client/lib/util/qr.js. The unused getOrCreateVoterId and mountPollBars exports are removed. The safeSlug export in server/utils/slug.js is removed; use generateSlug from shared/slug.js with fallback presentation where needed. Fork callers must update imports.

### Fixed

* a share-link guest comments through a route under the token (B179) ([#1584](https://github.com/jaapstronks/deckyard/issues/1584)) ([c5c9f68](https://github.com/jaapstronks/deckyard/commit/c5c9f687517277c3b5dfdd37da27dd80e91e4fc6))
* AI session logs are one instance setting, off in the test suite (B661) ([#1580](https://github.com/jaapstronks/deckyard/issues/1580)) ([70b56fb](https://github.com/jaapstronks/deckyard/commit/70b56fbfc4810e6acfb5c5b72e8f2bf7459b99b0))
* **auth:** the session token uses the signed-payload seam (B288) ([#1582](https://github.com/jaapstronks/deckyard/issues/1582)) ([838aa89](https://github.com/jaapstronks/deckyard/commit/838aa89ded31debc3ed64ea94f88fe291f0b104f))
* owner_email is normalised on write, read sites compare bare (B392) ([#1586](https://github.com/jaapstronks/deckyard/issues/1586)) ([806c1dd](https://github.com/jaapstronks/deckyard/commit/806c1dd9f0526d1c52ce5c28b8e497bb8c98e357))
* phase 2 accepts a slide type exactly where it is offered (B663) ([#1588](https://github.com/jaapstronks/deckyard/issues/1588)) ([8411b95](https://github.com/jaapstronks/deckyard/commit/8411b957a1de073ab90a0967d53ec7d7177c19e5))
* respect theme heading transform on chart titles ([#1596](https://github.com/jaapstronks/deckyard/issues/1596)) ([ee0e672](https://github.com/jaapstronks/deckyard/commit/ee0e6721026b7d4a452f32097d780a1afd75d556))
* share slug rules and refuse invalid publish renames ([#1595](https://github.com/jaapstronks/deckyard/issues/1595)) ([db06b00](https://github.com/jaapstronks/deckyard/commit/db06b00c491c9ea1dc1760d1c29d2744bbaef38c))
* show the complete selected image in inspector previews ([#1597](https://github.com/jaapstronks/deckyard/issues/1597)) ([5d19de9](https://github.com/jaapstronks/deckyard/commit/5d19de9f8d00c9534a641bf35b6cd62da25fd557))
* the client branches on error codes, refusals are inline (B674) ([#1589](https://github.com/jaapstronks/deckyard/issues/1589)) ([0488bd2](https://github.com/jaapstronks/deckyard/commit/0488bd2277a744b14a04cdefbb275c07c15fbc8e))
* the schema funnel runs every step, a stamp skips nothing (B239) ([#1583](https://github.com/jaapstronks/deckyard/issues/1583)) ([93ab9bc](https://github.com/jaapstronks/deckyard/commit/93ab9bc01170671ae0110d382cfed2f4c83b3920))
* the settings page and sidebar read one tab register (B679) ([#1591](https://github.com/jaapstronks/deckyard/issues/1591)) ([92362c2](https://github.com/jaapstronks/deckyard/commit/92362c21e3b6eb3fff0b6cc7e4597bd5cf70979f))
* the weekly digest sends again and is opt-in (B662) ([#1587](https://github.com/jaapstronks/deckyard/issues/1587)) ([400dffb](https://github.com/jaapstronks/deckyard/commit/400dffbbf24695ee41b79206a5ff67458ce3bd65))
* unify AI request parameters and imported image placeholders ([#1594](https://github.com/jaapstronks/deckyard/issues/1594)) ([4216ff1](https://github.com/jaapstronks/deckyard/commit/4216ff11a348f78819b94a92a92f23f09ba82d68))
* unify remaining HTTP error envelopes ([#1593](https://github.com/jaapstronks/deckyard/issues/1593)) ([8554ff5](https://github.com/jaapstronks/deckyard/commit/8554ff5190a80a2cc84ece6f9e0f2a9d6f29a91d))
* use one slide-type offer for MCP and one-shot AI ([#1592](https://github.com/jaapstronks/deckyard/issues/1592)) ([5b61e99](https://github.com/jaapstronks/deckyard/commit/5b61e9965ec5065a654f7f5125c699abdea5100e))


### Changed

* announce removed fork helper imports before release ([fddef11](https://github.com/jaapstronks/deckyard/commit/fddef118f99ca47236704187641530a81c853a4a))

## [1.57.0](https://github.com/jaapstronks/deckyard/compare/v1.56.0...v1.57.0) (2026-10-11)


### Added

* configuration can set a slide type's default (B653) ([de4780d](https://github.com/jaapstronks/deckyard/commit/de4780d28233b7db33001a6334bdacaee890f2dd))
* **export:** the theme template opens on a sample slide per layout (B637) ([#1536](https://github.com/jaapstronks/deckyard/issues/1536)) ([ecd0b3b](https://github.com/jaapstronks/deckyard/commit/ecd0b3b2b63203ca5036a7bb6fa3fd7a18206d54))
* link previews of the app shell follow the instance branding (B186) ([905ca8c](https://github.com/jaapstronks/deckyard/commit/905ca8c59b673f432b8380fb1a02ce7a925b14d4))
* **slide-types:** the title-view seam carries the inline descriptor and a view without a ground ([#1530](https://github.com/jaapstronks/deckyard/issues/1530)) ([64f9da4](https://github.com/jaapstronks/deckyard/commit/64f9da42b8cbda276c749167191eb60d27249cbd))
* **themes:** the PPTX template is downloaded from the theme, not from a deck ([#1537](https://github.com/jaapstronks/deckyard/issues/1537)) ([b1d43db](https://github.com/jaapstronks/deckyard/commit/b1d43db645df6964c0b050bf0b258c924f2131a7))


### Fixed

* a background failure stays at the state it describes (B206) ([#1549](https://github.com/jaapstronks/deckyard/issues/1549)) ([b9bf974](https://github.com/jaapstronks/deckyard/commit/b9bf9745130161ec3beaf6addb283dfa54a9bd6f))
* a Bunny library is configuration, not a default in core (B650) ([#1557](https://github.com/jaapstronks/deckyard/issues/1557)) ([d122c1a](https://github.com/jaapstronks/deckyard/commit/d122c1a594835a4c4244e72621af78bdd1397e8e))
* a chart binding takes a range and gets a table (B238) ([#1545](https://github.com/jaapstronks/deckyard/issues/1545)) ([6e3e07f](https://github.com/jaapstronks/deckyard/commit/6e3e07f7755bedd4023fa6810d0ca29481f2ed34))
* a confirmation does not repeat what the screen shows (B643) ([#1552](https://github.com/jaapstronks/deckyard/issues/1552)) ([f5b6dec](https://github.com/jaapstronks/deckyard/commit/f5b6dec08fb46d24c5ac9b57cc95dff2ec7468d9))
* a failed action shows the server's reason, not generic copy (B205) ([#1546](https://github.com/jaapstronks/deckyard/issues/1546)) ([9b42443](https://github.com/jaapstronks/deckyard/commit/9b424434d0898d4e90add3807c2c81809672bad6))
* a failed job says why in display text, or not at all (B646) ([#1554](https://github.com/jaapstronks/deckyard/issues/1554)) ([3fe5bfb](https://github.com/jaapstronks/deckyard/commit/3fe5bfb3e4adf87ed9ec3e6eee36c34f5a5d69cb))
* a prompt example passes its own type's schema (B246) ([#1550](https://github.com/jaapstronks/deckyard/issues/1550)) ([5ca57fd](https://github.com/jaapstronks/deckyard/commit/5ca57fdc8a3a48943039db528f52a0969a737439))
* a row that disappears hands focus back to its list (B647) ([#1555](https://github.com/jaapstronks/deckyard/issues/1555)) ([06f0c95](https://github.com/jaapstronks/deckyard/commit/06f0c95f2e446e8e4dc28ed843f6f000fcc5b44e))
* a slide inserted after a child slide joins the child's group (B429) ([#1535](https://github.com/jaapstronks/deckyard/issues/1535)) ([2889d93](https://github.com/jaapstronks/deckyard/commit/2889d9321a881c679c876b834d89fdfb5889ddf5))
* a slide role has one default, in the token layer (B640) ([#1548](https://github.com/jaapstronks/deckyard/issues/1548)) ([672e45e](https://github.com/jaapstronks/deckyard/commit/672e45ed398365d02b589c7a68f4fd411b5a0cab))
* **a11y:** analytics screen-reader texts use the plural seam (B626) ([#1515](https://github.com/jaapstronks/deckyard/issues/1515)) ([a0811eb](https://github.com/jaapstronks/deckyard/commit/a0811ebac23e67ed024e7072f478146b5fe6cd3a))
* **a11y:** restoring from the trash lands focus in the list (B657) ([#1565](https://github.com/jaapstronks/deckyard/issues/1565)) ([9eb59d2](https://github.com/jaapstronks/deckyard/commit/9eb59d2c24b0b9f05f7ba60cf7fca5a3ba404a82))
* **ai:** the prompt offers each slide type the grounds its picker offers (B244) ([#1531](https://github.com/jaapstronks/deckyard/issues/1531)) ([33fcac2](https://github.com/jaapstronks/deckyard/commit/33fcac2d4a37545e2e51d577e238ca62d5904c03))
* **ai:** the slide validators know the derived contrast keys (B628) ([#1520](https://github.com/jaapstronks/deckyard/issues/1520)) ([10f401a](https://github.com/jaapstronks/deckyard/commit/10f401ad6a0d3228a740a2ab137a25b4ef7efa1b))
* **ai:** the translate prompt offers every string in an items entry (B219) ([#1524](https://github.com/jaapstronks/deckyard/issues/1524)) ([826ff9f](https://github.com/jaapstronks/deckyard/commit/826ff9f3b829f176272c5255d4404c18a06b8a94))
* **analytics:** the views timeline labels each gridline with its own value (B236) ([#1539](https://github.com/jaapstronks/deckyard/issues/1539)) ([8bb45ab](https://github.com/jaapstronks/deckyard/commit/8bb45ab0587dbbf16bcab5db3539d0a9112dcc8a))
* **api:** a promoted question answers `closed`, `locked` is the slide lock only (B215) ([#1525](https://github.com/jaapstronks/deckyard/issues/1525)) ([620f0d6](https://github.com/jaapstronks/deckyard/commit/620f0d627bc728260d5d52bddb7688e0171af707))
* **capture:** a bilingual marketing deck is created in its language (B654) ([#1558](https://github.com/jaapstronks/deckyard/issues/1558)) ([d002c83](https://github.com/jaapstronks/deckyard/commit/d002c83c7d9ddc29939fb4395d229e8773ea92de))
* deck search reads slide text by declaration, in every language (B257 B1-rest) ([#1568](https://github.com/jaapstronks/deckyard/issues/1568)) ([8a1ebe4](https://github.com/jaapstronks/deckyard/commit/8a1ebe489f0bab8ced244725ae05e7b53860bb8e))
* **embed:** the SDK box grows by the strip under ui=strip (B629) ([#1516](https://github.com/jaapstronks/deckyard/issues/1516)) ([2d2c773](https://github.com/jaapstronks/deckyard/commit/2d2c773d819f865c5809fc115cfdaa76010dbaaf))
* every box measures its padding inside its width (B230) ([#1571](https://github.com/jaapstronks/deckyard/issues/1571)) ([abad167](https://github.com/jaapstronks/deckyard/commit/abad167ff49f3219aa46c092c75ec9d67899f1ab))
* every creation route composes from the organization's type map (B655) ([#1566](https://github.com/jaapstronks/deckyard/issues/1566)) ([f484fd6](https://github.com/jaapstronks/deckyard/commit/f484fd61c0014d3cdca580c3bb5e8d3dfd33b56d))
* fold image-slide's legacy altNl/altEn into alt (B257) ([#1559](https://github.com/jaapstronks/deckyard/issues/1559)) ([9318466](https://github.com/jaapstronks/deckyard/commit/93184665a32af0bbcb0310467b4854bc628b2cbe))
* fold the image-slide layout enum into fit + bleed (B257-A2) ([#1543](https://github.com/jaapstronks/deckyard/issues/1543)) ([af1a8fe](https://github.com/jaapstronks/deckyard/commit/af1a8fe876a937022d6136001e3d893b126a040e))
* fold the legacy bgImage/bgAlt background in the read funnel (B257) ([#1560](https://github.com/jaapstronks/deckyard/issues/1560)) ([2ff291e](https://github.com/jaapstronks/deckyard/commit/2ff291e27c1f86f8bcd0ee79d3203f76cca510b7))
* **i18n:** a dead slideType key fails the suite before it ships (B635) ([#1532](https://github.com/jaapstronks/deckyard/issues/1532)) ([1595004](https://github.com/jaapstronks/deckyard/commit/15950040f6c50a5b7d38d4d6f2a97bbc48729423))
* imports and MCP offer the model the org's slide types (B659) ([#1578](https://github.com/jaapstronks/deckyard/issues/1578)) ([5e9986e](https://github.com/jaapstronks/deckyard/commit/5e9986e9d764542f638dcb2ca75ef027dc72f708))
* MCP add/update check agent content instead of repairing it (B257 B4) ([#1564](https://github.com/jaapstronks/deckyard/issues/1564)) ([242823f](https://github.com/jaapstronks/deckyard/commit/242823fd3df6ad6f00df45a09aafe6354a2f5f9b))
* progress shows at its state, not in a minute-long toast (B645) ([#1553](https://github.com/jaapstronks/deckyard/issues/1553)) ([8523920](https://github.com/jaapstronks/deckyard/commit/8523920a9294eb9f765760f43d4f2a4b866f1bd1))
* retire dead tolerance (B257-A) ([#1541](https://github.com/jaapstronks/deckyard/issues/1541)) ([dada398](https://github.com/jaapstronks/deckyard/commit/dada398f53a41befdacacea47b806fe87d858cd3))
* settings keeps its tab through the router, openapi drops the two-meaning locked (B638) ([#1533](https://github.com/jaapstronks/deckyard/issues/1533)) ([df5dbb7](https://github.com/jaapstronks/deckyard/commit/df5dbb76d0da4c1f55fd3ea70d9886733c95765d))
* **shell:** the plain description tag follows the instance (B630) ([#1522](https://github.com/jaapstronks/deckyard/issues/1522)) ([756f64f](https://github.com/jaapstronks/deckyard/commit/756f64f7fb77401cc60af4996a23a06f08c41d61))
* **slides:** the KPI deltas clear AA on a dark ground (B631) ([#1526](https://github.com/jaapstronks/deckyard/issues/1526)) ([1aaac9d](https://github.com/jaapstronks/deckyard/commit/1aaac9d52274f77df58ae501f635149142ed104b))
* **slides:** the KPI deltas take less tone on any dark ground (B633) ([#1527](https://github.com/jaapstronks/deckyard/issues/1527)) ([79f02b9](https://github.com/jaapstronks/deckyard/commit/79f02b923260eb26d8787d41100cf5eb4efe8b8f))
* **slides:** the KPI tile glass follows the ground, AA on dark (B218) ([#1523](https://github.com/jaapstronks/deckyard/issues/1523)) ([9f1fe7c](https://github.com/jaapstronks/deckyard/commit/9f1fe7c920e177c933019cab9e491410dddcde4e))
* the AI generation paths fix slides against the org's type map (B247) ([#1576](https://github.com/jaapstronks/deckyard/issues/1576)) ([5f11acf](https://github.com/jaapstronks/deckyard/commit/5f11acfd438cfd098e43703c3126fc0f1f89e4d7))
* the analysis offers the model the org's slide types (B660) ([#1579](https://github.com/jaapstronks/deckyard/issues/1579)) ([a7c1681](https://github.com/jaapstronks/deckyard/commit/a7c16811e89ef6e045bd12290aeb87c802c278a3))
* the Bunny player takes its colours from the theme (B648) ([#1556](https://github.com/jaapstronks/deckyard/issues/1556)) ([1eb9359](https://github.com/jaapstronks/deckyard/commit/1eb9359b7ff788154ebc27e87ffb6fc149876fd4))
* the chart error card and SVG names speak the deck language (B235) ([#1538](https://github.com/jaapstronks/deckyard/issues/1538)) ([e2c760a](https://github.com/jaapstronks/deckyard/commit/e2c760adb7fb34197a96cda8ac27e508cb4782df))
* the chart error card reads the slide's ground, not a fixed light plate (B639) ([#1540](https://github.com/jaapstronks/deckyard/issues/1540)) ([06e8afb](https://github.com/jaapstronks/deckyard/commit/06e8afbbf2aca6766a5c9ec8f328818957d6c1b9))
* the deck import drops content keys its type does not declare (B257 B2) ([#1561](https://github.com/jaapstronks/deckyard/issues/1561)) ([4d87957](https://github.com/jaapstronks/deckyard/commit/4d879577eee9fc4ecaeb0ee8ff13da42c54c10fb))
* the example an agent gets is the type's sample, not its empty defaults (B245) ([#1547](https://github.com/jaapstronks/deckyard/issues/1547)) ([e327ca8](https://github.com/jaapstronks/deckyard/commit/e327ca838d482d8de5afe1b55af98581e30799a9))
* the live-session close test waits for the delete, not 50 ms (B644) ([#1551](https://github.com/jaapstronks/deckyard/issues/1551)) ([c5c1c59](https://github.com/jaapstronks/deckyard/commit/c5c1c5907c18439d819823cd5bd479d95277c234))
* the PPTX export paints with the theme, not CIIIC's colours (B656) ([#1563](https://github.com/jaapstronks/deckyard/issues/1563)) ([2f3a7dc](https://github.com/jaapstronks/deckyard/commit/2f3a7dc34130129576dc6fcb45e3f8e962358dc2))
* the refine phase checks content against fields[] alone (B242) ([#1567](https://github.com/jaapstronks/deckyard/issues/1567)) ([4876397](https://github.com/jaapstronks/deckyard/commit/4876397bb25f23147ca34f43b19db27c6d9876e6))
* the slide library has its own address and a slide permalink opens the slide (B285) ([#1529](https://github.com/jaapstronks/deckyard/issues/1529)) ([fa270a9](https://github.com/jaapstronks/deckyard/commit/fa270a99003eb037c2a04e42a3b30fbc1833f4a4))

## [1.56.0](https://github.com/jaapstronks/deckyard/compare/v1.55.0...v1.56.0) (2026-10-09)


### Added

* export and hosted embed carry a controls strip below the slide (B268) ([#1511](https://github.com/jaapstronks/deckyard/issues/1511)) ([5bd818f](https://github.com/jaapstronks/deckyard/commit/5bd818ffc9c03152960d39daf19564451ff033e1))


### Fixed

* a new title slide opens on a theme background (B500) ([#1509](https://github.com/jaapstronks/deckyard/issues/1509)) ([2c4ab6b](https://github.com/jaapstronks/deckyard/commit/2c4ab6bc841860c2f446b95191fbbccddea434ca))
* an MCP tool's server failure no longer leaks its message (B624) ([#1505](https://github.com/jaapstronks/deckyard/issues/1505)) ([e8c68e8](https://github.com/jaapstronks/deckyard/commit/e8c68e891d153c7bb70bf3b543f06c157d11527a))
* counted nouns use one plural seam in t() (B625) ([#1506](https://github.com/jaapstronks/deckyard/issues/1506)) ([0a09e37](https://github.com/jaapstronks/deckyard/commit/0a09e37f3d4d2db8359b78dd6efc3b6df2f04f59))
* five small sandbox-round nits in editor, library, Home, theme picker and presenter (B617) ([#1502](https://github.com/jaapstronks/deckyard/issues/1502)) ([1baa953](https://github.com/jaapstronks/deckyard/commit/1baa953ab9a9ed2b7134889716cff4cc9eb17864))
* settle text contrast over a background image on the server write seam (B627) ([#1510](https://github.com/jaapstronks/deckyard/issues/1510)) ([7101094](https://github.com/jaapstronks/deckyard/commit/7101094bca1246f0deafa048c9438ce6b487da86))
* slide toolbar shares the canvas surface instead of the deck chrome (B614) ([#1508](https://github.com/jaapstronks/deckyard/issues/1508)) ([f36d1d9](https://github.com/jaapstronks/deckyard/commit/f36d1d94e4faece899af066c115d82b151e7d5e6))
* theme switch converts a slide in every language version (B623) ([#1504](https://github.com/jaapstronks/deckyard/issues/1504)) ([55c5dea](https://github.com/jaapstronks/deckyard/commit/55c5deaa52707ededcaa973edb1e2983e36b1f30))
* viewer pages speak the deck's language, then the browser's (B615) ([#1507](https://github.com/jaapstronks/deckyard/issues/1507)) ([8f3c21d](https://github.com/jaapstronks/deckyard/commit/8f3c21d9f2aba48bd419e0ac73c111a43bb5bf16))

## [1.55.0](https://github.com/jaapstronks/deckyard/compare/v1.54.0...v1.55.0) (2026-10-08)


### Added

* opening a sandbox example fills insights with its declared viewing history (B353) ([#1485](https://github.com/jaapstronks/deckyard/issues/1485)) ([f3aa2f2](https://github.com/jaapstronks/deckyard/commit/f3aa2f20c26435512bf9b7494a4632599deeff7f))


### Fixed

* a deck from library slides starts in the language they are written in (B603) ([#1481](https://github.com/jaapstronks/deckyard/issues/1481)) ([bf3b70c](https://github.com/jaapstronks/deckyard/commit/bf3b70c1290857533b5c41b0ff76f937fab78820))
* analytics list refuses sort=completion instead of sorting on views (B622) ([#1499](https://github.com/jaapstronks/deckyard/issues/1499)) ([c8c091d](https://github.com/jaapstronks/deckyard/commit/c8c091dfc51a792374b7a09e2b3ee052a7a344a4))
* completion rate on /insights reads the journey definition (B606) ([#1493](https://github.com/jaapstronks/deckyard/issues/1493)) ([3a5cf52](https://github.com/jaapstronks/deckyard/commit/3a5cf52c9bb66d28903e243f6f9708970df54367))
* Home building-block cards show the library's slide preview (B616) ([#1500](https://github.com/jaapstronks/deckyard/issues/1500)) ([797190c](https://github.com/jaapstronks/deckyard/commit/797190c3fcf2bf3fe03670465656847723783782))
* list_recent_comments reads the actor's deck list (B618) ([#1497](https://github.com/jaapstronks/deckyard/issues/1497)) ([e41e55f](https://github.com/jaapstronks/deckyard/commit/e41e55f868089c7580185e0ebd4616af0f3abcaa))
* MCP tool errors carry the v1 envelope with details (B621) ([#1496](https://github.com/jaapstronks/deckyard/issues/1496)) ([db62b31](https://github.com/jaapstronks/deckyard/commit/db62b313f8b787abd5d260c31a83ff19454a73d1))
* sandbox round B357: honest guest account, language fallbacks, i18n braces ([#1488](https://github.com/jaapstronks/deckyard/issues/1488)) ([14e8bf6](https://github.com/jaapstronks/deckyard/commit/14e8bf66a968a31c26e0ed250e6bd8228524c3d6))
* the new-to-you badge sits in the card head row beside the kicker (B602) ([#1480](https://github.com/jaapstronks/deckyard/issues/1480)) ([44395d1](https://github.com/jaapstronks/deckyard/commit/44395d1f408aa3c78425ca7d03418c21ee5b32c5))
* theme change refuses a failed slide conversion (B612) ([#1494](https://github.com/jaapstronks/deckyard/issues/1494)) ([0adad73](https://github.com/jaapstronks/deckyard/commit/0adad7372f6972d99d1b08bbb5d1b20f157c1915))
* v1 errors have one renderer; a model 502 keeps its sentence (B619) ([#1498](https://github.com/jaapstronks/deckyard/issues/1498)) ([866cb0a](https://github.com/jaapstronks/deckyard/commit/866cb0a02e4553f5bceb0939c272ab74c227f7d8))
* whole-deck writes keep the active language version (B620) ([#1495](https://github.com/jaapstronks/deckyard/issues/1495)) ([4bb344d](https://github.com/jaapstronks/deckyard/commit/4bb344dbdc446427096604090b8ed90e6c48b082))

## [1.54.0](https://github.com/jaapstronks/deckyard/compare/v1.53.0...v1.54.0) (2026-10-07)


### ⚠ BREAKING CHANGES

* a fork that fills the ImageKit slot passes createImageKitPanel instead of openImageKit and returns { el, detach } instead of opening a dialog. Contract in docs/reference/image-picker-seam.md § The DAM slot.
* offer text styles per type, drop per-field colour (B464 PR 1) ([#1468](https://github.com/jaapstronks/deckyard/issues/1468))
* quote-slide content is { quoteAlign, quotes: [{ quote, authorName, authorTitle, authorImage1, authorImage1Alt, authorImage2, authorImage2Alt }] }. Stored decks fold on read; an API or MCP caller that posts the flat keys is refused by strict validation.
* **client:** client/lib/user/*, client/lib/format/analytics-tracker.js, client/lib/format/analytics-erase-button.js and client/lib/theme/theme-select.js no longer exist. A fork importing them switches to client/views/user/index.js, client/lib/state/auth.js, client/lib/format/user-format.js, client/views/analytics/index.js or client/views/theme-select.js.
* **client:** client/lib/slide-library/*, client/lib/comments/*, client/lib/slide-collections/* and client/views/editor/slide-library-picker.js no longer exist. A fork importing them switches to client/views/slide-library/index.js, client/views/comments/index.js or client/views/list/collections/index.js.
* **slide-types:** a custom/slide-types/*.js type whose renderHtml emits a <style> block is refused at load. Move the rules to a stylesheet in custom/styles/ nested under the type's root class.

### Added

* **ai:** the outline is two calls with one job each, and Claude defaults to Opus 5 ([#1443](https://github.com/jaapstronks/deckyard/issues/1443)) ([4c2cfd9](https://github.com/jaapstronks/deckyard/commit/4c2cfd9668348041c19493dc3e15daabaecfbe16))
* edit the KPI note on the canvas (B599) ([#1465](https://github.com/jaapstronks/deckyard/issues/1465)) ([72a8480](https://github.com/jaapstronks/deckyard/commit/72a8480a7ee360e575530877c3920688e0fae9d5))
* export callout as editable PowerPoint slide ([#1457](https://github.com/jaapstronks/deckyard/issues/1457)) ([8636a9c](https://github.com/jaapstronks/deckyard/commit/8636a9c4e8504936f6d5fd40d7f11cd1f87bbf65))
* export chapter titles as editable PowerPoint slides ([#1454](https://github.com/jaapstronks/deckyard/issues/1454)) ([c46b356](https://github.com/jaapstronks/deckyard/commit/c46b3561a1951f8e6cc3f9c4392fb54d5db3d820))
* export chart slides as editable PowerPoint charts ([25bb5b3](https://github.com/jaapstronks/deckyard/commit/25bb5b3b726494e8633072b411d0f948359a1c09))
* export comparison slides as editable PowerPoint columns ([#1458](https://github.com/jaapstronks/deckyard/issues/1458)) ([2189482](https://github.com/jaapstronks/deckyard/commit/21894825e25906803f76d786182792b3f9b49f26))
* export KPI metrics as editable PowerPoint cards ([c9bcb5f](https://github.com/jaapstronks/deckyard/commit/c9bcb5f576a975b2a330e0a0fcd08f3c2086b54f))
* **export:** editable PPTX on the theme layouts, layer 0 (B290) ([#1435](https://github.com/jaapstronks/deckyard/issues/1435)) ([6341495](https://github.com/jaapstronks/deckyard/commit/63414950fb10cabcd7bdf234f0a55e3224aec154))
* **export:** image-slide writes a native PowerPoint picture (B588 PR 1) ([#1441](https://github.com/jaapstronks/deckyard/issues/1441)) ([d7cd9e8](https://github.com/jaapstronks/deckyard/commit/d7cd9e86b9af64f2b31cf7469738ded6c59e2d47))
* **export:** image-text writes a native PowerPoint slide (B588 PR 2) ([#1452](https://github.com/jaapstronks/deckyard/issues/1452)) ([88498cd](https://github.com/jaapstronks/deckyard/commit/88498cd226f333de602c99f446eb027ee6acb592))
* **export:** PPTX writes an uploaded font's desktop name (B289) ([#1433](https://github.com/jaapstronks/deckyard/issues/1433)) ([384eea2](https://github.com/jaapstronks/deckyard/commit/384eea2c1bed1c15f2c005959cb6a247eb9395ba))
* **export:** quote writes a native PowerPoint slide (B588 PR 3) ([#1453](https://github.com/jaapstronks/deckyard/issues/1453)) ([4cf4307](https://github.com/jaapstronks/deckyard/commit/4cf43071b5c8ced120df95189602d4600b1cb8db))
* **export:** the layer-0 group exports as editable slides (B587) ([#1440](https://github.com/jaapstronks/deckyard/issues/1440)) ([2890099](https://github.com/jaapstronks/deckyard/commit/28900991dc92c6cef048b76b0793d5f4c6747144))
* **export:** two PowerPoint rows and the editor's image-slide hint (B586) ([#1436](https://github.com/jaapstronks/deckyard/issues/1436)) ([a688c4e](https://github.com/jaapstronks/deckyard/commit/a688c4ef2fb9e83c05240a7bb895ec4f30cb5d2e))
* expose editable PowerPoint exports through MCP ([#1459](https://github.com/jaapstronks/deckyard/issues/1459)) ([4db1a4e](https://github.com/jaapstronks/deckyard/commit/4db1a4e348908155289d72c49d85577f573babe8))
* generate missing batch image alts with explicit consent ([#1462](https://github.com/jaapstronks/deckyard/issues/1462)) ([4be6932](https://github.com/jaapstronks/deckyard/commit/4be69324c918902c176066c92e4c403f2ca1b148))
* give item settings a home outside "All text" (B450) ([#1464](https://github.com/jaapstronks/deckyard/issues/1464)) ([626abdd](https://github.com/jaapstronks/deckyard/commit/626abdde3027a8b5b9a7b954f231bd347103252b))
* inspector enums pick segmented or dropdown from their labels (B457) ([#1475](https://github.com/jaapstronks/deckyard/issues/1475)) ([e4913f2](https://github.com/jaapstronks/deckyard/commit/e4913f2a526026475f9f71b104466c17353b34b9))
* keep every quote of a quote slide in quotes[] (B599, D314) ([#1466](https://github.com/jaapstronks/deckyard/issues/1466)) ([f31bca8](https://github.com/jaapstronks/deckyard/commit/f31bca8713751904005eb8d99ff816fe3768c787))
* let the slide-type builder mark the slide heading (B305) ([#1463](https://github.com/jaapstronks/deckyard/issues/1463)) ([88b6d5f](https://github.com/jaapstronks/deckyard/commit/88b6d5f06acbcbecafb36ccfe8b54afac29b9405))
* live presenting is a cluster an installation can leave out (B524) ([#1424](https://github.com/jaapstronks/deckyard/issues/1424)) ([d1526e8](https://github.com/jaapstronks/deckyard/commit/d1526e8897588718f0ef34ee4ce661a3bc556b59))
* offer text styles per type, drop per-field colour (B464 PR 1) ([#1468](https://github.com/jaapstronks/deckyard/issues/1468)) ([cb8588a](https://github.com/jaapstronks/deckyard/commit/cb8588aea77001d78b8b1effc2587d80bdbfce3e))
* publish the text-style offer on the API and MCP surface (B464 PR 3) ([#1473](https://github.com/jaapstronks/deckyard/issues/1473)) ([b41cd3b](https://github.com/jaapstronks/deckyard/commit/b41cd3b655c7c321859d19ff8d99576fa2818617))
* seed the sandbox library with real example slides (B352) ([#1476](https://github.com/jaapstronks/deckyard/issues/1476)) ([831eb81](https://github.com/jaapstronks/deckyard/commit/831eb814a23b9e4e51ba6b57e42a0f24a5d33944))
* **slide-types:** a file-JS type's CSS lives only in custom/styles/ (B536) ([#1428](https://github.com/jaapstronks/deckyard/issues/1428)) ([785b993](https://github.com/jaapstronks/deckyard/commit/785b99312cf8565a3ee0e68fd20e337b3aee397d))
* **slide-types:** publish an English and Dutch name per core type (B322) ([#1431](https://github.com/jaapstronks/deckyard/issues/1431)) ([a7050d9](https://github.com/jaapstronks/deckyard/commit/a7050d900ab357cf29dd1f0adbcd384e688c1a4c))
* **slide-types:** title-slide offers its layout as a composable view (B535) ([#1429](https://github.com/jaapstronks/deckyard/issues/1429)) ([f1b142c](https://github.com/jaapstronks/deckyard/commit/f1b142c117086f1eef94183fc410ad038d7a89fd))
* stock media and the public API are clusters an installation can leave out (B525) ([#1422](https://github.com/jaapstronks/deckyard/issues/1422)) ([28cd2e9](https://github.com/jaapstronks/deckyard/commit/28cd2e975aa56ef58f90c7cc3ca31f686c3d3ce4))
* the picker seam owns the DAM dialog, so a refused copy keeps any picker open (B410) ([#1474](https://github.com/jaapstronks/deckyard/issues/1474)) ([b06d114](https://github.com/jaapstronks/deckyard/commit/b06d1140d18be0ffac6e131d853366dfc23de8a4))
* upload and edit image batches ([#1461](https://github.com/jaapstronks/deckyard/issues/1461)) ([2755709](https://github.com/jaapstronks/deckyard/commit/2755709d84f979d9950e9466d64f715222f6d148))
* walk every slide type through the text-style offer (B464 PR 2) ([#1472](https://github.com/jaapstronks/deckyard/issues/1472)) ([6a8ffd9](https://github.com/jaapstronks/deckyard/commit/6a8ffd9ed13ece8f543788a0cd07987c54700729))
* warn when a fork type field is only editable in "All text" (B600) ([#1467](https://github.com/jaapstronks/deckyard/issues/1467)) ([13aa93b](https://github.com/jaapstronks/deckyard/commit/13aa93b3613aec390c8173bd4304bd5d93418899))


### Fixed

* **ai-suite:** exclude schema configuration from judge prose ([#1445](https://github.com/jaapstronks/deckyard/issues/1445)) ([0b67378](https://github.com/jaapstronks/deckyard/commit/0b673781ab98623f42663a03ca059c0967911f48))
* **ai:** honor total slide budget in split outline ([a147edf](https://github.com/jaapstronks/deckyard/commit/a147edfc0c6defcb9fc3d07a99996e2d28ae3e07))
* **ai:** reject overlong slide text and request a rewrite ([#1446](https://github.com/jaapstronks/deckyard/issues/1446)) ([c879ce8](https://github.com/jaapstronks/deckyard/commit/c879ce8782234a7ab72db5b4e7a961fdf81066ac))
* **client:** "Workspace default" names the theme it resolves to (B584) ([#1426](https://github.com/jaapstronks/deckyard/issues/1426)) ([9695f5e](https://github.com/jaapstronks/deckyard/commit/9695f5ea54e32fa2e8c1de8b6f82e39b7f3d6bac))
* **deps:** bump brace-expansion from 5.0.9 to 5.0.12 (security) ([#1398](https://github.com/jaapstronks/deckyard/issues/1398)) ([68e4c32](https://github.com/jaapstronks/deckyard/commit/68e4c32dfc1a69b89205ab27db3891f07607762b))
* **deps:** bump undici from 8.9.0 to 8.11.2 (security) ([#1366](https://github.com/jaapstronks/deckyard/issues/1366)) ([c7c6748](https://github.com/jaapstronks/deckyard/commit/c7c67486518a37050fd49c8ee230656e62e92817))
* fit the current slide in the speaker-notes view on both axes (B594) ([#1470](https://github.com/jaapstronks/deckyard/issues/1470)) ([ec6a7ea](https://github.com/jaapstronks/deckyard/commit/ec6a7ea5fa8cd41b0a15d547a7a7d9232a4a97ed))
* **import:** one progress model, monotone and without dead time (B595) ([#1451](https://github.com/jaapstronks/deckyard/issues/1451)) ([65a44c5](https://github.com/jaapstronks/deckyard/commit/65a44c55279bd2269841c7f20c74cddb1c2e96fb))
* preserve editable PPTX bullets across mixed text runs ([#1460](https://github.com/jaapstronks/deckyard/issues/1460)) ([8df6f0f](https://github.com/jaapstronks/deckyard/commit/8df6f0f09234a8124952b97ded33c87a3f0ba9cc))
* resolve comment and compression slide titles against the org registry (B601) ([#1471](https://github.com/jaapstronks/deckyard/issues/1471)) ([77d21dd](https://github.com/jaapstronks/deckyard/commit/77d21dd1616332cb2f80430478a719ae3e9461f6))
* **slides:** poll without codes names the real follow URL (B583) ([#1425](https://github.com/jaapstronks/deckyard/issues/1425)) ([8b88dd4](https://github.com/jaapstronks/deckyard/commit/8b88dd4f3ec6b846bf6c3e9c6d0ced0a300ca211))
* **tests:** browser shutdown waits for Chrome's exit; deck-bundle test owns its root (B545) ([#1430](https://github.com/jaapstronks/deckyard/issues/1430)) ([65b1b6e](https://github.com/jaapstronks/deckyard/commit/65b1b6eee7a1bcc413021124c057a3210f701d13))
* **themes:** playful's accent pair reaches 4.5:1 (B544) ([#1434](https://github.com/jaapstronks/deckyard/issues/1434)) ([2639d7b](https://github.com/jaapstronks/deckyard/commit/2639d7b7d6289ced86f909153bc764ea2f543375))


### Security

* deleting a user revokes their pending magic links (B546) ([#1432](https://github.com/jaapstronks/deckyard/issues/1432)) ([0e38cd9](https://github.com/jaapstronks/deckyard/commit/0e38cd957159ca2158589510caeedb9932ab8072))


### Changed

* **client:** slide library, comments and collections are views (B528 PR 3a) ([#1380](https://github.com/jaapstronks/deckyard/issues/1380)) ([37edd90](https://github.com/jaapstronks/deckyard/commit/37edd90b9688108d5fa2b8b7d9e6c2d895ed96ae))
* **client:** user, analytics tracker and theme select are views (B528 PR 3b) ([#1437](https://github.com/jaapstronks/deckyard/issues/1437)) ([2597240](https://github.com/jaapstronks/deckyard/commit/2597240e69e369e7ca7280ab4c4b1cc44d7767e0))
* keep the next release in 1.x during beta ([f37b752](https://github.com/jaapstronks/deckyard/commit/f37b7526bbedbb6e4e70210cd4e2786daac7e243))

## [1.53.0](https://github.com/jaapstronks/deckyard/compare/v1.52.0...v1.53.0) (2026-10-01)


### Added

* analytics is a cluster an installation can leave out (B523) ([#1421](https://github.com/jaapstronks/deckyard/issues/1421)) ([12ddbe3](https://github.com/jaapstronks/deckyard/commit/12ddbe38b9fd829ba930d9ed962fae3d8336b492))
* **client:** uploads entries are absent where the install has none (B581) ([#1420](https://github.com/jaapstronks/deckyard/issues/1420)) ([333fe18](https://github.com/jaapstronks/deckyard/commit/333fe18e14d45cae024f6d4afce3e6d6145a242d))
* **editor:** single-image upload flow without scrolling (B579) ([#1418](https://github.com/jaapstronks/deckyard/issues/1418)) ([4ed9a84](https://github.com/jaapstronks/deckyard/commit/4ed9a8425ca44ad110541bb18fde4839ffb0e01b))

## [1.52.0](https://github.com/jaapstronks/deckyard/compare/v1.51.0...v1.52.0) (2026-10-01)


### ⚠ BREAKING CHANGES

* NOTION_FEATURE is renamed NOTION_ENABLED and now gates the whole /api/notion/* module (default off); an install that set only NOTION_SECRET must also set NOTION_ENABLED=true. DISABLE_ANALYTICS is renamed EXTERNAL_ANALYTICS_ENABLED (inverted). Both legacy names are honoured with a boot warning until the first release after 2026-11-01 (D259). With LIVE_DATA_ENABLED off, /api/data-sources/* answers 404 instead of 403; with RSS_FEED_ENABLED off, /feed/* answers the static 404 instead of a text/plain one.

### Added

* one feature field on mount, row and MCP tool (B522) ([#1416](https://github.com/jaapstronks/deckyard/issues/1416)) ([117f13c](https://github.com/jaapstronks/deckyard/commit/117f13c0bbd687b9595e2b3009fef7cd857792b6))


### Changed

* keep the next release in 1.x during beta ([832c23b](https://github.com/jaapstronks/deckyard/commit/832c23b9c5474524e913910f9fbf4a41d913571c))

## [1.51.0](https://github.com/jaapstronks/deckyard/compare/v1.50.0...v1.51.0) (2026-10-01)


### ⚠ BREAKING CHANGES

* **presentations:** internal creates refuse an unsupported lang before the work (B576) ([#1413](https://github.com/jaapstronks/deckyard/issues/1413))
* **comments:** one setCommentStatus under three contracts (B569)
* **presentations:** one createPresentation under three contracts (B521) ([#1408](https://github.com/jaapstronks/deckyard/issues/1408))
* **authz:** one loadPresentationForActor under three contracts (B519)
* **comments:** POST /api/v1/presentations/:id/comments answers a slideId that names no slide of the deck with 404 `slide_not_found` (was 400), beside `parent_not_found`. MCP add_comment/reply_to_comment now e-mail and fire the comment webhook like the other contracts, and answer a missing deck 404 / no comment right 403 (D255). For forks: maybeFireWebhook(repoRoot, origin, event) takes an origin string where it took the request, and notifyCommentCreated / notifyMentionsAdded take no request; notifyCommentCreatedInApp and routes/api/presentations/comments-shared.js are removed (import from server/services/comments.js).

### Added

* **admin:** instance-health view with census and usage per axis (B516) ([#1409](https://github.com/jaapstronks/deckyard/issues/1409)) ([4b1a914](https://github.com/jaapstronks/deckyard/commit/4b1a914c31c93069ef7263eb18609b3b2248d2a4))
* **telemetry:** count instance health on the seams that exist (B514) ([eee206d](https://github.com/jaapstronks/deckyard/commit/eee206d7602d3a3944812bc7da457682418f7c33))


### Fixed

* **auth:** the sign-in screens title their tab with APP_NAME (B566) ([#1399](https://github.com/jaapstronks/deckyard/issues/1399)) ([549daf0](https://github.com/jaapstronks/deckyard/commit/549daf09ed6bbda768ac4a306034d71c2ea5f3c4))
* **authz:** one loadPresentationForActor under three contracts (B519) ([1f79553](https://github.com/jaapstronks/deckyard/commit/1f79553a193c63423967ffb104c7ea80b1177892))
* **comments:** one createComment service under three contracts (B518) ([#1404](https://github.com/jaapstronks/deckyard/issues/1404)) ([79527e2](https://github.com/jaapstronks/deckyard/commit/79527e2c9833504a4bf8e146a48c34bfb954ad23))
* **comments:** one setCommentStatus under three contracts (B569) ([6155b5c](https://github.com/jaapstronks/deckyard/commit/6155b5c6eb3299b15526948cca86d780bda451e9))
* **comments:** the comment textarea stays inside the panel (B563) ([#1396](https://github.com/jaapstronks/deckyard/issues/1396)) ([fb6ad49](https://github.com/jaapstronks/deckyard/commit/fb6ad4989faf96d4f3ba3eb264e417c3732f332c))
* **doctor:** probe the real uploads dir; one container path per dir (B565) ([#1401](https://github.com/jaapstronks/deckyard/issues/1401)) ([814a550](https://github.com/jaapstronks/deckyard/commit/814a550e6cdff2bde77dc90f54a38e97a37d8763))
* **editor:** slide number in a gutter beside the thumbnail, accent not red (B560) ([#1391](https://github.com/jaapstronks/deckyard/issues/1391)) ([c7a413e](https://github.com/jaapstronks/deckyard/commit/c7a413e9ad37494de4a1bf4560811c86f770a17e))
* **editor:** store the pending save before a comment POST (B567) ([#1414](https://github.com/jaapstronks/deckyard/issues/1414)) ([93bcd56](https://github.com/jaapstronks/deckyard/commit/93bcd5631b67e0f9b987888de5534873178e9883))
* or feat: too. Decided at the merge of [#1400](https://github.com/jaapstronks/deckyard/issues/1400), which was retitled. ([6d7b890](https://github.com/jaapstronks/deckyard/commit/6d7b890aa7b431e4d36f38aa2b229e6d504ce5f0))
* **presentations:** internal creates refuse an unsupported lang before the work (B576) ([#1413](https://github.com/jaapstronks/deckyard/issues/1413)) ([ba3f802](https://github.com/jaapstronks/deckyard/commit/ba3f80282432d520e38a5c19a1de02216a4f712e))
* **presentations:** one createPresentation under three contracts (B521) ([#1408](https://github.com/jaapstronks/deckyard/issues/1408)) ([4d63d2e](https://github.com/jaapstronks/deckyard/commit/4d63d2e550eae5067d51a7e5db2e9f09a0b98955))
* **presentations:** one deletePresentation under three contracts (B571) ([#1412](https://github.com/jaapstronks/deckyard/issues/1412)) ([a8429ca](https://github.com/jaapstronks/deckyard/commit/a8429ca1888e3d3f87e3df31e0247d5e5cf93b28))
* **presentations:** one duplicatePresentation under three contracts (B570) ([#1411](https://github.com/jaapstronks/deckyard/issues/1411)) ([4a7da27](https://github.com/jaapstronks/deckyard/commit/4a7da278c2c5f6486fdc8d828e75b24d1001e215))
* **slides:** the card roles sit on one shared ladder (B512) ([#1400](https://github.com/jaapstronks/deckyard/issues/1400)) ([4f16832](https://github.com/jaapstronks/deckyard/commit/4f16832f82f4ae7df9f9b4cc9a8d93c29372708e))
* **slides:** the diagram families sit on the card ladder (B517) ([#1402](https://github.com/jaapstronks/deckyard/issues/1402)) ([47db48a](https://github.com/jaapstronks/deckyard/commit/47db48a6bfde33ed2ccdd95197a2459edad2516e))


### Changed

* keep the next release in 1.x during beta ([4e37929](https://github.com/jaapstronks/deckyard/commit/4e379291089f34bf532c6d510b87828697dc6f46))

## [1.50.0](https://github.com/jaapstronks/deckyard/compare/v1.49.0...v1.50.0) (2026-09-29)


### Added

* **capture:** recipes for the slide editors and the editor family (B548) ([#1390](https://github.com/jaapstronks/deckyard/issues/1390)) ([fca9daf](https://github.com/jaapstronks/deckyard/commit/fca9daf62f694d97d6ff14b4b1d17a9036d50549))
* **ops:** npm run doctor and a Dockerfile HEALTHCHECK (B428 PR 1) ([#1383](https://github.com/jaapstronks/deckyard/issues/1383)) ([04cc0e6](https://github.com/jaapstronks/deckyard/commit/04cc0e602df4d1b24fe779c79118c313e877c111))
* **ops:** production profile, PaaS deploy and back-up pages (B428 PR 2) ([#1384](https://github.com/jaapstronks/deckyard/issues/1384)) ([429ae85](https://github.com/jaapstronks/deckyard/commit/429ae856c0e776a3f58f9b73e66431645bd75b62))


### Fixed

* **auth:** space the refused sign-in callout from the card below it (B558) ([#1386](https://github.com/jaapstronks/deckyard/issues/1386)) ([fab0fe8](https://github.com/jaapstronks/deckyard/commit/fab0fe83c52c6155c7a6daa3ef84f4ad0c8e1a9d))
* **ci:** retry a font download that gets no answer, then fail the install (B559) ([#1389](https://github.com/jaapstronks/deckyard/issues/1389)) ([5ad93d3](https://github.com/jaapstronks/deckyard/commit/5ad93d332cc3fa82f9ed88db85a3f746adbc83b5))
* **export:** inline a fork seam image only when the export can draw it (B557) ([#1387](https://github.com/jaapstronks/deckyard/issues/1387)) ([5ee6189](https://github.com/jaapstronks/deckyard/commit/5ee618959779b8f1dffd8c31409449af1c6adee6))
* **export:** shutting down Chrome releases its stdio pipes (B549) ([#1378](https://github.com/jaapstronks/deckyard/issues/1378)) ([c327a87](https://github.com/jaapstronks/deckyard/commit/c327a875b979a1566fde9077f40d77edb81e9503))
* **render:** PNG export waits for load and embeds display-sized images (B302) ([#1388](https://github.com/jaapstronks/deckyard/issues/1388)) ([39c2ea5](https://github.com/jaapstronks/deckyard/commit/39c2ea5cf2d06135dff6a02d5321be7b3e884137))

## [1.49.0](https://github.com/jaapstronks/deckyard/compare/v1.48.0...v1.49.0) (2026-09-29)


### ⚠ BREAKING CHANGES

* **client:** client module paths moved (no shims). `client/lib/dom.js` is now `client/lib/dom/index.js`. The view entry shims `client/views/{editor,follow,list,notes,presenter,settings,share-viewer}.js` are gone: import `client/views/<x>/index.js` (the editor entry is `views/editor/index.js`, formerly `views/editor/render-editor.js`; settings exports `renderSettings`, `renderSettingsPage` is gone). `views/editor/{editor-form,slide-list,topbar,imagekit-picker,share-dropdown,fields}.js`, `views/editor/modals/settings-modal.js` and `views/follow/interactions.js` are now `<name>/index.js`; the shims `views/editor/slide-type-picker.js`, `views/editor/fields/images.js` and `views/editor/modals/share-modal.js` are gone (import the folder's `index.js`).

### Added

* **auth:** instance admins see the claims of recent SSO logins (B551) ([#1374](https://github.com/jaapstronks/deckyard/issues/1374)) ([9b9eb60](https://github.com/jaapstronks/deckyard/commit/9b9eb600e60aba6e34dad28f5ab8e40e4b1d330e))
* **auth:** OIDC_EXTRA_SCOPES for claims behind their own scope (B552) ([#1373](https://github.com/jaapstronks/deckyard/issues/1373)) ([1eb42a1](https://github.com/jaapstronks/deckyard/commit/1eb42a14c99054dbeaac570323279f7564885a17))
* **auth:** SSO onboarding - redirect-URI check, first login, OIDC_GROUPS_CLAIM (B427) ([#1372](https://github.com/jaapstronks/deckyard/issues/1372)) ([b78d928](https://github.com/jaapstronks/deckyard/commit/b78d928137f344569b264f1d2a85df380ed6c23f))
* **fork:** a fork declares what it owns; fork:seams and a stable CLAUDE.md (B426) ([#1370](https://github.com/jaapstronks/deckyard/issues/1370)) ([852ac64](https://github.com/jaapstronks/deckyard/commit/852ac646e59e8c02ba3bdf1a8de0807a08b2164f))
* **ops:** multi-org operator runbook and npm run org:create (B425) ([#1368](https://github.com/jaapstronks/deckyard/issues/1368)) ([c2b8885](https://github.com/jaapstronks/deckyard/commit/c2b88854d9efaef984a6cc96440dd2fcf8528588))


### Fixed

* **export:** inline image url()s from the fork CSS seam (B554) ([#1375](https://github.com/jaapstronks/deckyard/issues/1375)) ([5080079](https://github.com/jaapstronks/deckyard/commit/5080079490bb021ae6a9129efb12f12d8ce580b1))


### Changed

* **client:** no eponymous file beside a folder under client/ (B526) ([#1371](https://github.com/jaapstronks/deckyard/issues/1371)) ([ac19263](https://github.com/jaapstronks/deckyard/commit/ac1926309ae3c3dca1fcd55581a58322b83dc41a))
* keep the next release in 1.x during beta ([bcfa526](https://github.com/jaapstronks/deckyard/commit/bcfa5268619c29c63e215258bb9bad76d40215de))

## [1.48.0](https://github.com/jaapstronks/deckyard/compare/v1.47.0...v1.48.0) (2026-09-29)


### Added

* **api:** v1 operations carry an operationId and the dispatcher counts them (B515) ([#1365](https://github.com/jaapstronks/deckyard/issues/1365)) ([39e08d6](https://github.com/jaapstronks/deckyard/commit/39e08d6febe910162a47f087624615fbb4495f64))
* **organizations:** an operator can restrict organization creation to instance admins (B424) ([#1358](https://github.com/jaapstronks/deckyard/issues/1358)) ([05a85d4](https://github.com/jaapstronks/deckyard/commit/05a85d422d6c4c0e2d6d4d01be17eca845679eaf))


### Fixed

* **api:** the slide-type schema has one route and one spelling (B504) ([#1354](https://github.com/jaapstronks/deckyard/issues/1354)) ([d45b0e6](https://github.com/jaapstronks/deckyard/commit/d45b0e62aeb66548ef63fc51da7b87e319f0c4e9))
* **auth:** a magic-link login under multi-org writes a membership too (B507) ([#1367](https://github.com/jaapstronks/deckyard/issues/1367)) ([44a038a](https://github.com/jaapstronks/deckyard/commit/44a038a921d64ecbc38b97019cfc46d065421477))
* **export:** an unreadable curated font is skipped with a warning, like a managed one (B538) ([#1361](https://github.com/jaapstronks/deckyard/issues/1361)) ([6db25fb](https://github.com/jaapstronks/deckyard/commit/6db25fbea050122f2c22398fe5fe929866fbddf7))
* **export:** an unreadable local font drops its face with a warning (B542) ([#1363](https://github.com/jaapstronks/deckyard/issues/1363)) ([f3d7a04](https://github.com/jaapstronks/deckyard/commit/f3d7a049d25caf3b92b0fcba2e3a0b27dd2e7404))
* **export:** an unreadable managed font costs that font, not the export (B539) ([#1359](https://github.com/jaapstronks/deckyard/issues/1359)) ([fa2e053](https://github.com/jaapstronks/deckyard/commit/fa2e053d0674e988c3ac1bacdf6694cbabe1ca28))
* **slides:** a pyramid bar's text follows the surface it sits on (B540) ([#1360](https://github.com/jaapstronks/deckyard/issues/1360)) ([e9d4eba](https://github.com/jaapstronks/deckyard/commit/e9d4eba40f23f0ee71ce61fe12a32cd95bdc8701))
* **slides:** every pyramid level is a visible surface on mist (B543) ([#1364](https://github.com/jaapstronks/deckyard/issues/1364)) ([0118b69](https://github.com/jaapstronks/deckyard/commit/0118b69ab9163d360d3cd78c5c9459d06b86133b))
* **slides:** the top of a lime pyramid is a visible surface (B541) ([#1362](https://github.com/jaapstronks/deckyard/issues/1362)) ([c9a900a](https://github.com/jaapstronks/deckyard/commit/c9a900a29f8f7773ed053fe2752e299ed349958c))

## [1.47.0](https://github.com/jaapstronks/deckyard/compare/v1.46.0...v1.47.0) (2026-09-28)


### Added

* store uploaded font variants privately and serve them from the app (B510) ([#1349](https://github.com/jaapstronks/deckyard/issues/1349)) ([04a113e](https://github.com/jaapstronks/deckyard/commit/04a113e8eb3c54da1b97843303425b1e8850ed33))


### Fixed

* **export:** an unreadable font costs that font, and every font role embeds its curated family (B508) ([#1353](https://github.com/jaapstronks/deckyard/issues/1353)) ([d2300bb](https://github.com/jaapstronks/deckyard/commit/d2300bb0965c5eabb54e9009d59a1f0f0014b099))
* **share-viewer:** read the analytics preference the way follow does (B503) ([#1350](https://github.com/jaapstronks/deckyard/issues/1350)) ([87e309b](https://github.com/jaapstronks/deckyard/commit/87e309b388a7b762bc0698ed44a0a641d1c13454))

## [1.46.0](https://github.com/jaapstronks/deckyard/compare/v1.45.0...v1.46.0) (2026-09-28)


### ⚠ BREAKING CHANGES

* **slide-types:** the slide-type CSS classes `.sfi-card` and `.sfi-card-title` (feedback-slide, follow-invite-slide) are replaced by `.sfi-qr-plate`, `.sfi-link` and `.sfi-method-label`, and the `.sfi-qr-wrap` wrapper is gone. Deckyard's own stylesheet moves with them, so core themes are unaffected; a fork that styles these names against its own copy of the slide types must rename the rules.

### Added

* route OIDC logins by organization claim ([af1fdac](https://github.com/jaapstronks/deckyard/commit/af1fdacc6b3571813d75b73881bfaa105e8ec21a))
* unify theme records and portable deck styling (B332) ([#1336](https://github.com/jaapstronks/deckyard/issues/1336)) ([98ae9cc](https://github.com/jaapstronks/deckyard/commit/98ae9cc2f97edc3501190f1d29abf5cfc7c70be4))


### Fixed

* **auth:** SSO provisioning writes the membership a multi-org session needs (B430) ([#1343](https://github.com/jaapstronks/deckyard/issues/1343)) ([d52fbb3](https://github.com/jaapstronks/deckyard/commit/d52fbb3930763e7f0c23ecf201f87b9561fd9f78))
* **capture:** prefer Google Chrome over the chromium-browser snap stub (B499) ([#1345](https://github.com/jaapstronks/deckyard/issues/1345)) ([f5a46af](https://github.com/jaapstronks/deckyard/commit/f5a46af7304614e4c2faab1a154cc862f32ed01b))
* **editor:** Escape goes to the topmost live surface (B493) ([#1340](https://github.com/jaapstronks/deckyard/issues/1340)) ([0c07124](https://github.com/jaapstronks/deckyard/commit/0c07124cfa6cee89a1fceeb42fc48bf70d2cd3e6))
* **presenter:** the top bar wraps and the stage fits what is left (B506) ([#1347](https://github.com/jaapstronks/deckyard/issues/1347)) ([2925fa0](https://github.com/jaapstronks/deckyard/commit/2925fa0abaac058be5d6d22090d3bb58bb520111))
* **slide-types:** give the follow-invite slide a QR plate, not two cards (B502) ([#1342](https://github.com/jaapstronks/deckyard/issues/1342)) ([f9f90d6](https://github.com/jaapstronks/deckyard/commit/f9f90d646d0b5524b5262efe9120682643545dc9))


### Changed

* keep the next release in 1.x during beta ([b1aa902](https://github.com/jaapstronks/deckyard/commit/b1aa9021b8ec382aa515ede3d2642fd906fee0ad))

## [1.45.0](https://github.com/jaapstronks/deckyard/compare/v1.44.0...v1.45.0) (2026-09-28)


### Added

* make deck card editor action primary (B490) ([648a1cb](https://github.com/jaapstronks/deckyard/commit/648a1cbeba54ac669b80ddf55940841a14affd9c))


### Fixed

* **api:** one form for a theme on v1 — library `theme`, `default` as its own value (B449) ([#1326](https://github.com/jaapstronks/deckyard/issues/1326)) ([a2365a9](https://github.com/jaapstronks/deckyard/commit/a2365a9d54ad78cad8f140e72ca59c52efdcca94))
* **follow:** the live-video overlay reaches the follow audience (B187) ([#1314](https://github.com/jaapstronks/deckyard/issues/1314)) ([b35c084](https://github.com/jaapstronks/deckyard/commit/b35c084fa114ed817bca372f128c255b28e86871))
* **import:** keep uninstalled bundle theme as default ([#1328](https://github.com/jaapstronks/deckyard/issues/1328)) ([4af8fb9](https://github.com/jaapstronks/deckyard/commit/4af8fb9e2394e3d41378180f429bf5ec3f38be27))
* resolve v1 slide type schemas against canonical and org types ([#1331](https://github.com/jaapstronks/deckyard/issues/1331)) ([d838645](https://github.com/jaapstronks/deckyard/commit/d838645398f9d16ba191e721429918bb7ec63571))
* **settings:** label the type builder's boolean controls (B495) ([#1339](https://github.com/jaapstronks/deckyard/issues/1339)) ([2466bcb](https://github.com/jaapstronks/deckyard/commit/2466bcbf6ef8fc8ff8f8ad65d025638ac39776c5))
* simplify editor save feedback and selection (B498) ([#1337](https://github.com/jaapstronks/deckyard/issues/1337)) ([946eec4](https://github.com/jaapstronks/deckyard/commit/946eec40a35e22cbcaf1d693ea4a5fc6f08533eb))
* **storage:** every create path checks the theme the way v1 does (B486) ([#1327](https://github.com/jaapstronks/deckyard/issues/1327)) ([dec17e1](https://github.com/jaapstronks/deckyard/commit/dec17e11ad1ca1e1a63bb8ef069aac2a8d192b11))
* **storage:** the create factory refuses a contentByLang that is not an object map (B485) ([#1323](https://github.com/jaapstronks/deckyard/issues/1323)) ([97200d9](https://github.com/jaapstronks/deckyard/commit/97200d96eb00fd105ed028a43fb3bb07108dba11))
* update share link capture recipes for Guests tab ([078435d](https://github.com/jaapstronks/deckyard/commit/078435d5efd9f5da77a7bbeb39d52dccddc6ee14))
* use viewer analytics preference in follow view ([2e4352b](https://github.com/jaapstronks/deckyard/commit/2e4352bed55475ab40d8419bdf11264ccfb6676f))

## [1.44.0](https://github.com/jaapstronks/deckyard/compare/v1.43.0...v1.44.0) (2026-09-26)


### Added

* **mcp:** a refused type change points the agent to the route (B260) ([#1290](https://github.com/jaapstronks/deckyard/issues/1290)) ([753369e](https://github.com/jaapstronks/deckyard/commit/753369e63de7f9c06f70aa9bb6c519f576182fa4))
* **scripts:** derive the counts planning notes cite (B393) ([#1307](https://github.com/jaapstronks/deckyard/issues/1307)) ([08da1f0](https://github.com/jaapstronks/deckyard/commit/08da1f089bb3ac5d66cdf50c55acf586d348768d))
* **slide-types:** a matrix names its axes, and the reader heads its grid with them (B304) ([#1318](https://github.com/jaapstronks/deckyard/issues/1318)) ([464db51](https://github.com/jaapstronks/deckyard/commit/464db514aad12bf58a9bbe99ec21837b3a54bb42))
* **slide-types:** a video carries its transcript into the reader (B303) ([#1317](https://github.com/jaapstronks/deckyard/issues/1317)) ([a23974d](https://github.com/jaapstronks/deckyard/commit/a23974d53be02810aab34ae5c78fb95642caf30f))


### Fixed

* **ai:** the generator prompt marks essential fields (B453) ([#1302](https://github.com/jaapstronks/deckyard/issues/1302)) ([82a1e84](https://github.com/jaapstronks/deckyard/commit/82a1e8461061bf2e705c1ac385249fed8dc04211))
* **api:** a v1 slide type change converts or is refused (B458) ([#1293](https://github.com/jaapstronks/deckyard/issues/1293)) ([ed5a899](https://github.com/jaapstronks/deckyard/commit/ed5a899bea7fbecb9e7e6d848732bbb701f9c22f))
* **api:** deck timestamps are real createdAt/updatedAt on API v1 (B448) ([#1292](https://github.com/jaapstronks/deckyard/issues/1292)) ([b2505b8](https://github.com/jaapstronks/deckyard/commit/b2505b8c1c9d4af6af5cc881625709efd0240b9f))
* **api:** v1 invalid slide data sends details as an object (B460) ([#1295](https://github.com/jaapstronks/deckyard/issues/1295)) ([86f9a6c](https://github.com/jaapstronks/deckyard/commit/86f9a6c3cdc55c1bfd0d7d882e387490e2454e74))
* **editor:** a published deck warns while an image without alt is live (B331) ([#1316](https://github.com/jaapstronks/deckyard/issues/1316)) ([4c12911](https://github.com/jaapstronks/deckyard/commit/4c12911a396175752b45e3d6b750715c07ff0a8e))
* **editor:** a selected text field keeps its ring when focus moves to the sidebar (B465) ([#1297](https://github.com/jaapstronks/deckyard/issues/1297)) ([b62cdcc](https://github.com/jaapstronks/deckyard/commit/b62cdcca578bcaa90d20801ed25e16f8133db22e))
* **editor:** the bootstrap holds i18n.active canonical (B484) ([#1322](https://github.com/jaapstronks/deckyard/issues/1322)) ([6b9a1fa](https://github.com/jaapstronks/deckyard/commit/6b9a1fa6481e83f0f8d47a02694763d0d404ebfb))
* **follow:** the language switcher offers the deck's own versions (B467) ([#1306](https://github.com/jaapstronks/deckyard/issues/1306)) ([60e2855](https://github.com/jaapstronks/deckyard/commit/60e2855a3d154cb85b88d116387b2d39eeb22ecb))
* **presenter:** the language switcher offers the deck's own versions (B207) ([#1304](https://github.com/jaapstronks/deckyard/issues/1304)) ([22fa6df](https://github.com/jaapstronks/deckyard/commit/22fa6df23ede06d5f867dd42c39f7f945c5bbaac))
* **publish:** an &lt;img&gt; without alt in author markup falls under the alt gate (B318) ([#1310](https://github.com/jaapstronks/deckyard/issues/1310)) ([3669b14](https://github.com/jaapstronks/deckyard/commit/3669b14ab07434d40854c43552aa5b1bb02bbae9))
* **published:** no public surface names the owner from their email (B461, B462) ([#1296](https://github.com/jaapstronks/deckyard/issues/1296)) ([b2da65f](https://github.com/jaapstronks/deckyard/commit/b2da65fe318f22948c3cb7e11608365f6c2af441))
* **published:** the JSON-LD of a published deck names no author (B459) ([#1294](https://github.com/jaapstronks/deckyard/issues/1294)) ([fd00704](https://github.com/jaapstronks/deckyard/commit/fd007043550b43a20a34fd155e2543c15e332eb5))
* **reader:** the reader speaks the deck language (B312, B319) ([#1315](https://github.com/jaapstronks/deckyard/issues/1315)) ([80ee0c0](https://github.com/jaapstronks/deckyard/commit/80ee0c0c177bab15249c70f6651e091cc2f311ca))
* **slide-types:** the logo wall scales with its count (B445) ([#1308](https://github.com/jaapstronks/deckyard/issues/1308)) ([ae19292](https://github.com/jaapstronks/deckyard/commit/ae192926dfa4041b66f126a619737b5aee558292))
* **slide-types:** the timeline sizes its cards on the slide canvas (B456) ([#1303](https://github.com/jaapstronks/deckyard/issues/1303)) ([6b7f932](https://github.com/jaapstronks/deckyard/commit/6b7f9326af73dd5c0e7a7d81fd6b61fa93bb5025))
* **storage:** the create factory refuses a non-canonical contentByLang key (B483) ([#1321](https://github.com/jaapstronks/deckyard/issues/1321)) ([ed181a6](https://github.com/jaapstronks/deckyard/commit/ed181a6a7f5ae4c8796a304aaf9c964599eb3243))
* **storage:** the library create seam refuses a non-canonical language-version key (B482) ([#1320](https://github.com/jaapstronks/deckyard/issues/1320)) ([809a9db](https://github.com/jaapstronks/deckyard/commit/809a9dbf99fdaf517c8f4923e8a5e4017040ff5c))
* **storage:** the write seam refuses a non-canonical language-version key (B481) ([#1319](https://github.com/jaapstronks/deckyard/issues/1319)) ([b175709](https://github.com/jaapstronks/deckyard/commit/b1757093fcaaa25edcd8df49ba47083403c7e9ce))
* **table:** the canvas header cells say scope="col", as the reader does (B473) ([#1313](https://github.com/jaapstronks/deckyard/issues/1313)) ([331dce9](https://github.com/jaapstronks/deckyard/commit/331dce9f3e83e55bd776e6350b615d89d4091798))
* **table:** the canvas heads each body row with &lt;th scope="row"&gt; (B313) ([#1311](https://github.com/jaapstronks/deckyard/issues/1311)) ([af91514](https://github.com/jaapstronks/deckyard/commit/af91514235c5d7d488d4f227ab50b1cd3cff499e))
* **ui:** an Escape a layer inside a modal consumed leaves the modal open (B471) ([#1309](https://github.com/jaapstronks/deckyard/issues/1309)) ([9441d9d](https://github.com/jaapstronks/deckyard/commit/9441d9d950ecdf3a9e25683c79a0853327f52ec3))
* **ui:** every Escape layer follows one contract (B472) ([#1312](https://github.com/jaapstronks/deckyard/issues/1312)) ([5086d5a](https://github.com/jaapstronks/deckyard/commit/5086d5af483e053a41c622607348e47110aca4c0))
* **ui:** JS buttons draw their icons from the Lucide set (B466) ([#1300](https://github.com/jaapstronks/deckyard/issues/1300)) ([a6a4f90](https://github.com/jaapstronks/deckyard/commit/a6a4f90448167b8a1e1d8d62c9b0d253ba613013))
* **ui:** the collab avatar stack gets a rung and a width cap in the topbar (B362) ([#1305](https://github.com/jaapstronks/deckyard/issues/1305)) ([4ceb69d](https://github.com/jaapstronks/deckyard/commit/4ceb69de3b7816ce3165d510ae2339227cda6ac9))
* **ui:** the last glyph icons move to the Lucide set, and the guard has no burndown (B466) ([#1301](https://github.com/jaapstronks/deckyard/issues/1301)) ([3883603](https://github.com/jaapstronks/deckyard/commit/38836035ef10040d08aa3d971cd7531e6b3c651f))
* **ui:** toast kind icons come from the Lucide set, and a guard refuses glyph icons (B466) ([#1299](https://github.com/jaapstronks/deckyard/issues/1299)) ([ee84210](https://github.com/jaapstronks/deckyard/commit/ee84210d105353aa5320a40b40f58cd23f88cb9d))

## [1.43.0](https://github.com/jaapstronks/deckyard/compare/v1.42.0...v1.43.0) (2026-09-24)


### Added

* **editor:** a click selects an image and shows Replace / Settings ([#1287](https://github.com/jaapstronks/deckyard/issues/1287)) ([56310b5](https://github.com/jaapstronks/deckyard/commit/56310b5c3fccc520984769487643dcf9d1312cb4))


### Fixed

* **presenter:** the language switch stays one row in a tight topbar (B324) ([#1289](https://github.com/jaapstronks/deckyard/issues/1289)) ([6b35b9b](https://github.com/jaapstronks/deckyard/commit/6b35b9b5bebb1d11dcde294578e5d339f7e05234))

## [1.42.0](https://github.com/jaapstronks/deckyard/compare/v1.41.1...v1.42.0) (2026-09-24)


### Added

* **api:** essential travels to agents beside required (B435) ([#1285](https://github.com/jaapstronks/deckyard/issues/1285)) ([5a08d04](https://github.com/jaapstronks/deckyard/commit/5a08d04f649ee65b9ad0af2f8edd21b719e92b82))
* **editor:** ghost chips stand at their seam and never cover content (B435) ([#1282](https://github.com/jaapstronks/deckyard/issues/1282)) ([af97e04](https://github.com/jaapstronks/deckyard/commit/af97e04e8df362c677564db68c8d90e20bb770a5))
* **slide-types:** essential fields across all core types (B435) ([#1283](https://github.com/jaapstronks/deckyard/issues/1283)) ([1bdbeb9](https://github.com/jaapstronks/deckyard/commit/1bdbeb96f1997ba732f28d3b10c29826fbab7073))
* **slide-types:** the builder declares essential beside required (B435) ([#1286](https://github.com/jaapstronks/deckyard/issues/1286)) ([740a992](https://github.com/jaapstronks/deckyard/commit/740a9926b7dcf49b434e10737aa2123c211e3e1b))


### Fixed

* **api:** theme and lang have one name on the public API, and PUT switches theme (B446) ([#1280](https://github.com/jaapstronks/deckyard/issues/1280)) ([d59e4cc](https://github.com/jaapstronks/deckyard/commit/d59e4cc829d1e61e6ab3966981f9bf64c31efcb0))
* **export:** the reader and print handout use the one .sr-only (B447) ([#1284](https://github.com/jaapstronks/deckyard/issues/1284)) ([b76b2b6](https://github.com/jaapstronks/deckyard/commit/b76b2b67873992b7c790ea151748b63a9c94bf0c))
* **import:** a slide-jump follows its slide's regenerated id on import (B314) ([3ea0b00](https://github.com/jaapstronks/deckyard/commit/3ea0b00c66042dad72faf5d04a6542b83901e029))
* **ui:** an untitled blank presentation is refused at the title field (B444) ([#1281](https://github.com/jaapstronks/deckyard/issues/1281)) ([b2b13e6](https://github.com/jaapstronks/deckyard/commit/b2b13e6d1df11fc0cd510f9cdc31576fa584a083))
* **ui:** one visually-hidden utility, .sr-only (B361) ([#1277](https://github.com/jaapstronks/deckyard/issues/1277)) ([c635e6c](https://github.com/jaapstronks/deckyard/commit/c635e6c2820230bf4b378c437e61322320c63a93))

## [1.41.1](https://github.com/jaapstronks/deckyard/compare/v1.41.0...v1.41.1) (2026-09-24)


### Fixed

* **library:** Copy in the slide library lands on the slide clipboard ([#1275](https://github.com/jaapstronks/deckyard/issues/1275)) ([4815f22](https://github.com/jaapstronks/deckyard/commit/4815f22dda8a6c4e6f4fb91f706270366da6cdf0))

## [1.41.0](https://github.com/jaapstronks/deckyard/compare/v1.40.0...v1.41.0) (2026-09-24)


### Added

* **slides:** image blocks carry a description, so a person card has one form (B443) ([#1274](https://github.com/jaapstronks/deckyard/issues/1274)) ([1cc1e95](https://github.com/jaapstronks/deckyard/commit/1cc1e95df0dd43496d0638c3c953ad40cdf881b3))
* **themes:** the theme record carries every core and fork theme losslessly (B437) ([#1269](https://github.com/jaapstronks/deckyard/issues/1269)) ([1c66a2c](https://github.com/jaapstronks/deckyard/commit/1c66a2c7d77f8423c5fe1e97cb3026bfe2277a8a))


### Fixed

* **editor:** Duplicate in the header menu copies the slide with its children (D118) ([#1272](https://github.com/jaapstronks/deckyard/issues/1272)) ([7b1bcdf](https://github.com/jaapstronks/deckyard/commit/7b1bcdf2a46dabb3859476f6aac70aa33a9007dd))
* **presenter:** the countdown controls follow the presenter chrome in fullscreen (B279) ([#1271](https://github.com/jaapstronks/deckyard/issues/1271)) ([5b40fa5](https://github.com/jaapstronks/deckyard/commit/5b40fa5f1607a8edc4e6095ac042a281a24a4de1))
* **ui:** every import tab refuses inline, and toast.warning is gone (B309) ([#1273](https://github.com/jaapstronks/deckyard/issues/1273)) ([1896640](https://github.com/jaapstronks/deckyard/commit/1896640d83b54dcd17a7c9f5a3170239d3a55ad1))

## [1.40.0](https://github.com/jaapstronks/deckyard/compare/v1.39.0...v1.40.0) (2026-09-24)


### Added

* **auth:** the sign-in card carries the instance's SSO label and logo (B432) ([#1267](https://github.com/jaapstronks/deckyard/issues/1267)) ([0a1c685](https://github.com/jaapstronks/deckyard/commit/0a1c6853238538051f4cb8b16ec39dfa46563600))
* **email:** the weekly digests are written in the recipient's language (B390) ([#1242](https://github.com/jaapstronks/deckyard/issues/1242)) ([81ddf2b](https://github.com/jaapstronks/deckyard/commit/81ddf2b446fd82f94333dce86bd93fd0a0c20d08))
* **sandbox:** guests do not share with each other, and the UI says why (B355) ([#1239](https://github.com/jaapstronks/deckyard/issues/1239)) ([cbaa0de](https://github.com/jaapstronks/deckyard/commit/cbaa0de3db8ccc2872af342375e652843e7ef40d))


### Fixed

* **api:** every revision 409 names its last writer, built by one helper (B217) ([#1261](https://github.com/jaapstronks/deckyard/issues/1261)) ([60231f1](https://github.com/jaapstronks/deckyard/commit/60231f147e4c83aef1e69fec1b65103246ef5df9))
* **data-sources:** a failing provider refuses in its own words (B417) ([#1255](https://github.com/jaapstronks/deckyard/issues/1255)) ([eb3fc9a](https://github.com/jaapstronks/deckyard/commit/eb3fc9a6363cf9c1cdf39bfe74aa5d8cbcb0f34d))
* **digest:** the job reads the Preferences digest setting, and Sunday stays Sunday (B407) ([#1240](https://github.com/jaapstronks/deckyard/issues/1240)) ([442e3e3](https://github.com/jaapstronks/deckyard/commit/442e3e34965f0400769e78258fef28225176d171))
* **editor:** saving to the slide library follows the type's declaration (B401) ([#1245](https://github.com/jaapstronks/deckyard/issues/1245)) ([cf61dbb](https://github.com/jaapstronks/deckyard/commit/cf61dbb1691765945ad517c3df8e61b4edc945c8))
* **email:** every mail reads its recipient's language (B400) ([#1241](https://github.com/jaapstronks/deckyard/issues/1241)) ([dc015e2](https://github.com/jaapstronks/deckyard/commit/dc015e20affcac10e043beea80fd7e80059d6f1a))
* **interactions:** the likert protocol reads its scale from the declaration (B316) ([#1263](https://github.com/jaapstronks/deckyard/issues/1263)) ([dddf378](https://github.com/jaapstronks/deckyard/commit/dddf378169ce18716c3f518b9b18738ca0568fe6))
* **media:** a refused ImageKit copy is one sentence, never ImageKit's JSON (B412) ([#1251](https://github.com/jaapstronks/deckyard/issues/1251)) ([ffac07b](https://github.com/jaapstronks/deckyard/commit/ffac07b15f4a5e9d45accfbe2b415d16df862031))
* **media:** an ImageKit sort has one spelling; lower case is a 400 (B273) ([#1260](https://github.com/jaapstronks/deckyard/issues/1260)) ([54664ff](https://github.com/jaapstronks/deckyard/commit/54664ffa7b1c309197fc07ac7fdde41ace499bc3))
* **media:** the ImageKit browse routes refuse in their own words (B415) ([#1253](https://github.com/jaapstronks/deckyard/issues/1253)) ([5d8dfbf](https://github.com/jaapstronks/deckyard/commit/5d8dfbf00430d9f1758774efa9fc3943dcfbb967))
* **notion:** the Notion seam refuses in its own words (B416) ([#1254](https://github.com/jaapstronks/deckyard/issues/1254)) ([40e8f93](https://github.com/jaapstronks/deckyard/commit/40e8f934ba6d9930fb413669d83e816ff1ffe748))
* **organization:** the no-mail invite report names the way in and stays (B433) ([#1266](https://github.com/jaapstronks/deckyard/issues/1266)) ([c81b637](https://github.com/jaapstronks/deckyard/commit/c81b6374977a5abbea763f8d8cccd6c4799dc62e))
* **questions:** anonymous capabilities is a 401, the gate's answer (B409) ([#1249](https://github.com/jaapstronks/deckyard/issues/1249)) ([b915ca2](https://github.com/jaapstronks/deckyard/commit/b915ca216c9612b9a4df473c5fc01d402895570e))
* **routes:** every capturing /api row declares its captures (B399, 1/2) ([#1243](https://github.com/jaapstronks/deckyard/issues/1243)) ([56395d0](https://github.com/jaapstronks/deckyard/commit/56395d0a5f3f8dbc329d7e01ed0f2f3f03c7465e))
* **routes:** every capturing route row declares its captures (B399, 2/2) ([#1244](https://github.com/jaapstronks/deckyard/issues/1244)) ([b3263d4](https://github.com/jaapstronks/deckyard/commit/b3263d4f60d0347af37aa41feb21f00032068b76))
* **sandbox:** the banner states the TTL from SANDBOX_TTL_HOURS (B356) ([#1237](https://github.com/jaapstronks/deckyard/issues/1237)) ([cf6204e](https://github.com/jaapstronks/deckyard/commit/cf6204e76b1794d3999b3efad2ce73b288dc85b1))
* **server:** SSE routes clean up through openSseStream's onClose (B404) ([#1248](https://github.com/jaapstronks/deckyard/issues/1248)) ([9603cd9](https://github.com/jaapstronks/deckyard/commit/9603cd99bc4fbf08b40f3f0b066f334d7ee64c8f))
* **slide-library:** a tag is {id, name}, in the client too (B402) ([#1246](https://github.com/jaapstronks/deckyard/issues/1246)) ([b81f8cb](https://github.com/jaapstronks/deckyard/commit/b81f8cba084c638830645ce7224093f883ad1966))
* **slide-library:** the card menu reads canEdit, a refusal is a sentence (B411) ([#1250](https://github.com/jaapstronks/deckyard/issues/1250)) ([3b328e5](https://github.com/jaapstronks/deckyard/commit/3b328e5466ac736a138a0d43e4a4c672e08ec093))
* **slide-types:** deleting a custom type in use refuses with the count (B414) ([#1252](https://github.com/jaapstronks/deckyard/issues/1252)) ([c473c3c](https://github.com/jaapstronks/deckyard/commit/c473c3cb418f721093807d6ada5013d6e0f24ace))
* **slides:** every route that makes a slide goes through newSlide() (B272) ([#1262](https://github.com/jaapstronks/deckyard/issues/1262)) ([a813392](https://github.com/jaapstronks/deckyard/commit/a8133924a971aa72e4c8225c03dd4d7faa7617d1))
* **stock-media:** a Giphy/Unsplash 200 in the wrong shape is 502 too (B421) ([#1259](https://github.com/jaapstronks/deckyard/issues/1259)) ([39e92b9](https://github.com/jaapstronks/deckyard/commit/39e92b998caedcc8e25ef2e5ba36690e924b93ae))
* **stock-media:** a Giphy/Unsplash upstream failure is 502 in its own words (B419) ([#1257](https://github.com/jaapstronks/deckyard/issues/1257)) ([6f7b6c8](https://github.com/jaapstronks/deckyard/commit/6f7b6c8f2ad1a22379a4f8f2590e8cb83b91a8a4))
* **stock-media:** an unreadable Giphy/Unsplash 200 is 502 too, and the dead not-configured guards are gone (B420) ([#1258](https://github.com/jaapstronks/deckyard/issues/1258)) ([d8fb299](https://github.com/jaapstronks/deckyard/commit/d8fb29973b353af524478cccc15233e4d65980c2))
* **themes:** the Home theme tile shows the theme's own ground (B431) ([#1265](https://github.com/jaapstronks/deckyard/issues/1265)) ([f6dc6d5](https://github.com/jaapstronks/deckyard/commit/f6dc6d5665539f010318b027ce93be6eafbbc455))
* **trash:** the trash hint reads only the server's retention window (B405) ([#1264](https://github.com/jaapstronks/deckyard/issues/1264)) ([96c8dda](https://github.com/jaapstronks/deckyard/commit/96c8ddaf44647fba2c9f8d9d5fd43f0b67afd18c))
* **uploads:** JPEG has one content type, image/jpeg (B403) ([#1247](https://github.com/jaapstronks/deckyard/issues/1247)) ([d8e03aa](https://github.com/jaapstronks/deckyard/commit/d8e03aa24aad4b0f0b02248eafcbd8e4124a516f))


### Security

* **tags:** the deck tags routes authorize the deck (B436) ([#1268](https://github.com/jaapstronks/deckyard/issues/1268)) ([ed249ea](https://github.com/jaapstronks/deckyard/commit/ed249ea4e02128bb1d6291c6917f7b722d63d794))

## [1.39.0](https://github.com/jaapstronks/deckyard/compare/v1.38.2...v1.39.0) (2026-09-23)


### Added

* **media:** hide ImageKit files by tag in the picker (IMAGEKIT_HIDDEN_TAGS) ([#1236](https://github.com/jaapstronks/deckyard/issues/1236)) ([29ef90d](https://github.com/jaapstronks/deckyard/commit/29ef90d5477f3e64bd7cf304a061f0092beeed8f))


### Fixed

* **editor:** the language controller carries no AI action where AI is off (B398) ([#1234](https://github.com/jaapstronks/deckyard/issues/1234)) ([f9270bb](https://github.com/jaapstronks/deckyard/commit/f9270bba549150d3d754e25e79a9a1a71e08d467))

## [1.38.2](https://github.com/jaapstronks/deckyard/compare/v1.38.1...v1.38.2) (2026-09-23)


### Fixed

* **client:** the body of an api() call is a value, not a string (B345) ([568b03a](https://github.com/jaapstronks/deckyard/commit/568b03a1451a0cc3f8d518a023dde69c700475b8))
* **config:** keep .env.example comments off the value lines (B378) ([28b4cdf](https://github.com/jaapstronks/deckyard/commit/28b4cdf4a1ac3622bc4fda1f31cebf989d45d4fa))
* **editor:** a field has one name, and the schema holds the key to it (B395) ([#1227](https://github.com/jaapstronks/deckyard/issues/1227)) ([9bcb208](https://github.com/jaapstronks/deckyard/commit/9bcb208059cc2f607b44cdb147cd9cdc313268bc))
* **editor:** the PPTX export row says each slide is an image (B321) ([#1231](https://github.com/jaapstronks/deckyard/issues/1231)) ([64b5a68](https://github.com/jaapstronks/deckyard/commit/64b5a68c1b07df439a78f2966331540e102b4d10))
* **editor:** with AI off, no AI entry is built (B346) ([#1230](https://github.com/jaapstronks/deckyard/issues/1230)) ([53fe1f8](https://github.com/jaapstronks/deckyard/commit/53fe1f88229b55bfed5af73f61e30877f4205ae7))
* **email:** the export-ready mail carries the recipient's language (B389) ([7d08cb2](https://github.com/jaapstronks/deckyard/commit/7d08cb21a12abebf0e13675efa40d83695d5e634))
* **export:** the bulk export carries the exporter's own star (B374) ([#1222](https://github.com/jaapstronks/deckyard/issues/1222)) ([212baf7](https://github.com/jaapstronks/deckyard/commit/212baf7a486c65a5d465bcee4ef0b6c0fed2ed44))
* **i18n:** one locale list, derived from disk, and auth mail in the recipient's language (B379) ([#1219](https://github.com/jaapstronks/deckyard/issues/1219)) ([4e649a2](https://github.com/jaapstronks/deckyard/commit/4e649a26170e0133ec952115e1198cd93c274bfe))
* **search:** one case fold per comparison, and typed wildcards are letters (B388) ([#1223](https://github.com/jaapstronks/deckyard/issues/1223)) ([3a512b0](https://github.com/jaapstronks/deckyard/commit/3a512b0caa6cdecd5d88776ecabdce3600403b1b))
* **server:** a non-streaming POST whose client leaves stops working (B397) ([#1233](https://github.com/jaapstronks/deckyard/issues/1233)) ([250e389](https://github.com/jaapstronks/deckyard/commit/250e389a82c523c21292ea2243ac5bbb38d7cb95))
* **server:** a POST-SSE stream stops when the client goes away (B347) ([4aa7416](https://github.com/jaapstronks/deckyard/commit/4aa7416046910ca1ef503a91d91e2322867a63bc))
* **slide-library:** one authority over who may insert a slide type (B386) ([#1215](https://github.com/jaapstronks/deckyard/issues/1215)) ([77851a7](https://github.com/jaapstronks/deckyard/commit/77851a70d378e736c3564ce0a8208bd392d25286))
* **slide-runtime:** let the countdown init decide on markup, not on a type name (B387) ([#1220](https://github.com/jaapstronks/deckyard/issues/1220)) ([879390b](https://github.com/jaapstronks/deckyard/commit/879390b05d70300b3866aadcfafa55280ff85190))
* **slide-types:** give the pyramid slide a Dutch nl title (B384) ([#1221](https://github.com/jaapstronks/deckyard/issues/1221)) ([1beee6d](https://github.com/jaapstronks/deckyard/commit/1beee6d03130cfce1b7347069804fbcda50b130f))
* **slide-types:** markup that arrives after the inits still gets its runtime (B391) ([42b7732](https://github.com/jaapstronks/deckyard/commit/42b773257994a9264701d63360689bc2e8688814))
* **slide-types:** one answer about who inserts the Follow-along invite (B368) ([#1213](https://github.com/jaapstronks/deckyard/issues/1213)) ([5ccb42e](https://github.com/jaapstronks/deckyard/commit/5ccb42e1612478b8a8f987d61d3d54d5485aa9f1))
* **slide-types:** one copy table for the follow-invite slide (B383) ([#1216](https://github.com/jaapstronks/deckyard/issues/1216)) ([713ca33](https://github.com/jaapstronks/deckyard/commit/713ca33b4417486f59ba9701c1aa209409f8fe90))
* **storage:** resolve a tag name through one race-free insert (B373) ([#1212](https://github.com/jaapstronks/deckyard/issues/1212)) ([213aad9](https://github.com/jaapstronks/deckyard/commit/213aad9cf74cd5e76578a439db5f192bdd2e7119))
* **storage:** stamp a collection's metadata after the membership swap (B372) ([762a181](https://github.com/jaapstronks/deckyard/commit/762a181315235611108b4d3067bacb8843b94df1))
* **table-slide:** the add-row button lands under the table, and columns grow on the canvas (B394) ([#1226](https://github.com/jaapstronks/deckyard/issues/1226)) ([b08c9cb](https://github.com/jaapstronks/deckyard/commit/b08c9cb903e5f06aae090e8ff3fff07c964c20df))

## [1.38.1](https://github.com/jaapstronks/deckyard/compare/v1.38.0...v1.38.1) (2026-09-20)


### Fixed

* **i18n:** one spelling per Dutch compound in the slide-type copy (B363) ([beaf2d0](https://github.com/jaapstronks/deckyard/commit/beaf2d0ac5c05f4f96dbccf92adefe6cf23a7f91))
* **i18n:** the presenter stage and the en locale stop speaking Dutch, and the notes Q&A reads one promote rule (B365) ([#1200](https://github.com/jaapstronks/deckyard/issues/1200)) ([ae11945](https://github.com/jaapstronks/deckyard/commit/ae11945cf02de48a3e657d31a0c14bbed8e90ad7))
* **image-library:** one spelling for the star of the caller (B344) ([#1206](https://github.com/jaapstronks/deckyard/issues/1206)) ([dc6ae97](https://github.com/jaapstronks/deckyard/commit/dc6ae9797cd9193f787b8ec79572f7f5d0c1da1e))
* **library:** a copy carries the whole item, and the library tells the truth about dates and formats (B366) ([#1202](https://github.com/jaapstronks/deckyard/issues/1202)) ([e2e5448](https://github.com/jaapstronks/deckyard/commit/e2e54487ec4937c7872b3dcc8d1c0bc86f0874b2))
* **scripts:** drop the unreachable isPostgresMode() branch from two importers (B367) ([#1207](https://github.com/jaapstronks/deckyard/issues/1207)) ([86706a8](https://github.com/jaapstronks/deckyard/commit/86706a82c98b6f2ea9b62fa4d4aac7d2c8e83b56))
* **storage:** a tag name the column cannot carry is a 400, not a 500 (B370) ([#1205](https://github.com/jaapstronks/deckyard/issues/1205)) ([1dc1bca](https://github.com/jaapstronks/deckyard/commit/1dc1bca3703f1330d9f3a47b96fce1fe719010cc))
* **storage:** replacing a collection's membership is one transaction (B371) ([#1204](https://github.com/jaapstronks/deckyard/issues/1204)) ([b358ed9](https://github.com/jaapstronks/deckyard/commit/b358ed9198a94c542321d908dfcbd3f1c7b90f4c))
* **storage:** replacing a row's tags is one transaction, in one place (B343) ([#1203](https://github.com/jaapstronks/deckyard/issues/1203)) ([1f06713](https://github.com/jaapstronks/deckyard/commit/1f0671334af95c909256a5c39155341b4324716c))

## [1.38.0](https://github.com/jaapstronks/deckyard/compare/v1.37.0...v1.38.0) (2026-09-19)


### Added

* **capture:** editor-canvas marketing shots in both languages ([#1190](https://github.com/jaapstronks/deckyard/issues/1190)) ([a8b76df](https://github.com/jaapstronks/deckyard/commit/a8b76dfc2d65dd2f4a713aa98bdfde618d7f6f5b))
* **share:** embed beside the public link, tabs named after the audience ([#1185](https://github.com/jaapstronks/deckyard/issues/1185)) ([ed6f4aa](https://github.com/jaapstronks/deckyard/commit/ed6f4aa6a7443c451671384ef6e8d489702df0f5))


### Fixed

* **ai:** every AI entry follows the AI_ENABLED kill switch ([#1186](https://github.com/jaapstronks/deckyard/issues/1186)) ([9dfa80c](https://github.com/jaapstronks/deckyard/commit/9dfa80c7646ae9d1f50c70ae1b924eee070aba24))
* **ai:** stop server analysis when the client cancels ([#1187](https://github.com/jaapstronks/deckyard/issues/1187)) ([59cf24a](https://github.com/jaapstronks/deckyard/commit/59cf24a860b4fd65671441c43896626e422c26b0))
* **api:** a non-uuid collaborator id is a 404, not a 500 (B359) ([8b0c0aa](https://github.com/jaapstronks/deckyard/commit/8b0c0aa20c8e936521befb35c4bd7aa1d9c51c6a))
* **api:** a non-UUID presentation id is a 404, not a 500 (B222) ([8df65b7](https://github.com/jaapstronks/deckyard/commit/8df65b7b1a67178ee4f37f4c3e0dc27f1ffa152b))
* **api:** every id capture is shape-checked, not just the first (B360) ([71e7a5c](https://github.com/jaapstronks/deckyard/commit/71e7a5c66833637503886fa5c39fe5b482dd7532))
* **capture:** render captures with a mouse on Linux (headful on Xvfb) ([#1192](https://github.com/jaapstronks/deckyard/issues/1192)) ([7e4df75](https://github.com/jaapstronks/deckyard/commit/7e4df75d937ec8f9a4ab443afa7d39c8002f6c24))
* **client:** merge caller headers into the api() defaults ([#1183](https://github.com/jaapstronks/deckyard/issues/1183)) ([70d96f6](https://github.com/jaapstronks/deckyard/commit/70d96f61ca426343ef8ca6afbc5b586c1b712f3b))
* **editor:** one topbar that fits at every width (B354) ([bbd171c](https://github.com/jaapstronks/deckyard/commit/bbd171cfae04762f507d23db434c16e94f9f76ff))
* **export:** the PPTX video placeholder speaks the deck's language (B358) ([0c8329d](https://github.com/jaapstronks/deckyard/commit/0c8329df1d3c059e646079d297e891b30ad06eec))
* **install:** the Node install path states and enforces its PostgreSQL requirement (B364) ([#1198](https://github.com/jaapstronks/deckyard/issues/1198)) ([d9ee510](https://github.com/jaapstronks/deckyard/commit/d9ee510683d3cf9ae1cc40d07cbd8608c66fb44b))
* **sandbox:** a guest is a users row, so it owns the decks it creates ([#1188](https://github.com/jaapstronks/deckyard/issues/1188)) ([f3c0ced](https://github.com/jaapstronks/deckyard/commit/f3c0cedbeee6825798c96e0650841a2e9f7206a4))
* **sandbox:** first-visitor sweep fixes, incl. guest session leak (B350) ([#1191](https://github.com/jaapstronks/deckyard/issues/1191)) ([3e1c515](https://github.com/jaapstronks/deckyard/commit/3e1c515cefd5b3ff05e653fce9e93a6556f52e29))
* **sandbox:** make the example decks say something that holds up ([#1189](https://github.com/jaapstronks/deckyard/issues/1189)) ([3d6863d](https://github.com/jaapstronks/deckyard/commit/3d6863d333c45d21b9aee274ded2515c35ddbbff))

## [1.37.0](https://github.com/jaapstronks/deckyard/compare/v1.36.1...v1.37.0) (2026-09-18)


### Added

* **library:** edit a library slide with the full slide form ([#1179](https://github.com/jaapstronks/deckyard/issues/1179)) ([3084957](https://github.com/jaapstronks/deckyard/commit/308495777858eb2c52f30cd38be4c1fe206c5da0))


### Fixed

* **library:** store slide-library favorites per user ([#1182](https://github.com/jaapstronks/deckyard/issues/1182)) ([1dc8b87](https://github.com/jaapstronks/deckyard/commit/1dc8b87ece89e8c8eb8909d9174caa2a44abf060))


### Security

* **library:** tags routes follow the library save contract ([#1181](https://github.com/jaapstronks/deckyard/issues/1181)) ([bbb0e5a](https://github.com/jaapstronks/deckyard/commit/bbb0e5a41a74b309683ffb218a959224b06c3f99))

## [1.36.1](https://github.com/jaapstronks/deckyard/compare/v1.36.0...v1.36.1) (2026-09-18)


### Security

* **library:** one server-side save contract for library items ([#1177](https://github.com/jaapstronks/deckyard/issues/1177)) ([d4a8a1c](https://github.com/jaapstronks/deckyard/commit/d4a8a1c331b9689cc9011acd93201bceedd10f3c))

## [1.36.0](https://github.com/jaapstronks/deckyard/compare/v1.35.0...v1.36.0) (2026-09-18)


### Added

* batch 2026-09-17 - fork root declaration and a dead-CSS gate that reads declarations ([#1173](https://github.com/jaapstronks/deckyard/issues/1173)) ([d91efe4](https://github.com/jaapstronks/deckyard/commit/d91efe4a24802bcee324c8e42e6f427933f57587))
* **media:** an ImageKit pick becomes your own media before it reaches a slide ([#1175](https://github.com/jaapstronks/deckyard/issues/1175)) ([34c38ee](https://github.com/jaapstronks/deckyard/commit/34c38eeea1de2cad0073999b4a80a099a5995445))
* **trash:** decks are deleted after the retention window the trash promises ([#1176](https://github.com/jaapstronks/deckyard/issues/1176)) ([d4828d1](https://github.com/jaapstronks/deckyard/commit/d4828d1abdad913bb0023fdc77e7d8c7274208ec))


### Fixed

* **capture:** the capture window sits on a screen that holds it ([#1170](https://github.com/jaapstronks/deckyard/issues/1170)) ([3003b10](https://github.com/jaapstronks/deckyard/commit/3003b109ebc24c1840678657070c73505e2d7169))
* **deck:** a file that is not a zip is refused in the format's own words ([#1167](https://github.com/jaapstronks/deckyard/issues/1167)) ([191df81](https://github.com/jaapstronks/deckyard/commit/191df811a36c2141d4a171c400cf108c5a688078))
* **editor:** show inline formatting and keep row fields in reading order ([#1171](https://github.com/jaapstronks/deckyard/issues/1171)) ([44bec48](https://github.com/jaapstronks/deckyard/commit/44bec48449f71b7744f27d2a63f55322421d7c29))
* **picker:** library tiles keep their own content when the preview restyles ([#1169](https://github.com/jaapstronks/deckyard/issues/1169)) ([8b99a09](https://github.com/jaapstronks/deckyard/commit/8b99a09bcdcdef8df5cb5ae96e951897205db6b5))
* **slides:** a collection under a heading centres in the space below it ([#1172](https://github.com/jaapstronks/deckyard/issues/1172)) ([5104db3](https://github.com/jaapstronks/deckyard/commit/5104db3e7fa9d3e5c17529e84bf97145e75ca84f))
* **slides:** image blocks pack to the space they have, and their titles line up ([#1174](https://github.com/jaapstronks/deckyard/issues/1174)) ([1882994](https://github.com/jaapstronks/deckyard/commit/18829940b8695befe7234024985c80592acdc29b))

## [1.35.0](https://github.com/jaapstronks/deckyard/compare/v1.34.0...v1.35.0) (2026-09-17)


### ⚠ BREAKING CHANGES

* **deck:** /api/v1/schema/deck.json no longer describes the stored model (no id, schemaVersion, created, modified, settings, description; format, version and title are required; slides carry no id). The JSON and .deck exports ignore ?lang= and carry every language. Import refuses a deck whose lang or translation tag is not a supported deck language, or whose lang contradicts the request's.

### Added

* **deck:** export and import a .deck from the app ([#1154](https://github.com/jaapstronks/deckyard/issues/1154)) ([3e4cff2](https://github.com/jaapstronks/deckyard/commit/3e4cff2d0eeba273cb6a53057e21009b32701c09))
* **deck:** the .deck bundle carries its database theme ([#1152](https://github.com/jaapstronks/deckyard/issues/1152)) ([a374ec7](https://github.com/jaapstronks/deckyard/commit/a374ec7055da3670fc6d765f40d313682ebbf7e4))
* **deck:** the .deck bundle carries the database slide types it uses ([#1153](https://github.com/jaapstronks/deckyard/issues/1153)) ([b197674](https://github.com/jaapstronks/deckyard/commit/b197674a6078148e2418c667692f3ae0ba54e7bc))
* **deck:** the portable deck carries every language, notes, duration and visibility ([#1151](https://github.com/jaapstronks/deckyard/issues/1151)) ([daf6323](https://github.com/jaapstronks/deckyard/commit/daf6323a3dd7dd40db55077ada1b983573bf8eb4))
* **media:** the image source chooser shows cards with a primary source ([#1149](https://github.com/jaapstronks/deckyard/issues/1149)) ([089e2b8](https://github.com/jaapstronks/deckyard/commit/089e2b8904cb330c3b056edac2e064237ec7a51a))
* **print:** the handout reads the reader's projection ([a1d9a7a](https://github.com/jaapstronks/deckyard/commit/a1d9a7af3a03043a386c23601bfd27b23da5a8a5))
* **reader:** an aside projects as &lt;aside&gt; naming its kind; text-blocks draws the first row heading ([#1162](https://github.com/jaapstronks/deckyard/issues/1162)) ([2a360ab](https://github.com/jaapstronks/deckyard/commit/2a360ab1ad8401d9c2df59e98b9fcb5a3aefbef2))
* **reader:** custom-html projects its content, not its source ([#1161](https://github.com/jaapstronks/deckyard/issues/1161)) ([8703036](https://github.com/jaapstronks/deckyard/commit/8703036eca882b38482eccad25a98b80ac4d0ef8))
* **reader:** every surface names its slide type, field and semantic enums ([#1155](https://github.com/jaapstronks/deckyard/issues/1155)) ([75bc038](https://github.com/jaapstronks/deckyard/commit/75bc0381ab50e5c31f1723076e3ddac7c9848ddb))
* **reader:** fields say what they are: unitKey, hrefKey, headingKey, duration, scale, url and email ([#1159](https://github.com/jaapstronks/deckyard/issues/1159)) ([904d23a](https://github.com/jaapstronks/deckyard/commit/904d23ae1dc1e2c751927b45b50fee33032bddff))
* **reader:** list order, item headings and row headers are declarations ([#1158](https://github.com/jaapstronks/deckyard/issues/1158)) ([46f15fc](https://github.com/jaapstronks/deckyard/commit/46f15fc8e3cf7291fadf712d05daf996a3fe5642))
* **reader:** pictures read true or nothing; publishing refuses a picture without alt text ([#1160](https://github.com/jaapstronks/deckyard/issues/1160)) ([1b6bf4b](https://github.com/jaapstronks/deckyard/commit/1b6bf4b92f39d7d71509161bece64128c67f1f8b))
* **reader:** the projection knows its language; callout copy and chart labels reach the reader ([#1157](https://github.com/jaapstronks/deckyard/issues/1157)) ([7f74a14](https://github.com/jaapstronks/deckyard/commit/7f74a14fecc7b246e6918b60ce8e85607e451767))
* **reader:** the projection reads role: blockquote, footer, eyebrow, figcaption ([#1156](https://github.com/jaapstronks/deckyard/issues/1156)) ([db26a89](https://github.com/jaapstronks/deckyard/commit/db26a89466f3d8bd958719881bdc4e73d871ecdb))


### Fixed

* **markdown:** typed numbered lists become one list, numbered from their start ([#1165](https://github.com/jaapstronks/deckyard/issues/1165)) ([d1f4169](https://github.com/jaapstronks/deckyard/commit/d1f4169bf8c199e93e7f1bff14dcc667c2697f78))
* **mcp:** --help lists the tools and prompts the server registers ([#1164](https://github.com/jaapstronks/deckyard/issues/1164)) ([fc24207](https://github.com/jaapstronks/deckyard/commit/fc24207b8b87a3ce6204088aca828406a3ff99c9))


### Changed

* **release:** keep the beta line at 1.35.0 for [#1151](https://github.com/jaapstronks/deckyard/issues/1151) ([44649d5](https://github.com/jaapstronks/deckyard/commit/44649d52351d6dfa2d7ff587a293d6331b49edb7))

## [1.34.0](https://github.com/jaapstronks/deckyard/compare/v1.33.5...v1.34.0) (2026-09-16)


### Added

* **reader:** the slide heading is a role: 'heading' declaration ([#1148](https://github.com/jaapstronks/deckyard/issues/1148)) ([779a285](https://github.com/jaapstronks/deckyard/commit/779a285a2c61d3de49cafc51e00a051fb1890343))


### Fixed

* **export:** image blocks with original aspect and emoji export as in the editor ([#1147](https://github.com/jaapstronks/deckyard/issues/1147)) ([93f611b](https://github.com/jaapstronks/deckyard/commit/93f611beaf4fa0b0d08cab4aee428eeb05869193))
* **share:** render server-drawn slide types for anonymous viewers ([#1146](https://github.com/jaapstronks/deckyard/issues/1146)) ([ae75f5c](https://github.com/jaapstronks/deckyard/commit/ae75f5c45202e50d57014bbf26f80dd48b19bd41))
* **slide-render:** render server-drawn types without a deck ([#1144](https://github.com/jaapstronks/deckyard/issues/1144)) ([ec42a7a](https://github.com/jaapstronks/deckyard/commit/ec42a7a3a780496bfffec8c9a47447859590a1d1))

## [1.33.5](https://github.com/jaapstronks/deckyard/compare/v1.33.4...v1.33.5) (2026-09-15)


### Fixed

* **slide-library:** run library items through the schema funnel ([#1141](https://github.com/jaapstronks/deckyard/issues/1141)) ([47021f4](https://github.com/jaapstronks/deckyard/commit/47021f489a576c0df3574dc784565ead9b69b485))

## [1.33.4](https://github.com/jaapstronks/deckyard/compare/v1.33.3...v1.33.4) (2026-09-15)


### Fixed

* **editor:** spawn ghost fields on server-rendered slide types ([#1139](https://github.com/jaapstronks/deckyard/issues/1139)) ([b60e28d](https://github.com/jaapstronks/deckyard/commit/b60e28d3bd3d183f527e109f4a77d9648c0fbb5e))

## [1.33.3](https://github.com/jaapstronks/deckyard/compare/v1.33.2...v1.33.3) (2026-09-15)


### Fixed

* **editor:** take a slide lock on the first real edit, not on selection ([#1136](https://github.com/jaapstronks/deckyard/issues/1136)) ([55effaa](https://github.com/jaapstronks/deckyard/commit/55effaa79d7593942e8e4712ec0f4b009cf49297))

## [1.33.2](https://github.com/jaapstronks/deckyard/compare/v1.33.1...v1.33.2) (2026-09-14)


### Fixed

* **image-text:** centre the copy beside the image vertically ([#1134](https://github.com/jaapstronks/deckyard/issues/1134)) ([bddc05a](https://github.com/jaapstronks/deckyard/commit/bddc05a846e88935b4b296279e4451a50d0e3d4d))

## [1.33.1](https://github.com/jaapstronks/deckyard/compare/v1.33.0...v1.33.1) (2026-09-14)


### Fixed

* **present:** fullscreen hides both bars as overlays on /p/ and in the presenter ([#1132](https://github.com/jaapstronks/deckyard/issues/1132)) ([20aefba](https://github.com/jaapstronks/deckyard/commit/20aefba6ae52da13585eb8730c93c03502dc4483))

## [1.33.0](https://github.com/jaapstronks/deckyard/compare/v1.32.0...v1.33.0) (2026-09-14)


### ⚠ BREAKING CHANGES

* **chart:** the first row of a chart slide's `data` is always the header and is never plotted, even when the names are numbers. A stored chart whose first row was data (a numeric second column) now reads that row as its column names and loses it as a point. Before syncing this tag, run `node scripts/scan-chart-headers.js` (Postgres via `.env`, or `--dir <path>` over deck JSON) and judge each hit: a misread year header needs nothing, the chart is right now; genuinely headerless data needs one header row added in the grid editor.

### Added

* **ai:** strict validation is one derivation from fields[], not a Zod map ([#1115](https://github.com/jaapstronks/deckyard/issues/1115)) ([5f06504](https://github.com/jaapstronks/deckyard/commit/5f06504e3d65382057d4fb6caf811c9dcc9d46b9))
* **chart:** the first row of chart data is the header, not a guess ([#1112](https://github.com/jaapstronks/deckyard/issues/1112)) ([477f4a0](https://github.com/jaapstronks/deckyard/commit/477f4a03978e8710319bbae79939ae4492d11d96))
* **export:** speaker notes travel with the PPTX (B255) ([#1121](https://github.com/jaapstronks/deckyard/issues/1121)) ([84933c5](https://github.com/jaapstronks/deckyard/commit/84933c52847d1932c373636a47cbbd1b4736c639))
* **export:** the theme writes the PPTX layouts and ships as a template (B264, D106) ([1137195](https://github.com/jaapstronks/deckyard/commit/11371953d5236d02d5fcb586169e5dce2dc51232))
* **modal:** one name for "the dialog owns its height" ([#1127](https://github.com/jaapstronks/deckyard/issues/1127)) ([926a0b0](https://github.com/jaapstronks/deckyard/commit/926a0b09ba1261af45f4eb580de2ec594cfa6fd1))
* **slide-types:** a database type carries the three A2 declarations ([#1113](https://github.com/jaapstronks/deckyard/issues/1113)) ([765e249](https://github.com/jaapstronks/deckyard/commit/765e2497a68a328af65e087f2d60b1531b21667a))
* **slide-types:** a string field declares it references media, and projects as a stand-in (A2.2) ([#1108](https://github.com/jaapstronks/deckyard/issues/1108)) ([9765279](https://github.com/jaapstronks/deckyard/commit/9765279c585fcaaac8d5362d910784816d08dfa4))
* **slide-types:** an items field declares which sub-field is its heading (A2.1) ([#1107](https://github.com/jaapstronks/deckyard/issues/1107)) ([cb4ca33](https://github.com/jaapstronks/deckyard/commit/cb4ca3342cd0a231b38eff4c5a3232dde864f5d0))
* **slide-types:** every type declares how faithfully an export can write it (B263) ([bad556a](https://github.com/jaapstronks/deckyard/commit/bad556a89fed18264640426f7b0599013bebd62a))
* **slide-types:** image-set-slide takes the plural image layouts; image-text-slide is one flat image (A7.12, D100/D101) ([ae8a92e](https://github.com/jaapstronks/deckyard/commit/ae8a92e2330351d203048406f2f523fc320b37eb))
* **slide-types:** one density vocabulary, one place a retired option folds (A2.3) ([0a659a6](https://github.com/jaapstronks/deckyard/commit/0a659a67dae99f39e99fcc8c5435ef9c77cf555e))
* **slide-types:** one factory where a slide comes into being (B243, D92) ([db2aee2](https://github.com/jaapstronks/deckyard/commit/db2aee22fa409d6b2e3d4586b74925bc7e2aa82e))
* **slide-types:** one walk over fields[], so both surfaces state the same rules (B231) ([7b3f440](https://github.com/jaapstronks/deckyard/commit/7b3f44019b4408cd25be10c3fc5be136fde09b0e))
* **themes:** a theme declares the ground its slides start on (B160) ([#1118](https://github.com/jaapstronks/deckyard/issues/1118)) ([5e94897](https://github.com/jaapstronks/deckyard/commit/5e948971c4d93d88f524bd5bb2dc9dd97f6ccad9))


### Fixed

* **chart:** one axis per plot, so a bar lands on the gridline that names it ([#1110](https://github.com/jaapstronks/deckyard/issues/1110)) ([1ecba7c](https://github.com/jaapstronks/deckyard/commit/1ecba7cde58cc3dd53fc33cb96dd08dc131b7df8))
* **countdown:** centre the digits in the theme face; stop the preview flicker ([#1129](https://github.com/jaapstronks/deckyard/issues/1129)) ([57d5882](https://github.com/jaapstronks/deckyard/commit/57d5882857655e2626cda01610cbe3a064ce8f7b))
* **countdown:** timers start on arrival, and run in the published deck and embed ([#1130](https://github.com/jaapstronks/deckyard/issues/1130)) ([09c8f29](https://github.com/jaapstronks/deckyard/commit/09c8f29362fe781fe34ed190875f50b76c3c959a))
* **live:** a client attaching mid-session is handed the tally it missed ([#1126](https://github.com/jaapstronks/deckyard/issues/1126)) ([fb7e19a](https://github.com/jaapstronks/deckyard/commit/fb7e19a1356333bc58d77a3451959e55166f275e))
* **media:** ImageKit listings are newest-first ([#1125](https://github.com/jaapstronks/deckyard/issues/1125)) ([9f3ec79](https://github.com/jaapstronks/deckyard/commit/9f3ec79efa330fbf157201db3e8b1e536c0ba61f))
* **share:** the dialog holds one height while it fills itself in ([#1105](https://github.com/jaapstronks/deckyard/issues/1105)) ([4f816f9](https://github.com/jaapstronks/deckyard/commit/4f816f9466ca0aa5a6565d21443bb00687992923))
* **slide-types:** a database type is composed like every other registry entry ([#1114](https://github.com/jaapstronks/deckyard/issues/1114)) ([dcc695e](https://github.com/jaapstronks/deckyard/commit/dcc695e2c82c3f9afe0621ba6192f9fab8ab6c07))
* **slide-types:** a write surface resolves against the organization's registry ([#1116](https://github.com/jaapstronks/deckyard/issues/1116)) ([54eda18](https://github.com/jaapstronks/deckyard/commit/54eda189980d561f17aa909f53cbba042116e767))

## [1.32.0](https://github.com/jaapstronks/deckyard/compare/v1.31.0...v1.32.0) (2026-09-04)


### Added

* **mcp:** the custom-tools seam hands a fork the storage scope ([#1103](https://github.com/jaapstronks/deckyard/issues/1103)) ([77fbbe8](https://github.com/jaapstronks/deckyard/commit/77fbbe86dcac2e5456e90aa1f8a8c5835b12f0ef))

## [1.31.0](https://github.com/jaapstronks/deckyard/compare/v1.30.0...v1.31.0) (2026-09-04)


### Added

* **errors:** details is typed by the code (B208) ([#1086](https://github.com/jaapstronks/deckyard/issues/1086)) ([d05f80e](https://github.com/jaapstronks/deckyard/commit/d05f80ed7aae9c9ea8c32ab2c8d1c5d3db0ab9f5))
* **image-library:** the picker leads with uploading, not with the grid (B210) ([#1090](https://github.com/jaapstronks/deckyard/issues/1090)) ([40d8504](https://github.com/jaapstronks/deckyard/commit/40d850460b5cfa114db85d7066efd911f59c3ae9))
* **slide-types:** a lossless type rename is a funnel step, not a script someone remembers (B223) ([#1097](https://github.com/jaapstronks/deckyard/issues/1097)) ([4a1d10c](https://github.com/jaapstronks/deckyard/commit/4a1d10c0a553e91ca750f982bf5fd5a8110dbef8))
* **theme:** pick the logo that is visible on the slide's own surface ([#1101](https://github.com/jaapstronks/deckyard/issues/1101)) ([a1d6ab5](https://github.com/jaapstronks/deckyard/commit/a1d6ab5746d270f97d4bdb7f2e0e223bf4b59c18))


### Fixed

* **capture:** the share dialog's tab click is verified, not assumed (A9.9) ([#1092](https://github.com/jaapstronks/deckyard/issues/1092)) ([c76f4b7](https://github.com/jaapstronks/deckyard/commit/c76f4b7c0b40878ca0bbe116ac7da2c30f18165c))
* **collab:** migrate every language version, not only the dominant one (B211 part 1) ([#1085](https://github.com/jaapstronks/deckyard/issues/1085)) ([af826ae](https://github.com/jaapstronks/deckyard/commit/af826ae73da5d7bdf4ac8b0197119746877aa751))
* **i18n:** an undeclared string content key is prose, in every language (B211 part 2) ([d073d4a](https://github.com/jaapstronks/deckyard/commit/d073d4add34638820076abf5cecd930c1ebe3713)), closes [#1040](https://github.com/jaapstronks/deckyard/issues/1040)
* **i18n:** drop the stale locale copy of the fill-slide tooltip (B201) ([#1093](https://github.com/jaapstronks/deckyard/issues/1093)) ([0110a69](https://github.com/jaapstronks/deckyard/commit/0110a69ea2033a3fe79f74f98ee4e41b8b4481fd))
* **llm:** the OpenAI-compatible transform sends the caller's token budget (B214) ([930dc02](https://github.com/jaapstronks/deckyard/commit/930dc028c08cdc9ea96cb207f4cf63b341f86194))
* **mcp:** a tool's gate belongs to its name, not to the last registrant ([#1100](https://github.com/jaapstronks/deckyard/issues/1100)) ([93a6797](https://github.com/jaapstronks/deckyard/commit/93a6797a850a01f890c2e19c40b37a19c386e4c8))
* **settings:** the email default locale rolls back to what the server holds (B209) ([#1094](https://github.com/jaapstronks/deckyard/issues/1094)) ([63abe04](https://github.com/jaapstronks/deckyard/commit/63abe04b61e785c17ef2982c57e98d334fd5e5ae))
* **slide-types:** migration 030 reaches the translations it skipped (B225) ([da05268](https://github.com/jaapstronks/deckyard/commit/da0526800e36a18e645e105293197bcfdf4651e7))
* **slides:** a card over a photo gets a real scrim, not a glass tint (B212) ([13b25bb](https://github.com/jaapstronks/deckyard/commit/13b25bb553faa86f83eb97874bda4d832938d5ce))

## [1.30.0](https://github.com/jaapstronks/deckyard/compare/v1.29.0...v1.30.0) (2026-09-02)


### Added

* **feedback:** a form that says no does so at the control, not in a toast ([#1077](https://github.com/jaapstronks/deckyard/issues/1077)) ([99743be](https://github.com/jaapstronks/deckyard/commit/99743be6d5984768e6be7c08471c47a15c4429b1))
* **feedback:** an API that refuses a form says so at the form, not in a toast ([#1079](https://github.com/jaapstronks/deckyard/issues/1079)) ([29bf4ec](https://github.com/jaapstronks/deckyard/commit/29bf4ecac8909e957b410d687d29bef5ce2bdce8))
* **feedback:** the last inline errors use the helper (B204 PR 3) ([#1082](https://github.com/jaapstronks/deckyard/issues/1082)) ([cb7ebeb](https://github.com/jaapstronks/deckyard/commit/cb7ebebcff9f4d0326af79bcd0ac40deb7e5996c))
* **i18n:** the image library's alt text is one input per enabled language ([#1083](https://github.com/jaapstronks/deckyard/issues/1083)) ([d7667e5](https://github.com/jaapstronks/deckyard/commit/d7667e58aa469c9e63e7da169fb72d9f9f34f66a))

## [1.29.0](https://github.com/jaapstronks/deckyard/compare/v1.28.0...v1.29.0) (2026-09-02)


### ⚠ BREAKING CHANGES

* **slide-types:** the slide-type root CSS classes `.slide-title-universal` (title-slide) and `.slide-lijstje` (list-slide) are renamed to `.slide-title` and `.slide-list`. Deckyard's own stylesheets move with them, so core themes are unaffected; a fork that styles either name against its own copy of the slide types must rename the rule. The `tsu-*` and `.lijst*` families are unchanged.
* **slide-types:** the slide-type CSS class `.sfi-card-kicker` is renamed to `.sfi-card-title` (feedback-slide, follow-invite-slide). Deckyard's own stylesheet moves with it, so core themes are unaffected; a fork that styles this name against its own copy of the slide types must rename the rule.

### Added

* **capture:** a second take, and the frame ticker that makes takes trustworthy ([#1051](https://github.com/jaapstronks/deckyard/issues/1051)) ([3106ac2](https://github.com/jaapstronks/deckyard/commit/3106ac23a2139744d8f511709fc9577fee3406b6))
* **capture:** record video takes from the recipe format that already exists ([#1039](https://github.com/jaapstronks/deckyard/issues/1039)) ([86151ef](https://github.com/jaapstronks/deckyard/commit/86151efffa4f6507f60ad3656111dbf558dafb5b))
* **capture:** report a run as JSON, and measure what two runs agree on ([#1058](https://github.com/jaapstronks/deckyard/issues/1058)) ([a5acc7d](https://github.com/jaapstronks/deckyard/commit/a5acc7d0a0c8c77addec172b589815ec61de8036))
* **feedback:** the kind of event decides the carrier, and a refusal is inline ([df04a27](https://github.com/jaapstronks/deckyard/commit/df04a278ba588d69f4f3c4d5a0b3e6825b72754f))
* **i18n:** derive translation progress per language ([#1064](https://github.com/jaapstronks/deckyard/issues/1064)) ([9312df7](https://github.com/jaapstronks/deckyard/commit/9312df72606b2a418052dd35647d34531e4c2c0d))
* **i18n:** gate anchor consistency — one concept, one word per locale (B148) ([#1012](https://github.com/jaapstronks/deckyard/issues/1012)) ([f368b05](https://github.com/jaapstronks/deckyard/commit/f368b0512fcf8a222ac17f7aca4cdce9266cd10b))
* **i18n:** move a deck's source version from the language menu ([#1069](https://github.com/jaapstronks/deckyard/issues/1069)) ([05ef28d](https://github.com/jaapstronks/deckyard/commit/05ef28d2f02915d31ee4f0c98e12ec31cb9a077e))
* **i18n:** one language menu per deck in the editor topbar ([#1065](https://github.com/jaapstronks/deckyard/issues/1065)) ([2f5fee5](https://github.com/jaapstronks/deckyard/commit/2f5fee593539310afcadd2e30665ebe09576f7ff))
* **i18n:** the deck-language axis becomes one open list ([#1026](https://github.com/jaapstronks/deckyard/issues/1026)) ([62c5bae](https://github.com/jaapstronks/deckyard/commit/62c5bae42561d9e036585573276949d827c74659))
* **i18n:** the deck's source version stays put while you edit a translation ([#1066](https://github.com/jaapstronks/deckyard/issues/1066)) ([5b17450](https://github.com/jaapstronks/deckyard/commit/5b174504260621fad5c0b992a232a6caee51cd30))
* **i18n:** the translate modals name their source and target off the axis ([#1071](https://github.com/jaapstronks/deckyard/issues/1071)) ([078576c](https://github.com/jaapstronks/deckyard/commit/078576cb8a5f07603e4e42c41017f2d7795034cf))
* **lint:** make lint:deadcss a gate behind a reasoned allowlist ([#1052](https://github.com/jaapstronks/deckyard/issues/1052)) ([63c5a90](https://github.com/jaapstronks/deckyard/commit/63c5a90804eaaa239d8a0ed710732f1375394637))
* **list:** content-addressed deck thumbnails and one deck-card mapper ([#1036](https://github.com/jaapstronks/deckyard/issues/1036)) ([ffae871](https://github.com/jaapstronks/deckyard/commit/ffae871731eae217f548959ea39586062969b03b))
* **slide-types:** a shared partials library for eyebrows, badges and highlights ([8255509](https://github.com/jaapstronks/deckyard/commit/8255509f6bec3fe5299e07881f990c78678dd61b))
* **slide-types:** add callout-slide, the admonition family ([#1028](https://github.com/jaapstronks/deckyard/issues/1028)) ([5b88fd7](https://github.com/jaapstronks/deckyard/commit/5b88fd786e9e6cad74fb2440c9df16b9980cae43))
* **slide-types:** aside insets — the within-slide contrast block ([#1032](https://github.com/jaapstronks/deckyard/issues/1032)) ([9ffb0d9](https://github.com/jaapstronks/deckyard/commit/9ffb0d964d3703dc40ea89b9f45963f624f8818d))
* **slide-types:** comparison sub-variants — versus, before-after, pros-cons, tradeoff ([#1031](https://github.com/jaapstronks/deckyard/issues/1031)) ([0501c91](https://github.com/jaapstronks/deckyard/commit/0501c915ba05ed275e0da7fc5cde20f4734464f7))
* **slide-types:** give the title slide its own type step (5xl) ([#1067](https://github.com/jaapstronks/deckyard/issues/1067)) ([0a6b3bf](https://github.com/jaapstronks/deckyard/commit/0a6b3bfd337e74900dbe37a6c83040cfd5701230))
* **slide-types:** the CSS-scoping convention for file-JS types ([#1030](https://github.com/jaapstronks/deckyard/issues/1030)) ([54c8f32](https://github.com/jaapstronks/deckyard/commit/54c8f3253ba983d5dcdabfd83eff68de0387767b))
* **slide-types:** validate custom slide-type definitions, and scaffold valid ones ([#1027](https://github.com/jaapstronks/deckyard/issues/1027)) ([828e618](https://github.com/jaapstronks/deckyard/commit/828e618cdc1d4c08ab75a360417bcc002e819659))
* the viewer chrome and follow codes follow the deck's versions ([2b2e810](https://github.com/jaapstronks/deckyard/commit/2b2e81061035974e7c70e3d3d3b0f406cdf3999a))


### Fixed

* **api:** 403 for authenticated-but-forbidden callers (D68) ([#1010](https://github.com/jaapstronks/deckyard/issues/1010)) ([bf26dc3](https://github.com/jaapstronks/deckyard/commit/bf26dc3d0b29c9b17826f49a549fc0f069373757))
* **capture:** pin the join code so marketing shots reproduce ([#1062](https://github.com/jaapstronks/deckyard/issues/1062)) ([43ed260](https://github.com/jaapstronks/deckyard/commit/43ed260a4417cd7d4b1a2afec73149a399a1c3c8))
* **capture:** seed comment threads through a storage scope ([#1056](https://github.com/jaapstronks/deckyard/issues/1056)) ([c343d08](https://github.com/jaapstronks/deckyard/commit/c343d089c3a6aeb29895a98f28123a59dc7e4d96))
* **chart-slide:** drop the orphan `subtitle` default and gate the shape ([1941bee](https://github.com/jaapstronks/deckyard/commit/1941bee9bf157ac382f7a52b4f824cb5a355e4f1))
* **css:** key per-type dark-ground rules on luminance, not name (B165) ([#1015](https://github.com/jaapstronks/deckyard/issues/1015)) ([25d2b1c](https://github.com/jaapstronks/deckyard/commit/25d2b1c0a92a28e6c46ac38eee488fedaeba506f))
* **email:** escape once, and cover recipient/template/locale (B151) ([#1019](https://github.com/jaapstronks/deckyard/issues/1019)) ([4d0f0ea](https://github.com/jaapstronks/deckyard/commit/4d0f0ea80422aec19d1f42bfc1c85f924a317547))
* **embed:** the boot payload parses again - the JSON went through escapeHtml() into a raw-text script block, so every embed since 1.0.0 ran on defaults. Slide count, language switch, start/loop/ui and a configured allowedOrigins list now take effect (an empty list still allows all origins). ([2b2e810](https://github.com/jaapstronks/deckyard/commit/2b2e81061035974e7c70e3d3d3b0f406cdf3999a))
* **fork:** give the gates fork seams and split the font lock (B163) ([4898191](https://github.com/jaapstronks/deckyard/commit/48981915d9c02d46a98599535617d1cbb27b053d))
* **i18n:** resolve the B148 anchor decision round (cohorts 1-2) ([#1013](https://github.com/jaapstronks/deckyard/issues/1013)) ([1674059](https://github.com/jaapstronks/deckyard/commit/167405978bd5a91206d05b1ecb4f1eda66023331))
* **i18n:** translate nested item texts (rows[].blocks[]) (B164) ([7e5e5e3](https://github.com/jaapstronks/deckyard/commit/7e5e5e3633256ffa0fe249ef514ef1b70f9e2f0c))
* **lint:** a composed CSS class must be assemblable, not merely prefixed ([b652399](https://github.com/jaapstronks/deckyard/commit/b65239926c0839bcabbc018654a42581fd78bece))
* **lint:** extend the silent-failure gate to shared/ and clear its burndown ([#1008](https://github.com/jaapstronks/deckyard/issues/1008)) ([566befb](https://github.com/jaapstronks/deckyard/commit/566befbe79205017cd632d7b6edfaf7c064cfb65))
* **list:** make deck-card thumbnails actually load ([#1034](https://github.com/jaapstronks/deckyard/issues/1034)) ([ff55d36](https://github.com/jaapstronks/deckyard/commit/ff55d36120cc71194963b522894745f36b74986f))
* **mcp:** scope an SSE call to the organization of its API key ([7fc6c6a](https://github.com/jaapstronks/deckyard/commit/7fc6c6ae0c2acf984c4840fe63c229549f508b47))
* **presenter:** render the console's next-slide thumb in the deck language ([#1033](https://github.com/jaapstronks/deckyard/issues/1033)) ([a414e6d](https://github.com/jaapstronks/deckyard/commit/a414e6d365998968ec9434b7c30a921256d869d6))
* **render:** every slide-mount call site states its deck language ([#1035](https://github.com/jaapstronks/deckyard/issues/1035)) ([3c000b0](https://github.com/jaapstronks/deckyard/commit/3c000b08194ebe295a0160d957f0ad57941a99b8))
* **slide-types:** a refused save says which field, next to the button ([#1072](https://github.com/jaapstronks/deckyard/issues/1072)) ([6835ca0](https://github.com/jaapstronks/deckyard/commit/6835ca08409881e28a0acc683bdc5900d997367c))
* **slide-types:** fold legacy `subtitle` in the migration funnel, drop its readers ([#1055](https://github.com/jaapstronks/deckyard/issues/1055)) ([9c59693](https://github.com/jaapstronks/deckyard/commit/9c59693df6d58c7c80297db59b67d43d6869a923))
* **slide-types:** give title-slide and list-slide their convention root class ([857868d](https://github.com/jaapstronks/deckyard/commit/857868ddbefd8a49033a1f8e24a19baf3c172936))
* **slide-types:** rename `.sfi-card-kicker` to `.sfi-card-title` ([#1060](https://github.com/jaapstronks/deckyard/issues/1060)) ([19153fc](https://github.com/jaapstronks/deckyard/commit/19153fc39e9bd2c6b7a13934f8bd3b914d0ac558))
* **slide-types:** scope a DB slide type's CSS to its own root ([#1063](https://github.com/jaapstronks/deckyard/issues/1063)) ([8de1cdb](https://github.com/jaapstronks/deckyard/commit/8de1cdbd73c2785024aa7f044aa6a50cf8e36873))
* **slide-types:** the cover steps down when its text will not fit ([#1068](https://github.com/jaapstronks/deckyard/issues/1068)) ([1ca4812](https://github.com/jaapstronks/deckyard/commit/1ca48123c9aa8f8e0ae018105672eb01481059ca))
* **toast:** a failure announces as a failure, and Escape closes it ([#1073](https://github.com/jaapstronks/deckyard/issues/1073)) ([7b713fe](https://github.com/jaapstronks/deckyard/commit/7b713fe62b469325afc3201dcf3fc6b50572d8a6))


### Security

* **mcp:** gate tool calls on API-key permissions and quota ([#1024](https://github.com/jaapstronks/deckyard/issues/1024)) ([5d22d5a](https://github.com/jaapstronks/deckyard/commit/5d22d5a34924540c9d3d3dc31821c8a15bb3f154))


### Changed

* keep the next release in 1.x per the beta rule ([546ff61](https://github.com/jaapstronks/deckyard/commit/546ff61153c561b168d5de1afbade113bc1161bf))

## [1.28.0](https://github.com/jaapstronks/deckyard/compare/v1.27.2...v1.28.0) (2026-08-26)


### Added

* **themes:** a theme:preview contact sheet for every slide type (B162) ([#1002](https://github.com/jaapstronks/deckyard/issues/1002)) ([8b08af7](https://github.com/jaapstronks/deckyard/commit/8b08af746d1bd204da270980b6d3380ad8ef657c))


### Fixed

* **i18n:** carry the D66 terminology decisions into the locales ([#1005](https://github.com/jaapstronks/deckyard/issues/1005)) ([9565a3a](https://github.com/jaapstronks/deckyard/commit/9565a3abdfd5309e46dc306782dde06ec8f766d4))
* **scripts:** migrate legacy backgrounds on Postgres and in language versions (B175) ([#1000](https://github.com/jaapstronks/deckyard/issues/1000)) ([22cba7a](https://github.com/jaapstronks/deckyard/commit/22cba7a6907270466c12a02e2e7f74a086f6e222))

## [1.27.2](https://github.com/jaapstronks/deckyard/compare/v1.27.1...v1.27.2) (2026-08-26)


### Fixed

* **editor:** refresh the images selection list in place, not by redraw (B169) ([#997](https://github.com/jaapstronks/deckyard/issues/997)) ([7013aa5](https://github.com/jaapstronks/deckyard/commit/7013aa530caecc5b5e666e860417138920aef5ba))
* **i18n:** one English per key between the registry and en/ (B174) ([#996](https://github.com/jaapstronks/deckyard/issues/996)) ([ba7c5c6](https://github.com/jaapstronks/deckyard/commit/ba7c5c617b68d0a7abf3b999ac4013d1f15eac4c))
* **themes:** enforce the enabledThemes allowlist in every picker (B176) ([#999](https://github.com/jaapstronks/deckyard/issues/999)) ([58c4e21](https://github.com/jaapstronks/deckyard/commit/58c4e2160d43147c16990c12f54e5d02d48577c4))

## [1.27.1](https://github.com/jaapstronks/deckyard/compare/v1.27.0...v1.27.1) (2026-08-26)


### Fixed

* **collab:** stop collapsing hidden prose mirrors to one language ([#986](https://github.com/jaapstronks/deckyard/issues/986)) ([0373682](https://github.com/jaapstronks/deckyard/commit/0373682218ebc7647cdc57f79dbefb593442e4c3))
* **editor:** one background-image control per slide, for every type ([#981](https://github.com/jaapstronks/deckyard/issues/981)) ([38a8094](https://github.com/jaapstronks/deckyard/commit/38a80947f2f05e48d550d0ae12e93c545e15bf77))
* **i18n:** gate the keys slide-type declarations own (B168) ([5e1104d](https://github.com/jaapstronks/deckyard/commit/5e1104d7ebcb50f2f6bc64fe96512e66f3000538))
* **i18n:** give every type-independent slide field one shared key (B146) ([#991](https://github.com/jaapstronks/deckyard/issues/991)) ([8b49611](https://github.com/jaapstronks/deckyard/commit/8b4961187f558c1d434a7ef224ffd1a40256d989))
* **i18n:** stop minting machine tokens as translatable option copy (B145) ([#985](https://github.com/jaapstronks/deckyard/issues/985)) ([60d8aa3](https://github.com/jaapstronks/deckyard/commit/60d8aa39cac38ec0532d469efe945036b2d10522))
* **i18n:** translate the 154 untranslated slideType.* keys in nl/ (B173) ([6d2df53](https://github.com/jaapstronks/deckyard/commit/6d2df539e3ca329a90928a65deb4ec0dcb6674e6))
* **i18n:** translate the 18 unfilled shared slide-field keys (B166) ([14341b3](https://github.com/jaapstronks/deckyard/commit/14341b3fe6f6da1375bd9c8932b0b22676c6c09e))
* **i18n:** translate the 66 new option labels in the eleven fill locales (B158) ([cdb4f65](https://github.com/jaapstronks/deckyard/commit/cdb4f65427c2911427fe11eb5fd1ab547d48d49e))
* **themes:** let a background variant declare how dark its ground is (B159) ([#989](https://github.com/jaapstronks/deckyard/issues/989)) ([4aeaef6](https://github.com/jaapstronks/deckyard/commit/4aeaef678ce27954aa9c7cb47c43a928a4fbc8e7))


### Security

* **export:** let a theme variant's artwork reach PDF, and stop its URL reaching Chrome ([#988](https://github.com/jaapstronks/deckyard/issues/988)) ([41924d9](https://github.com/jaapstronks/deckyard/commit/41924d9847f9fa613156cb3fc44ae175500a9a75))

## [1.27.0](https://github.com/jaapstronks/deckyard/compare/v1.26.0...v1.27.0) (2026-08-24)


### ⚠ BREAKING CHANGES

* **i18n:** one flag vocabulary across the i18n scripts (B147) ([#976](https://github.com/jaapstronks/deckyard/issues/976))
* **i18n:** retire i18n-validate.js — every check it made is a test (B147) ([#975](https://github.com/jaapstronks/deckyard/issues/975))

### Fixed

* **api:** one pagination parser, so ?limit=abc no longer empties the page (B143) ([#964](https://github.com/jaapstronks/deckyard/issues/964)) ([7aef42f](https://github.com/jaapstronks/deckyard/commit/7aef42fdf94d4927647cb02ce98804b22fc6c839))
* **client:** gate the ten admin affordances on the active workspace (B144) ([#965](https://github.com/jaapstronks/deckyard/issues/965)) ([f9e9c8b](https://github.com/jaapstronks/deckyard/commit/f9e9c8b53a65a27af7397d36f01b2cf9fb5ff005))
* **client:** one owner for the audience-question surface, so all three Q&A views read the same field (B153) ([#966](https://github.com/jaapstronks/deckyard/issues/966)) ([a0c79a8](https://github.com/jaapstronks/deckyard/commit/a0c79a8ba7aff8e63d9f6632b0eff48ed17eb601))
* **i18n:** make en/ a superset of every locale, and fill the 62 keys nl/ had alone (B138) ([#958](https://github.com/jaapstronks/deckyard/issues/958)) ([166a35b](https://github.com/jaapstronks/deckyard/commit/166a35bb617f00084811fff2dcdfba97aaa909de))
* **i18n:** one shared editor.slideField.* key per global slide field (B140) ([aa85870](https://github.com/jaapstronks/deckyard/commit/aa85870536f04b38d6dfaa88b809385403c875c1))
* **i18n:** sweep the copy nits the B133 review left in six locales ([#959](https://github.com/jaapstronks/deckyard/issues/959)) ([8ba5871](https://github.com/jaapstronks/deckyard/commit/8ba5871cc6b07435101d0e7a3f2e8434a5d536b3))
* **i18n:** translate the 29 editor.slideField.* keys into the ten fill-locales (B141) ([#963](https://github.com/jaapstronks/deckyard/issues/963)) ([1c10686](https://github.com/jaapstronks/deckyard/commit/1c10686cda970630c609a1c56f5f1f619a509cb3))
* **i18n:** translate the 60 B138 keys into the ten fill-locales (B139) ([a92cce1](https://github.com/jaapstronks/deckyard/commit/a92cce1ae5d92de5f4ce660cf168106f1579bf48))


### Security

* **authz:** scope the five admin bypasses to the active organization ([#970](https://github.com/jaapstronks/deckyard/issues/970)) ([80d2638](https://github.com/jaapstronks/deckyard/commit/80d26384669e87503fbc725742dfca4bb5c14205))
* **settings:** render the email-template preview in a sandboxed frame (B154) ([#967](https://github.com/jaapstronks/deckyard/issues/967)) ([0f98a51](https://github.com/jaapstronks/deckyard/commit/0f98a513d63e34e037afe71bb2b2863f78d9ba9d))


### Changed

* **i18n:** one flag vocabulary across the i18n scripts (B147) ([#976](https://github.com/jaapstronks/deckyard/issues/976)) ([bbb3ec3](https://github.com/jaapstronks/deckyard/commit/bbb3ec35076866c5513263aff8844ab06634015c))
* **i18n:** retire i18n-validate.js — every check it made is a test (B147) ([#975](https://github.com/jaapstronks/deckyard/issues/975)) ([b5dfe61](https://github.com/jaapstronks/deckyard/commit/b5dfe61f751fde97738dbcf2b92da38af645f30d))
* pin the next release to 1.27.0 while the beta badge is up ([d223025](https://github.com/jaapstronks/deckyard/commit/d223025c6283c2de4964d2a26d6e6a9a71a5014a))

## [1.26.0](https://github.com/jaapstronks/deckyard/compare/v1.25.0...v1.26.0) (2026-08-24)


### Added

* **i18n:** give i18n-sync a --dry-run and retire the unread index.json ([#943](https://github.com/jaapstronks/deckyard/issues/943)) ([69c7c74](https://github.com/jaapstronks/deckyard/commit/69c7c744929c44bc1210d7e8ac066ee0ba41b8a2))
* **reader:** project tabular and dataset slides per their structure contract ([#933](https://github.com/jaapstronks/deckyard/issues/933)) ([324a77f](https://github.com/jaapstronks/deckyard/commit/324a77f53cb568ed567850f673bbad14b3ecb868))
* **reader:** stop projecting configuration and duplicated alt text as prose ([#936](https://github.com/jaapstronks/deckyard/issues/936)) ([3267d93](https://github.com/jaapstronks/deckyard/commit/3267d930a05f637e027d7f647bab09d52c6d0c7b))
* **slide-types:** fold poll and likert options into one array (schema v8 → v9) ([#939](https://github.com/jaapstronks/deckyard/issues/939)) ([b55270a](https://github.com/jaapstronks/deckyard/commit/b55270ab0f86b3859027808319b01c579851fa9a))


### Fixed

* **editor:** finish the `images` field as an extension point, drop its dead alt path (B126) ([#941](https://github.com/jaapstronks/deckyard/issues/941)) ([1d4f6bb](https://github.com/jaapstronks/deckyard/commit/1d4f6bb9f8fafb4822b8914a6660e02c515d95dd))
* **i18n:** complete the Danish translation (B133 8/11) ([#953](https://github.com/jaapstronks/deckyard/issues/953)) ([731bcc4](https://github.com/jaapstronks/deckyard/commit/731bcc4a8fe5be8f2d0f4c97347f6dfb530d24f3))
* **i18n:** complete the Finnish translation (B133 7/11) ([#952](https://github.com/jaapstronks/deckyard/issues/952)) ([73e2129](https://github.com/jaapstronks/deckyard/commit/73e21293431619a05050affecbf78f27ba09a6e9))
* **i18n:** complete the French translation (B133 2/11) ([#947](https://github.com/jaapstronks/deckyard/issues/947)) ([89e7774](https://github.com/jaapstronks/deckyard/commit/89e77748c8b40c131591aafad0577cad3de829b5))
* **i18n:** complete the German translation (B133 1/11) ([#946](https://github.com/jaapstronks/deckyard/issues/946)) ([1a21dbd](https://github.com/jaapstronks/deckyard/commit/1a21dbd129436a3e3ffcb81767d2617f0af7dad4))
* **i18n:** complete the Italian translation (B133 5/11) ([#950](https://github.com/jaapstronks/deckyard/issues/950)) ([bbb3014](https://github.com/jaapstronks/deckyard/commit/bbb301413307a87afaacea85a03d01373745f322))
* **i18n:** complete the Norwegian translation (B133 10/11) ([#955](https://github.com/jaapstronks/deckyard/issues/955)) ([b4a4d64](https://github.com/jaapstronks/deckyard/commit/b4a4d6409aac6f32858a26531aaae0928b72f1fe))
* **i18n:** complete the Polish translation (B133 6/11) ([#951](https://github.com/jaapstronks/deckyard/issues/951)) ([a7f14ac](https://github.com/jaapstronks/deckyard/commit/a7f14accbfe69bab8f6bdb5ac004a0f0ba36620e))
* **i18n:** complete the Portuguese translation (B133 4/11) ([#949](https://github.com/jaapstronks/deckyard/issues/949)) ([0d4e3a4](https://github.com/jaapstronks/deckyard/commit/0d4e3a4e2afe83cdeb1a249c95fa5a16eba7ecb8))
* **i18n:** complete the Spanish translation (B133 3/11) ([#948](https://github.com/jaapstronks/deckyard/issues/948)) ([6edf536](https://github.com/jaapstronks/deckyard/commit/6edf53687e75571a44efe5741fc29dc3d78879c3))
* **i18n:** complete the Swedish translation (B133 9/11) ([#954](https://github.com/jaapstronks/deckyard/issues/954)) ([296bd47](https://github.com/jaapstronks/deckyard/commit/296bd478a85628b43106c89b56f0f09e92c31659))
* **i18n:** derive every tooling locale/module list from the manifest (B132) ([#944](https://github.com/jaapstronks/deckyard/issues/944)) ([d70670c](https://github.com/jaapstronks/deckyard/commit/d70670c3964fdcd0c0bbb7fb651be08f905581ea))
* **i18n:** give the deck translation targets one source (B135) ([#945](https://github.com/jaapstronks/deckyard/issues/945)) ([4151c99](https://github.com/jaapstronks/deckyard/commit/4151c997b8997f71228611e39498da8e8af7cb29))
* **i18n:** one key, one module file — and en/ decides which (B137) ([#957](https://github.com/jaapstronks/deckyard/issues/957)) ([752eb06](https://github.com/jaapstronks/deckyard/commit/752eb06cfc58ad77f6c916c9a685d3506b851ebd))
* **i18n:** report the runtime-built keys a locale still needs (B136) ([#956](https://github.com/jaapstronks/deckyard/issues/956)) ([98d66f4](https://github.com/jaapstronks/deckyard/commit/98d66f4b08b2f8bbd0e68999378d0dba953912c0))
* **i18n:** walk item fields and nested itemFields when deriving live keys (B128) ([#940](https://github.com/jaapstronks/deckyard/issues/940)) ([d8f3d2d](https://github.com/jaapstronks/deckyard/commit/d8f3d2d320686cf1bc41f8ffede221de76792817))
* **slide-types:** validate deck saves against the organization's registry (B129) ([#942](https://github.com/jaapstronks/deckyard/issues/942)) ([26b9cc2](https://github.com/jaapstronks/deckyard/commit/26b9cc20b7c0f12cad47192a448f158899e50b45))

## [1.25.0](https://github.com/jaapstronks/deckyard/compare/v1.24.0...v1.25.0) (2026-08-23)


### Added

* **security:** put a CSP header on the app shell ([#921](https://github.com/jaapstronks/deckyard/issues/921)) ([baa259e](https://github.com/jaapstronks/deckyard/commit/baa259e5cc7d6e1f2f8001e2fb5a3f2c3f2aca44))
* **share:** give the guest verification failure a visible answer ([#927](https://github.com/jaapstronks/deckyard/issues/927)) ([d5cca70](https://github.com/jaapstronks/deckyard/commit/d5cca707d0445198fb437dcfacb3eaa5cab4241d))
* **slides:** derive the slide type scale from the slide's own box ([#931](https://github.com/jaapstronks/deckyard/issues/931)) ([5bb6cbb](https://github.com/jaapstronks/deckyard/commit/5bb6cbbdc718e3f8101395f1ca391535ab33a8fa))


### Fixed

* **auth:** give the dev bypass a valid address (dev@local.test) ([#924](https://github.com/jaapstronks/deckyard/issues/924)) ([f9e73cd](https://github.com/jaapstronks/deckyard/commit/f9e73cdd941acda962b3aaed6a05d020b09b4e65))
* **editor:** paste under a parent lands after its children, not inside ([#928](https://github.com/jaapstronks/deckyard/issues/928)) ([af535fe](https://github.com/jaapstronks/deckyard/commit/af535fe45ab3eaa418767368f9c76d24a91b4987))
* **share:** key guest-join error copy on the machine code and drop the duplicate email guard ([#923](https://github.com/jaapstronks/deckyard/issues/923)) ([378a484](https://github.com/jaapstronks/deckyard/commit/378a4843d399ad3a6c4055b8ab5b8479a399c634))
* **share:** serve the deck with verify so an anonymous link works ([#926](https://github.com/jaapstronks/deckyard/issues/926)) ([ad79d0c](https://github.com/jaapstronks/deckyard/commit/ad79d0cb2524fe30ae2eb6164c23fc47fd860772))
* **theme:** let anonymous viewers see the deck's own theme ([#929](https://github.com/jaapstronks/deckyard/issues/929)) ([24421bc](https://github.com/jaapstronks/deckyard/commit/24421bc4ed719c377433e34e1bc26f219c496677))

## [1.24.0](https://github.com/jaapstronks/deckyard/compare/v1.23.0...v1.24.0) (2026-08-22)


### ⚠ BREAKING CHANGES

* **api:** an API client that branched on any of the 21 removed error codes must read `error: "invalid"` plus `details.field` instead. The status is unchanged (400 throughout), and `details.field` names the input the code used to encode in its suffix.
* **authz:** a user who is a deck's `created_by` but not its owner, and who holds no collaborator row, can no longer write, delete, reshare or manage collaborators on that deck, and the editor now opens read-only for them. This is only reachable after an ownership transfer with `keepAsCollaborator: false`.

### Added

* **client:** remove the never-mounted cookie-consent banner ([#915](https://github.com/jaapstronks/deckyard/issues/915)) ([4da8bb3](https://github.com/jaapstronks/deckyard/commit/4da8bb359b912c931a3b784516b08fca947b8eda))
* **security:** send the document CSP as a header on /p/ and /embed/ ([#919](https://github.com/jaapstronks/deckyard/issues/919)) ([bf54022](https://github.com/jaapstronks/deckyard/commit/bf5402215830511f5c9699a641c669f195cf62c6))
* **security:** vendor hls.js and close the last render-path CDN ([#918](https://github.com/jaapstronks/deckyard/issues/918)) ([e368525](https://github.com/jaapstronks/deckyard/commit/e368525de364ce7edf35a92831b4c2bdddda153b))
* **server:** remove the lead-capture server infrastructure ([#914](https://github.com/jaapstronks/deckyard/issues/914)) ([3a880e7](https://github.com/jaapstronks/deckyard/commit/3a880e708e45c560c4c802283d21b696416cf713))
* **slides:** remove the lead-capture slide type and its viewer runtime ([#913](https://github.com/jaapstronks/deckyard/issues/913)) ([2a86fab](https://github.com/jaapstronks/deckyard/commit/2a86fab0fa7327ad34a23831e31dae9997727c81))


### Fixed

* **authz:** power over a deck reads the owner stamp, not owner-or-creator ([#916](https://github.com/jaapstronks/deckyard/issues/916)) ([088c861](https://github.com/jaapstronks/deckyard/commit/088c861a27f4170646b0447b5fb548d4cc368c6b))


### Changed

* **api:** collapse the 21 invalid_&lt;thing&gt; codes into invalid + field ([#917](https://github.com/jaapstronks/deckyard/issues/917)) ([33a16d4](https://github.com/jaapstronks/deckyard/commit/33a16d4b6c7d5ab8118ea630ed0ceb8c47d64d8a))
* cap the round-5 breaking changes at a beta minor ([4b0ae74](https://github.com/jaapstronks/deckyard/commit/4b0ae74d561549767889772b13e6495efa422cd1))

## [1.23.0](https://github.com/jaapstronks/deckyard/compare/v1.22.0...v1.23.0) (2026-08-22)


### ⚠ BREAKING CHANGES

* **api:** a storage reason answers the status its register entry states, not 400-by-default. `parent_not_found` is 404, `own_question` is 403, and the `'ours'` codes are 5xx. Eight codes were renamed to snake_case tokens; none of them had a client branch.
* **api:** a storage reason answers the status its register entry states, not 400-by-default. `parent_not_found` is 404, `own_question` is 403, and the `'ours'` codes are 5xx. Eight codes were renamed to snake_case tokens; none of them had a client branch.
* **api:** a storage reason answers the status its register entry states, not 400-by-default. `parent_not_found` is 404, `own_question` is 403, and the `'ours'` codes are 5xx. Eight codes were renamed to snake_case tokens; none of them had a client branch.
* **export:** the `<title>` of a print, PDF-slides or PNG-export document is now the deck title alone. Anything scraping those documents by title suffix will stop matching.
* **authz:** a creator who has transferred a deck away can no longer transfer it back. POST /api/presentations/:id/transfer-ownership answers 401 for an actor who holds only the creator stamp.
* **identity:** comments and slide locks name people with { id, displayName } (A1/D22) ([#850](https://github.com/jaapstronks/deckyard/issues/850))
* **identity:** name creators and trashers with { id, displayName } (A1/D22) ([#849](https://github.com/jaapstronks/deckyard/issues/849))
* **identity:** retire the e-mail fallback in identity matching (A1/D22) ([#848](https://github.com/jaapstronks/deckyard/issues/848))
* **identity:** `/api/v1/slide-library` returns `createdById` (the stable user id) instead of `createdBy` (the creator's email address), which was disclosed to any API key with library read access. The rest of the public v1 surface is unchanged — it already exposed ids only.
* **locks:** the `/api/presentations/:id/lock/*` routes, the `presentation_locks` / `lock_requests` tables and the `USE_DB_LOCKS` env var are removed.
* **media:** the media provider's env names changed. `MEDIA_STORAGE_MODE=scaleway` becomes `=s3`, and `SCW_ACCESS_KEY`/`SCW_SECRET_KEY`/`SCW_BUCKET`/`SCW_REGION`/`SCW_ENDPOINT`/`SCW_CDN_URL` become `S3_ACCESS_KEY`/`S3_SECRET_KEY`/`S3_BUCKET`/`S3_REGION`/`S3_ENDPOINT`/`S3_PUBLIC_URL`. The old names are still read until the first release after 2026-11-01 — only when their `S3_*` counterpart is unset, and every one that is read prints a boot warning naming its replacement (the B68 shape, no silent alias). For an untouched legacy install only, an unset endpoint is still derived as https://s3.<SCW_REGION>.scw.cloud; with the new names, `S3_ENDPOINT` is mandatory and `MEDIA_STORAGE_MODE=s3` refuses to boot without it.

### Added

* **api:** collapse the reason synonyms into one spelling each (D48) ([#910](https://github.com/jaapstronks/deckyard/issues/910)) ([9c2776a](https://github.com/jaapstronks/deckyard/commit/9c2776afa9643edcdab8d221f9c9c17a604c11b6))
* **api:** mint every storage reason from one REASONS register ([#908](https://github.com/jaapstronks/deckyard/issues/908)) ([07448f8](https://github.com/jaapstronks/deckyard/commit/07448f85a6165621f6e56605b470e84a4e38d750))
* **fork:** serve custom/styles/ and route fork fonts through the seam ([#873](https://github.com/jaapstronks/deckyard/issues/873)) ([46865a8](https://github.com/jaapstronks/deckyard/commit/46865a8e55c013a8ada22fb44bf939c75cd84e6c))
* **identity:** comments and slide locks name people with { id, displayName } (A1/D22) ([#850](https://github.com/jaapstronks/deckyard/issues/850)) ([f434b3d](https://github.com/jaapstronks/deckyard/commit/f434b3d7f72070d58b62250afaa2d15d9ced978d))
* **security:** emit a Content-Security-Policy from every render path ([#912](https://github.com/jaapstronks/deckyard/issues/912)) ([f34932b](https://github.com/jaapstronks/deckyard/commit/f34932b4578b4d5c3ebd059ac28809c25ebbf00f))
* **server:** one head chain for every render path, and one language resolver ([#890](https://github.com/jaapstronks/deckyard/issues/890)) ([caa1bfe](https://github.com/jaapstronks/deckyard/commit/caa1bfec69a9bd234936e05b81908baa977e93a7))
* **server:** one script chain, and code blocks that highlight everywhere ([#891](https://github.com/jaapstronks/deckyard/issues/891)) ([b685f01](https://github.com/jaapstronks/deckyard/commit/b685f01f70eaa2fb69db3694e0387bd29a8ea0c4))
* **server:** register every render path and give the reader the fork CSS seam ([#889](https://github.com/jaapstronks/deckyard/issues/889)) ([926f9b9](https://github.com/jaapstronks/deckyard/commit/926f9b945f36508c0b0d3ee4f14c552dcd83db12))
* **slide-types:** gate `sample` as a companion and fill the seven gaps (A5) ([09d8f4e](https://github.com/jaapstronks/deckyard/commit/09d8f4edb88b2dd8922062deceec822584a74237))


### Fixed

* **api:** answer every storage reason through the register, not per route ([#909](https://github.com/jaapstronks/deckyard/issues/909)) ([1f70903](https://github.com/jaapstronks/deckyard/commit/1f70903151b01305ddd3668caf111e6bff6ac732))
* **authz:** transfer ownership keys on the owner stamp, not the creator ([#901](https://github.com/jaapstronks/deckyard/issues/901)) ([de54c8d](https://github.com/jaapstronks/deckyard/commit/de54c8d8341ab241410c01338b0aa8559706f2c1))
* **client:** hand Escape back to the overlay and move the mobile modal rules to the base layer ([#888](https://github.com/jaapstronks/deckyard/issues/888)) ([735c13e](https://github.com/jaapstronks/deckyard/commit/735c13e3cea0d38c031f7bcca1883fbfbd9fc79d))
* **client:** move the generic .modal-content to the base layer and let Escape peel one overlay ([#884](https://github.com/jaapstronks/deckyard/issues/884)) ([e172027](https://github.com/jaapstronks/deckyard/commit/e172027b7d9fb65e4d6b6382a9ec0263e1b1f8f8))
* **css:** give form-input-sm/-xs a base definition ([#900](https://github.com/jaapstronks/deckyard/issues/900)) ([f1293fc](https://github.com/jaapstronks/deckyard/commit/f1293fcd74470364afd190d51a8c20f6b00d9e27))
* **docs:** repair the reference claims that were wrong, and gate the four shapes that rot ([#893](https://github.com/jaapstronks/deckyard/issues/893)) ([16aea2f](https://github.com/jaapstronks/deckyard/commit/16aea2f1365b3f8395b088ac3cc04db5329ff4f3))
* **editor:** "Add as second slide" puts the invite second ([#869](https://github.com/jaapstronks/deckyard/issues/869)) ([fde0af7](https://github.com/jaapstronks/deckyard/commit/fde0af7abcccaf7e0e6fffbb753f2d9166033ed3))
* **editor:** call the more-menu's on* handlers in one shape ([#905](https://github.com/jaapstronks/deckyard/issues/905)) ([c7cfa49](https://github.com/jaapstronks/deckyard/commit/c7cfa49f86bd58bcdd750b0c1b2e0d96b7152599))
* **editor:** copied slides keep their nesting and re-derive instance ids ([#855](https://github.com/jaapstronks/deckyard/issues/855)) ([5726fac](https://github.com/jaapstronks/deckyard/commit/5726fac3b50882f874000158a1086786ac7ffaf5))
* **editor:** wire each more-menu item once, closing before it acts ([#911](https://github.com/jaapstronks/deckyard/issues/911)) ([2864ff0](https://github.com/jaapstronks/deckyard/commit/2864ff0d002f18d07f7aeee2b4ecc944f69c4523))
* **export:** make the lead-capture consent divergence deliberate and localised ([#903](https://github.com/jaapstronks/deckyard/issues/903)) ([0b8ac1b](https://github.com/jaapstronks/deckyard/commit/0b8ac1b4de258bc57b870b7a1cf10a4dd2710c69))
* **export:** title a download with the deck name, and pin the reader's theme boundary ([#902](https://github.com/jaapstronks/deckyard/issues/902)) ([1946662](https://github.com/jaapstronks/deckyard/commit/1946662c93723032ef039d3dce3870e7e45af75c))
* **i18n:** one key, one English fallback, one ellipsis glyph ([#876](https://github.com/jaapstronks/deckyard/issues/876)) ([51046cc](https://github.com/jaapstronks/deckyard/commit/51046cc5a52e786b98b5d62184c57fc4ce1a9c57))
* **i18n:** stop the markdown import buttons from saying "Import JSON" ([#887](https://github.com/jaapstronks/deckyard/issues/887)) ([a6cdab4](https://github.com/jaapstronks/deckyard/commit/a6cdab4bac08f7c5772bc58ab955e59a0fc27148))
* **mcp:** install the stdout redirect before import-time logging (A5) ([21fd501](https://github.com/jaapstronks/deckyard/commit/21fd501c21e07f6636867263a2c71adfee26f59b))
* **security:** close the last two CodeQL alerts — one Notion error handler, data: reasoning in css-filter (B100) ([abf6413](https://github.com/jaapstronks/deckyard/commit/abf64131575db31cbce3fe06f081938a0b3fe854))
* **security:** serve Prism/KaTeX from the vendored copies in every render path ([#906](https://github.com/jaapstronks/deckyard/issues/906)) ([5486c67](https://github.com/jaapstronks/deckyard/commit/5486c67577153683ce9b27d647ecdc5f45db6fab))
* **security:** triage the open CodeQL alerts — host-match helper, crypto ids, workflow permissions (B100) ([f4879bc](https://github.com/jaapstronks/deckyard/commit/f4879bc15e7491846fbcde22bcaa3f42454ac4b0))
* **security:** validate analytics provider ids instead of escaping them ([#875](https://github.com/jaapstronks/deckyard/issues/875)) ([5dae9c9](https://github.com/jaapstronks/deckyard/commit/5dae9c9fadc33a1b38784a83a21207edbb0603b3))
* **security:** vendor pdf.js instead of loading it from cdnjs into headless Chrome ([#907](https://github.com/jaapstronks/deckyard/issues/907)) ([20cbb2c](https://github.com/jaapstronks/deckyard/commit/20cbb2c6496094df028a8377dce563840286363e))
* **server:** write every SSE frame through sseWrite() ([#885](https://github.com/jaapstronks/deckyard/issues/885)) ([68379e9](https://github.com/jaapstronks/deckyard/commit/68379e95d8920abce5c049a60bfdcb9b6c061c7f))


### Changed

* **identity:** name creators and trashers with { id, displayName } (A1/D22) ([#849](https://github.com/jaapstronks/deckyard/issues/849)) ([9917ec2](https://github.com/jaapstronks/deckyard/commit/9917ec296d3971f3589274dfd356fab5c0410444))
* **identity:** name people with { id, displayName }, not their address (A1/D22) ([#847](https://github.com/jaapstronks/deckyard/issues/847)) ([5197fe5](https://github.com/jaapstronks/deckyard/commit/5197fe563a3f53a332e841b68f3437dfbff7df4c))
* **identity:** retire the e-mail fallback in identity matching (A1/D22) ([#848](https://github.com/jaapstronks/deckyard/issues/848)) ([2521e51](https://github.com/jaapstronks/deckyard/commit/2521e519c3c9c8b01fd85020e9e4fc0b2f913008))
* **locks:** strip the presentation-level lock surface, drop its tables (B96, D40) ([1c17283](https://github.com/jaapstronks/deckyard/commit/1c17283e95711f9e2d08dcdd7ad32e4d8eb0c135))
* **media:** rename the scaleway media provider to s3 and its env to S3_* (B98) ([a1224f9](https://github.com/jaapstronks/deckyard/commit/a1224f96ff87b7230d92246bdc3f68c326b5edae))

## [1.22.0](https://github.com/jaapstronks/deckyard/compare/v1.21.0...v1.22.0) (2026-08-19)


### ⚠ BREAKING CHANGES

* **themes:** the built-in theme id `deckyard` is now `amethyst` (label "Amethyst", neutral placeholder logo instead of the green mark); no alias is kept. A deck stored with "theme": "deckyard" still loads and renders in the default theme (brand / Forest), but fails validation on its next save until it is re-themed. Custom themes in custom/themes/ are unaffected. Version stays 1.x per versioning.md § The beta stance.

### Fixed

* **i18n:** fill the descriptor-table key gaps and teach the coverage gate to see them ([#831](https://github.com/jaapstronks/deckyard/issues/831)) ([ed3c907](https://github.com/jaapstronks/deckyard/commit/ed3c907dc6cddf4247c40051272f205a9238e802))
* **sanitize:** initialize the sanitizer in the MCP process, warn when it is missing ([#836](https://github.com/jaapstronks/deckyard/issues/836)) ([aa71704](https://github.com/jaapstronks/deckyard/commit/aa71704fd8ad2534aef9f0e69ddb27b5eefdec7d))


### Changed

* **themes:** rename the deckyard theme to amethyst and give it the neutral logo ([#837](https://github.com/jaapstronks/deckyard/issues/837)) ([fb3e5d3](https://github.com/jaapstronks/deckyard/commit/fb3e5d3f7a127bb330784f6fc3a8c2819151b379))

## [1.21.0](https://github.com/jaapstronks/deckyard/compare/v1.20.0...v1.21.0) (2026-08-19)


### Added

* converge internal + v1 publish on one shared core (B62 vondst 8) ([#785](https://github.com/jaapstronks/deckyard/issues/785)) ([3359abd](https://github.com/jaapstronks/deckyard/commit/3359abd7cde114959b18a43e6ca90a6ae2c60a0b))
* converge public API v1 on one error envelope (B61) ([#783](https://github.com/jaapstronks/deckyard/issues/783)) ([5310328](https://github.com/jaapstronks/deckyard/commit/53103289d134bf8a6112fe176274ed665d702647))
* expose leads.retentionDays in the admin settings UI (B82) ([#795](https://github.com/jaapstronks/deckyard/issues/795)) ([b607ead](https://github.com/jaapstronks/deckyard/commit/b607eade3f3033207065dbb903692b0a1d75b6f7))
* expose the lead.submitted webhook in the admin UI (B72) ([#787](https://github.com/jaapstronks/deckyard/issues/787)) ([65d2b3d](https://github.com/jaapstronks/deckyard/commit/65d2b3df9e9250dacc71a53a7a150d33b7887bfc))
* make the leads my-data self-service routes public (B63b) ([#780](https://github.com/jaapstronks/deckyard/issues/780)) ([1b98fe6](https://github.com/jaapstronks/deckyard/commit/1b98fe658dd4ac52dcf23f00ee43e90f782b668f))
* my-data landing page + durable GDPR token store (B63b-rest) ([#782](https://github.com/jaapstronks/deckyard/issues/782)) ([e013dce](https://github.com/jaapstronks/deckyard/commit/e013dcee3c2799cc8d3efe7661b189f7ae85b8e3))
* re-host Notion images via the media library without ImageKit (B80) ([#797](https://github.com/jaapstronks/deckyard/issues/797)) ([add2a8c](https://github.com/jaapstronks/deckyard/commit/add2a8c51d247e31a496b32816728dff78ac6dfb))
* webhook actor.id -&gt; users.id, opt-in HMAC signing, rebrand user-agent (B81) ([#799](https://github.com/jaapstronks/deckyard/issues/799)) ([7ce09a9](https://github.com/jaapstronks/deckyard/commit/7ce09a986a0736a7d1504cc1460ee9bc313f9253))


### Fixed

* cap normal two-column lists at 6 when a subheading meets 3-line titles (B54) ([#794](https://github.com/jaapstronks/deckyard/issues/794)) ([eb66a08](https://github.com/jaapstronks/deckyard/commit/eb66a0884fa38b8848728e6e0931029bc24dd538))
* resolve team-library authz guard and list facades past the latent 100-row cap (B85) ([c387de9](https://github.com/jaapstronks/deckyard/commit/c387de93de6213465d7ff3ca9c0152219524605d))


### Security

* SSRF-guard the Notion image re-host fetches, enforce Scaleway maxBytes (B84) ([#807](https://github.com/jaapstronks/deckyard/issues/807)) ([2a86be1](https://github.com/jaapstronks/deckyard/commit/2a86be1b52dab9868f9e03e2a3537c4f3c9a1988))

## [1.20.0](https://github.com/jaapstronks/deckyard/compare/v1.19.0...v1.20.0) (2026-08-17)


### Added

* deliver GDPR my-data verification token by email (B63) ([#779](https://github.com/jaapstronks/deckyard/issues/779)) ([8b100c9](https://github.com/jaapstronks/deckyard/commit/8b100c9e401724069aa2139211f4d8b8d1088b62))
* remove the unimplemented on-view refresh mode ([#776](https://github.com/jaapstronks/deckyard/issues/776)) ([68eab89](https://github.com/jaapstronks/deckyard/commit/68eab89c1727eca30ff781d70bcf078cc8bc1d90))
* rename DISABLE_* kill switches to *_ENABLED enable polarity ([#778](https://github.com/jaapstronks/deckyard/issues/778)) ([6ec2856](https://github.com/jaapstronks/deckyard/commit/6ec28564102690c32a801fcfea8f8da0fa4c29df))


### Fixed

* route MCP tool writes through the maintenance gate ([#771](https://github.com/jaapstronks/deckyard/issues/771)) ([0a38026](https://github.com/jaapstronks/deckyard/commit/0a380261ea551f809bdfcf1fcf9c7a2764ec560b))


### Security

* drop the unauthorized datasource:refreshed SSE broadcast ([#777](https://github.com/jaapstronks/deckyard/issues/777)) ([72f4fa9](https://github.com/jaapstronks/deckyard/commit/72f4fa99279040193c3efb3f3529b33761418e69))
* scope analytics report mutations to their own presentation ([#766](https://github.com/jaapstronks/deckyard/issues/766)) ([d4c3103](https://github.com/jaapstronks/deckyard/commit/d4c3103fb2e8c9169fd80f7c57a988ac83bfbe88))

## [1.19.0](https://github.com/jaapstronks/deckyard/compare/v1.18.0...v1.19.0) (2026-08-16)


### ⚠ BREAKING CHANGES

* Themes no longer have per-slide-type tokens; every theme lever is a role token. Per family: --t-kpi-tile-{1..4}-*/--t-kpi-delta-* — removed, tiles render the neutral defaults; a coloured series comes from --t-chart-*. --t-table-<variant>-* — removed, table planes follow --t-color-accent(+contrast) and the mist/raised surfaces. --t-icon-card-grid-* — removed; the icon plane derives from mist/accent (override: --t-color-accent-soft), card bodies read --t-color-surface-raised, header text follows the gradient/on-surface roles. --t-quote-text-color/--t-chapter-text-color — replaced by --t-slide-bg-dark-text; --t-quote-author-color — renamed --t-color-accent-on-dark. --t-list-item-title-letter-spacing — removed. The legacy aliases --t-primary/--t-accent/--t-bg-dark/--t-brand-1/2 are no longer emitted; brand slots --t-color-brand-{1..3} fill from brandColors. Unknown tokens in existing themes are harmless (they do nothing); decks render with role-derived styling.
* retire the legacy theme aliases and close the --t-* contract (A7.9 phase 3 steps 4-6) ([#750](https://github.com/jaapstronks/deckyard/issues/750))

### Fixed

* DELETE /api/leads/my-data reaches the erasure handler instead of the :id row ([#710](https://github.com/jaapstronks/deckyard/issues/710)) ([c2f90aa](https://github.com/jaapstronks/deckyard/commit/c2f90aa7f65511e58847869fa9b76c02004c6c10))
* fresh invitations no longer show 'expired' in the admin user list ([#706](https://github.com/jaapstronks/deckyard/issues/706)) ([6fc6108](https://github.com/jaapstronks/deckyard/commit/6fc6108c3d251daaa1c7f268941b2cd6cd70eeea))
* queued exports read the export type from the job name ([#712](https://github.com/jaapstronks/deckyard/issues/712)) ([bd88ed5](https://github.com/jaapstronks/deckyard/commit/bd88ed5f60f63bcc58112b99133bd1ab5756ae92))
* route error stragglers onto the canonical envelope (C7a) ([#723](https://github.com/jaapstronks/deckyard/issues/723)) ([1d463cb](https://github.com/jaapstronks/deckyard/commit/1d463cb963ed048e1dadbd60261887ea271c32a4))
* stub out the unused, unpatched image-size transitive dependency (B59) ([#747](https://github.com/jaapstronks/deckyard/issues/747)) ([df884c5](https://github.com/jaapstronks/deckyard/commit/df884c51e8425aeb2698d968e8e4040244ce33ae))
* type sendEmail failures — misconfig answers 501, upstream stays 502 (B60) ([#751](https://github.com/jaapstronks/deckyard/issues/751)) ([b2b994d](https://github.com/jaapstronks/deckyard/commit/b2b994d5387b24d63f35b8efbf38c597f2eb6833))


### Changed

* release note for the phase-3 theme-token consolidation ([#746](https://github.com/jaapstronks/deckyard/issues/746), [#748](https://github.com/jaapstronks/deckyard/issues/748)-[#750](https://github.com/jaapstronks/deckyard/issues/750)) ([cf5081c](https://github.com/jaapstronks/deckyard/commit/cf5081c09653f250476ac5bae8dc58f12b051fa4))
* retire the legacy theme aliases and close the --t-* contract (A7.9 phase 3 steps 4-6) ([#750](https://github.com/jaapstronks/deckyard/issues/750)) ([ba13785](https://github.com/jaapstronks/deckyard/commit/ba13785f2e97749b2d41134e43a77c91c795e8d0))

## [1.18.0](https://github.com/jaapstronks/deckyard/compare/v1.17.0...v1.18.0) (2026-08-10)


### ⚠ BREAKING CHANGES

* **server:** slide-library tag PUTs take { tags: [...] } only (B55) ([#684](https://github.com/jaapstronks/deckyard/issues/684))

### Added

* **collaborators:** make the access log symmetric — log revoke + permission change, deliver revocation message ([#664](https://github.com/jaapstronks/deckyard/issues/664)) ([7d65e0d](https://github.com/jaapstronks/deckyard/commit/7d65e0d8d51e8b3668fe303bda42c58f23628a7b))
* dual-key presentation_versions.created_by on users.id ([#647](https://github.com/jaapstronks/deckyard/issues/647)) ([9ec1ddf](https://github.com/jaapstronks/deckyard/commit/9ec1ddf79587e2b49935d6426644054b8e5f470d))
* key slide/presentation locks and live SSE on users.id (T10 F3) ([#650](https://github.com/jaapstronks/deckyard/issues/650)) ([32dce87](https://github.com/jaapstronks/deckyard/commit/32dce873cb9a5d71d945455d6d7076d177a463ba))
* route trash and slide-library authz through identity-match ([#648](https://github.com/jaapstronks/deckyard/issues/648)) ([7c24965](https://github.com/jaapstronks/deckyard/commit/7c24965918f36b9b3c21a9a517e78136966f9683))
* **server:** make requireJsonBody the single JSON body entry point ([#657](https://github.com/jaapstronks/deckyard/issues/657)) ([8d6505d](https://github.com/jaapstronks/deckyard/commit/8d6505df93c951591c51642a8d04caa11a04caed))
* **server:** slide-library tag PUTs take { tags: [...] } only (B55) ([#684](https://github.com/jaapstronks/deckyard/issues/684)) ([5c134c9](https://github.com/jaapstronks/deckyard/commit/5c134c99b45d567029c4e2ae5c63f73564e953d9))
* **vocab:** scope becomes visibility, the tenant entity is organization everywhere ([#668](https://github.com/jaapstronks/deckyard/issues/668)) ([d03f2fb](https://github.com/jaapstronks/deckyard/commit/d03f2fbbfdb338171daced8ab2da5b5f638e57cc))


### Fixed

* **analytics:** derive device labels with an ephemeral key in secretless boot modes ([#662](https://github.com/jaapstronks/deckyard/issues/662)) ([27e5921](https://github.com/jaapstronks/deckyard/commit/27e5921b2f72bed8acd751e0b8bd84ab60bed8d2))
* **analytics:** honour settings retention, drop dead analytics tables ([#660](https://github.com/jaapstronks/deckyard/issues/660)) ([4ad5b70](https://github.com/jaapstronks/deckyard/commit/4ad5b7007b02c12f51b17ca60148e3b8376035bb))
* **comparison:** subheading sits one scale step above the column prose ([#669](https://github.com/jaapstronks/deckyard/issues/669)) ([76b62ff](https://github.com/jaapstronks/deckyard/commit/76b62ff0eb4b688153d92a6824b828dc8053ac34))
* **email:** one canonical template-type list; drop dead exportReady path ([#659](https://github.com/jaapstronks/deckyard/issues/659)) ([7859ca8](https://github.com/jaapstronks/deckyard/commit/7859ca85bbc987b11583f630863ad8c8e9ee697a))
* **lint:** restore dead-exports detection with a Node scanner (B47) ([#661](https://github.com/jaapstronks/deckyard/issues/661)) ([3c80b81](https://github.com/jaapstronks/deckyard/commit/3c80b81a2bbea46551915dffafd9e701e1063330))
* **list-slide:** re-measure itemCapacity on the current sizes ([#670](https://github.com/jaapstronks/deckyard/issues/670)) ([6aebc9c](https://github.com/jaapstronks/deckyard/commit/6aebc9cad0577d69a8880adaee0a783b4002d936))
* **schema:** fold away every remaining inert per-field align key (v5-&gt;v6) ([#663](https://github.com/jaapstronks/deckyard/issues/663)) ([212c82a](https://github.com/jaapstronks/deckyard/commit/212c82ac7e93a513ecf82287f33eac63afdbe614))
* **server:** the JSON body entry rejects non-object bodies itself ([#673](https://github.com/jaapstronks/deckyard/issues/673)) ([9f878c4](https://github.com/jaapstronks/deckyard/commit/9f878c45f7ea8afda3973ce28d85f9dbd19c1ba7))
* **tests:** silence migrate-import stdout to stop node --test IPC deserialize flake ([#666](https://github.com/jaapstronks/deckyard/issues/666)) ([1e73a6d](https://github.com/jaapstronks/deckyard/commit/1e73a6d177c80dcc4e4636a978550303371c2323))


### Changed

* cap the B55 breaking change at a beta minor ([5c8b43d](https://github.com/jaapstronks/deckyard/commit/5c8b43d57ca22b18bb0c6128becb696162cdbdba))

## [1.17.0](https://github.com/jaapstronks/deckyard/compare/v1.16.0...v1.17.0) (2026-08-05)


### Added

* **analytics:** anonymous viewers can erase their own data (session-token proof-of-possession) ([#637](https://github.com/jaapstronks/deckyard/issues/637)) ([52b7f41](https://github.com/jaapstronks/deckyard/commit/52b7f41f1eb42ac31c3a35d42e5e6806e34100b4))
* **analytics:** drop the internal/external tracking toggle, leaving analytics.enabled as the only switch ([#635](https://github.com/jaapstronks/deckyard/issues/635)) ([0172041](https://github.com/jaapstronks/deckyard/commit/0172041a56cbad47fad0f0df4470fd477c82252b))
* **api:** carry ownerId as the identity in responses and compare it on the client ([#640](https://github.com/jaapstronks/deckyard/issues/640)) ([5d653d2](https://github.com/jaapstronks/deckyard/commit/5d653d2e3572ea939c2e6fa31ec2e00b049eb148))
* **authz:** decide presentation ownership on users.id instead of the email string ([#638](https://github.com/jaapstronks/deckyard/issues/638)) ([1b5c229](https://github.com/jaapstronks/deckyard/commit/1b5c229c0f87e93865b3320093bda0fafa47e362))
* **authz:** decide the workspace grant against the actor's own organization (L10) ([#639](https://github.com/jaapstronks/deckyard/issues/639)) ([566d970](https://github.com/jaapstronks/deckyard/commit/566d970591f4722bb9c7e536515841476d2b5cf4))
* **identity:** key user_settings on users.id (T10 PR E) ([#643](https://github.com/jaapstronks/deckyard/issues/643)) ([a0c2af9](https://github.com/jaapstronks/deckyard/commit/a0c2af9c883d24808fdcaf305c47ba8cd5ed3047))
* **identity:** verify and backfill the identity data migration (T10 PR G) ([#646](https://github.com/jaapstronks/deckyard/issues/646)) ([6ea1181](https://github.com/jaapstronks/deckyard/commit/6ea11815ccec78b0d24b4c56dae36eaac2573dd6))
* **notes:** let the join link edit the session's speaker notes ([#632](https://github.com/jaapstronks/deckyard/issues/632)) ([e6823c9](https://github.com/jaapstronks/deckyard/commit/e6823c986cb7d6c0a4280bc10b21abc41a67450a))


### Fixed

* **analytics:** make the identifier the scope on the last two org-blind seams ([#629](https://github.com/jaapstronks/deckyard/issues/629)) ([688c843](https://github.com/jaapstronks/deckyard/commit/688c8439a79e0352d3424f4a2b7e4dcc7ef83201))
* **collaborators:** a failed invite insert answers 500, not 400 ([#642](https://github.com/jaapstronks/deckyard/issues/642)) ([d389a32](https://github.com/jaapstronks/deckyard/commit/d389a322c2d82a285989633eaaf2f1b24e36a9ea))
* **db:** honor DATABASE_URL over DATABASE_* in db:migrate ([#631](https://github.com/jaapstronks/deckyard/issues/631)) ([19a4f28](https://github.com/jaapstronks/deckyard/commit/19a4f28b0f379dd52c370231e7c658fbda007fd2))
* **export:** queued exports load their theme through loadTheme ([#641](https://github.com/jaapstronks/deckyard/issues/641)) ([7f56e38](https://github.com/jaapstronks/deckyard/commit/7f56e38a90c132b1fd9528cc5752730a39a95f77))
* **share:** branch the invite failure on e.code, not on the message ([#645](https://github.com/jaapstronks/deckyard/issues/645)) ([39e548a](https://github.com/jaapstronks/deckyard/commit/39e548a9ec76426b950fb6b0b949eb44c74ce9d2))


### Security

* **analytics:** drop sessionToken from the sessions list response ([#636](https://github.com/jaapstronks/deckyard/issues/636)) ([51cb500](https://github.com/jaapstronks/deckyard/commit/51cb500d9484fed838f12a1858c17bf21ab66d7b))
* **analytics:** return a per-deck device label instead of the raw device id ([#634](https://github.com/jaapstronks/deckyard/issues/634)) ([23748b4](https://github.com/jaapstronks/deckyard/commit/23748b44d2df390477d895f3ebfbdd34d191cbf1))

## [1.16.0](https://github.com/jaapstronks/deckyard/compare/v1.15.0...v1.16.0) (2026-08-04)


### Added

* **authz:** add owner/created_by/updated_by user_id to presentations (T10 PR 3) ([#616](https://github.com/jaapstronks/deckyard/issues/616)) ([aa0c591](https://github.com/jaapstronks/deckyard/commit/aa0c5911349322613ea19ef3a89ad0e29dd77c40))
* **authz:** add user_id to collaborators alongside user_email (T10 PR 2) ([#613](https://github.com/jaapstronks/deckyard/issues/613)) ([3a239c2](https://github.com/jaapstronks/deckyard/commit/3a239c21443eaba35c11780f6da78c18a6d47550))
* **authz:** persist owner on PG ownership transfer (T10 tail) ([a0fed94](https://github.com/jaapstronks/deckyard/commit/a0fed945deaaa6c30869f35602eb3b9b9bd842a8))
* **storage:** move questions, interactions and feedback from disk JSON to Postgres ([#606](https://github.com/jaapstronks/deckyard/issues/606)) ([0a5b932](https://github.com/jaapstronks/deckyard/commit/0a5b932c57efdd36b2b3270baf0c889c44e928dc))


### Fixed

* **authz:** scope collaborator rows on the deck, not the session ([#626](https://github.com/jaapstronks/deckyard/issues/626)) ([fdacfb2](https://github.com/jaapstronks/deckyard/commit/fdacfb22db66f31dd35dca7160e1fc5c26124025))
* **editor:** make a failing language switch visible ([#620](https://github.com/jaapstronks/deckyard/issues/620)) ([596ee2f](https://github.com/jaapstronks/deckyard/commit/596ee2f661e7f7e5f19d9f954ebf92ba6f9d56bb))


### Security

* **share-links:** rate-limit the public password verify ([#628](https://github.com/jaapstronks/deckyard/issues/628)) ([9cd3898](https://github.com/jaapstronks/deckyard/commit/9cd3898dd217c01fcc064038aada5ffa4b14e54e))

## [1.15.0](https://github.com/jaapstronks/deckyard/compare/v1.14.0...v1.15.0) (2026-08-03)


### ⚠ BREAKING CHANGES

* **slide-types:** seven slide-type CSS classes are no longer emitted (team-cards-group-left, kpi-note, quote-author-text, poll-results-main, sfi-header, sfi-card-code, sfi-card-qr). No core stylesheet targeted them, so Deckyard's own themes are unaffected; a fork that styled any of these names against its own copy of the slide types must move those rules to the surviving class on the same element.

### Added

* **i18n:** tier UI locales - nl/en gated, ten best-effort ([12c9bad](https://github.com/jaapstronks/deckyard/commit/12c9bad4111b737f926d15a908f00a58a492a539))
* **import:** complete the file→Postgres import path ([#586](https://github.com/jaapstronks/deckyard/issues/586)) ([53fe563](https://github.com/jaapstronks/deckyard/commit/53fe56300ddf882e151b4ac82e6c6527c71243be))
* **ops:** ship Postgres in the compose stack ([#585](https://github.com/jaapstronks/deckyard/issues/585)) ([4c93690](https://github.com/jaapstronks/deckyard/commit/4c93690f607ad2b5cec850997a8067709e55fef6))
* **sandbox:** run sandbox TTL cleanup and quota on Postgres ([#589](https://github.com/jaapstronks/deckyard/issues/589)) ([3cd1d3d](https://github.com/jaapstronks/deckyard/commit/3cd1d3d83756665c4bae2fb877c242abb9fd3355))
* **storage:** default STORAGE_MODE to postgres with a boot guard for file data ([#587](https://github.com/jaapstronks/deckyard/issues/587)) ([12b9a3b](https://github.com/jaapstronks/deckyard/commit/12b9a3bb6c3a38d90073f4c199deac23122139d8))
* **storage:** move email templates from disk JSON to Postgres ([#602](https://github.com/jaapstronks/deckyard/issues/602)) ([e6d2d35](https://github.com/jaapstronks/deckyard/commit/e6d2d35fd97b3fe0b0f1c8fd206bdf622dbd7236))
* **storage:** move live sessions and follow codes from disk JSON to Postgres ([#604](https://github.com/jaapstronks/deckyard/issues/604)) ([96aa349](https://github.com/jaapstronks/deckyard/commit/96aa349f604bf7d484f84700de91a6407daafe42))
* **storage:** move settings from disk JSON to Postgres ([#603](https://github.com/jaapstronks/deckyard/issues/603)) ([e0c4072](https://github.com/jaapstronks/deckyard/commit/e0c4072c8d7daab1e5adf24643437613e0c17393))
* **storage:** remove the file storage backend ([#595](https://github.com/jaapstronks/deckyard/issues/595)) ([1825a2f](https://github.com/jaapstronks/deckyard/commit/1825a2f1dc9bb6c7f358a2969a7d4e9e966e1e7d))


### Fixed

* **image-library:** find image usage in the presentations table, not on disk ([#601](https://github.com/jaapstronks/deckyard/issues/601)) ([6a84975](https://github.com/jaapstronks/deckyard/commit/6a84975899210313355e9d6c0ef3dbd6c2366f38))
* **install:** pass the local compose overlay and fail fast on a stale DATABASE_HOST ([#598](https://github.com/jaapstronks/deckyard/issues/598)) ([4ae2f0d](https://github.com/jaapstronks/deckyard/commit/4ae2f0d5275f23f99a348474921977c0c9190770))


### Changed

* **auth:** reuse the active membership for designer resolution ([06d8122](https://github.com/jaapstronks/deckyard/commit/06d812291a76fd964e3569058bca69bbf3c1d9cc))
* **main:** revert the 2.0.0 release bookkeeping, keep numbering in 1.x ([51103e7](https://github.com/jaapstronks/deckyard/commit/51103e7bdb9b760c554cba96ad64b6535b97124c))
* **slide-types:** drop seven dead emitted CSS classes ([#599](https://github.com/jaapstronks/deckyard/issues/599)) ([6347085](https://github.com/jaapstronks/deckyard/commit/6347085397e5bc2497cc8fce6efe1a8638c22b78))

## [1.14.0](https://github.com/jaapstronks/deckyard/compare/v1.13.0...v1.14.0) (2026-08-03)


### Added

* **slides:** add role tokens and the slide-roles reference (role-vocabulary phase 1) ([#571](https://github.com/jaapstronks/deckyard/issues/571)) ([3309330](https://github.com/jaapstronks/deckyard/commit/3309330856340e82b72e601fa3a046c9b9825f2a))


### Fixed

* **test:** key slide-css gate scales per category + drop dead .slide-header rules ([#576](https://github.com/jaapstronks/deckyard/issues/576)) ([037d432](https://github.com/jaapstronks/deckyard/commit/037d432302828010597e8734736c8cb3bde5ebaf))


### Security

* self-host Prism and KaTeX, loaded lazily by the app shell (B33) ([#565](https://github.com/jaapstronks/deckyard/issues/565)) ([c54bf9f](https://github.com/jaapstronks/deckyard/commit/c54bf9f3a1a9aa47830f56a805c14263be8af7c2))

## [1.13.0](https://github.com/jaapstronks/deckyard/compare/v1.12.1...v1.13.0) (2026-08-03)


### Added

* bundled gradients as a licence-free image source ([#560](https://github.com/jaapstronks/deckyard/issues/560)) ([bc4a88f](https://github.com/jaapstronks/deckyard/commit/bc4a88f051a24a34ffc1ebc9496bca06a0dbb812))
* **capture:** hash the recipe module graph instead of the entry file ([#545](https://github.com/jaapstronks/deckyard/issues/545)) ([abe8d69](https://github.com/jaapstronks/deckyard/commit/abe8d69364d00b0ad46b30575316cacc425ca9c1))
* **ci:** resolve every relative import, and make the doc gate fork-configurable ([#550](https://github.com/jaapstronks/deckyard/issues/550)) ([05f3cc1](https://github.com/jaapstronks/deckyard/commit/05f3cc11c3d837f24979408af819259c3a318c59))
* **css:** refine the spacing scale to 2px and gate its use ([#553](https://github.com/jaapstronks/deckyard/issues/553)) ([ad0c404](https://github.com/jaapstronks/deckyard/commit/ad0c4045dcb5ec2e172e6efbc980525cea337337))
* **test:** the classes a slide type emits must resolve to a CSS rule ([#554](https://github.com/jaapstronks/deckyard/issues/554)) ([397955b](https://github.com/jaapstronks/deckyard/commit/397955b5ee6065072fbeee882cd9d133ebddaa57))


### Fixed

* **fonts:** pin self-hosted Google Fonts and ship the Latin subsets ([#546](https://github.com/jaapstronks/deckyard/issues/546)) ([6fb558e](https://github.com/jaapstronks/deckyard/commit/6fb558e02af5ea3cb34cf1e14c446e164bbec658))
* **slide-types:** re-export SCHEMA_BASE_URI for the website generator ([#564](https://github.com/jaapstronks/deckyard/issues/564)) ([71de779](https://github.com/jaapstronks/deckyard/commit/71de779013f5319ace5c9b4caf956fd7e60ef949))
* **slide-types:** re-export SLIDE_STRUCTURES for the website generator ([#558](https://github.com/jaapstronks/deckyard/issues/558)) ([97d5e7b](https://github.com/jaapstronks/deckyard/commit/97d5e7bbf95841e4a8bf41443cb95822ef7606d3))
* **slide-types:** re-export the runtime and interaction vocabularies ([#559](https://github.com/jaapstronks/deckyard/issues/559)) ([f0df831](https://github.com/jaapstronks/deckyard/commit/f0df8316b5b2298863629c11646fbb3c39121cc6))


### Security

* self-host DOMPurify instead of loading it from a CDN ([#563](https://github.com/jaapstronks/deckyard/issues/563)) ([f200ec7](https://github.com/jaapstronks/deckyard/commit/f200ec7306f517a80644337443dbac156577c15d))

## [1.12.1](https://github.com/jaapstronks/deckyard/compare/v1.12.0...v1.12.1) (2026-08-02)


### Fixed

* derive readable link colour for theme slide-background variants ([#540](https://github.com/jaapstronks/deckyard/issues/540)) ([52d61c9](https://github.com/jaapstronks/deckyard/commit/52d61c90be5c7d4c0900b1786ef679d54f12fe9f))


### Changed

* lazy-load Bunny Player.js in the live app ([#542](https://github.com/jaapstronks/deckyard/issues/542)) ([6385c82](https://github.com/jaapstronks/deckyard/commit/6385c8225df4b61d5ca048324f43e4cead5d9ac4))

## [1.12.0](https://github.com/jaapstronks/deckyard/compare/v1.11.0...v1.12.0) (2026-08-02)


### Added

* **editor:** closed per-field editor vocabulary replaces the chart and table forms ([#526](https://github.com/jaapstronks/deckyard/issues/526)) ([d728ae4](https://github.com/jaapstronks/deckyard/commit/d728ae49f4ef57dd8508a8ead3d8874b3a175d32))
* **editor:** one generic collection editor replaces the seven hand-built forms ([#524](https://github.com/jaapstronks/deckyard/issues/524)) ([7e465ef](https://github.com/jaapstronks/deckyard/commit/7e465ef11a7c9775460fbd9518fb5d5f105193d5))
* **editor:** resolve itemDefaults per deck language via itemDefaultsByLang ([#527](https://github.com/jaapstronks/deckyard/issues/527)) ([1289c6b](https://github.com/jaapstronks/deckyard/commit/1289c6bb45820dd7334e2f62f8a609625875dd72))
* **editor:** the image forms become declarations and the shared element card ([#528](https://github.com/jaapstronks/deckyard/issues/528)) ([abfd48d](https://github.com/jaapstronks/deckyard/commit/abfd48d649260fbd4c16f655e7a6de2df82c587c))
* **editor:** the slide-list label reads the labelField declaration ([#530](https://github.com/jaapstronks/deckyard/issues/530)) ([ac406c0](https://github.com/jaapstronks/deckyard/commit/ac406c0e0b5d21e4989177c262bfba8181cfb49c))
* **jobs:** schedule the three unwired retention cleanups ([#537](https://github.com/jaapstronks/deckyard/issues/537)) ([ff2d96f](https://github.com/jaapstronks/deckyard/commit/ff2d96f2c1e04b53f38e41390dcc42967738c717))
* **slide-types:** per-type CSS claimed in the TYPE_CSS manifest (seam-collapse gate point 6, PR 1) ([#534](https://github.com/jaapstronks/deckyard/issues/534)) ([06e3253](https://github.com/jaapstronks/deckyard/commit/06e32534e02e267915d32b225a794e88e64587f3))


### Fixed

* **i18n:** ?lang= is the only UI-locale URL param, the ?locale= alias is removed ([#529](https://github.com/jaapstronks/deckyard/issues/529)) ([12c4646](https://github.com/jaapstronks/deckyard/commit/12c46467ed4d25581af52c72535baa77e9769944))
* **i18n:** let ?lang= URL param outrank the saved uiLocale for the session ([#520](https://github.com/jaapstronks/deckyard/issues/520)) ([95ee83f](https://github.com/jaapstronks/deckyard/commit/95ee83fc54592aa6e6488a7aa212b9e7cb2b2992))
* **quote-slide:** the editor canvas stops reflowing on focus, and a delegated control stops looking broken ([#525](https://github.com/jaapstronks/deckyard/issues/525)) ([c9337e0](https://github.com/jaapstronks/deckyard/commit/c9337e00de84be629d41c4043afdb818a024cb6b))

## [1.11.0](https://github.com/jaapstronks/deckyard/compare/v1.10.0...v1.11.0) (2026-08-01)


### Added

* **api:** canonicalize slides[].type on export/read; drop slideTypes manifest ([#514](https://github.com/jaapstronks/deckyard/issues/514)) ([2dffe2b](https://github.com/jaapstronks/deckyard/commit/2dffe2b157f1825f9d331ba08c169a73a9d2ed41))
* **api:** one write-seam validates and normalizes slides[].type ([#511](https://github.com/jaapstronks/deckyard/issues/511)) ([0e2973d](https://github.com/jaapstronks/deckyard/commit/0e2973d5e7db51bd324433ea799c947278f71034))
* **capture:** tranche-2 marketing recipes for the /features page ([#512](https://github.com/jaapstronks/deckyard/issues/512)) ([e723f42](https://github.com/jaapstronks/deckyard/commit/e723f42709466a08af32608f6e49197c2340f037))
* **organizations:** invite people, and let members reach the member list ([94442eb](https://github.com/jaapstronks/deckyard/commit/94442ebb5b2ac9dc5bf8b5584fd68bd111098684))
* **organizations:** organization profile screen, with delete for the owner ([#498](https://github.com/jaapstronks/deckyard/issues/498)) ([2773f6c](https://github.com/jaapstronks/deckyard/commit/2773f6cecfb18e161297bdca694abb712854b26d))
* **slide-types:** three tiers and a `fallback` facet that enforces them ([#502](https://github.com/jaapstronks/deckyard/issues/502)) ([eba33ec](https://github.com/jaapstronks/deckyard/commit/eba33ec0b8743f2971d55815148e07d220b9d14c))
* **slide-types:** v3-&gt;v4 migration folds stored type spellings to the registry key ([#515](https://github.com/jaapstronks/deckyard/issues/515)) ([8db6bff](https://github.com/jaapstronks/deckyard/commit/8db6bffbee5472afa47da8115acca7b524cb0f8c))
* **spec:** open the published schema and make `structure` normative ([#504](https://github.com/jaapstronks/deckyard/issues/504)) ([fea73f0](https://github.com/jaapstronks/deckyard/commit/fea73f00106cfffd24acbcfd61c651cf31870aad))
* **spec:** reverse-DNS type ids, `-slide` dropped, and the evolution rule ([#506](https://github.com/jaapstronks/deckyard/issues/506)) ([dfe1f0b](https://github.com/jaapstronks/deckyard/commit/dfe1f0bdda696c0c5d407980b8514bcb6beac22f))


### Fixed

* **export:** anchor slide base font to theme, stop app-chrome font leaking into PDF ([37afb40](https://github.com/jaapstronks/deckyard/commit/37afb406b3313660f29a9366dc1990a0ba605cb3))
* **export:** inline local url() assets and blank unfetchable images ([#488](https://github.com/jaapstronks/deckyard/issues/488)) ([e3b43e1](https://github.com/jaapstronks/deckyard/commit/e3b43e1e5557df1877c4d2b5a8ccbc463c433728))
* **export:** stop blurred shadows reaching the PDF as luminosity masks ([#492](https://github.com/jaapstronks/deckyard/issues/492)) ([6e04a5c](https://github.com/jaapstronks/deckyard/commit/6e04a5c61ad62d67dd334f921de1e420be51f725))
* **i18n:** Dutch field labels for countdown/custom-html/embed/lead-capture/matrix/process slides ([#518](https://github.com/jaapstronks/deckyard/issues/518)) ([4d27091](https://github.com/jaapstronks/deckyard/commit/4d270919fdfb5eec20ea277375b741145059348e))
* **i18n:** one permission-label helper, Dutch comparison/timeline field labels ([#513](https://github.com/jaapstronks/deckyard/issues/513)) ([70c9eb8](https://github.com/jaapstronks/deckyard/commit/70c9eb84b4fcbb7fb246589f9a3e4bf00eb6f2e7))
* **organizations:** report invitations that were sent, administer the organization you are in ([#500](https://github.com/jaapstronks/deckyard/issues/500)) ([084601b](https://github.com/jaapstronks/deckyard/commit/084601bc89fd79879661803fa563009f096840ed))
* **slide-types:** a fork override of a core name reaches the browser ([#507](https://github.com/jaapstronks/deckyard/issues/507)) ([a77958c](https://github.com/jaapstronks/deckyard/commit/a77958cafa05735aff496a910c039aabd27a5abc))
* **theme:** declare the generated slide gradient where its coordinates live ([#493](https://github.com/jaapstronks/deckyard/issues/493)) ([8ba7a2e](https://github.com/jaapstronks/deckyard/commit/8ba7a2e3b973f5cad42690a957944b22032163e6))
* **title-slide:** stop left logo corner from shifting the title block ([eac3aeb](https://github.com/jaapstronks/deckyard/commit/eac3aeb602db83778bbdbdc629676c917baca48c))


### Changed

* **export:** cap PDF images at their display size, not source resolution ([#497](https://github.com/jaapstronks/deckyard/issues/497)) ([d83216f](https://github.com/jaapstronks/deckyard/commit/d83216f08a20a337b4c3c5677f29daca2a52e8f1))
* **export:** rasterize gradient slide backgrounds in the PDF export ([1181d7f](https://github.com/jaapstronks/deckyard/commit/1181d7f6880a4438e576cfb66d2f7f535e59ad03))
* **export:** rasterize visible gradient pseudo-element layers too ([#491](https://github.com/jaapstronks/deckyard/issues/491)) ([017c058](https://github.com/jaapstronks/deckyard/commit/017c05815664aea8d6d15d8eea7e16f436abca3a))

## [1.10.0](https://github.com/jaapstronks/deckyard/compare/v1.9.0...v1.10.0) (2026-07-30)


### Added

* **capture:** bilingual lemonade-stand sample deck for the marketing shots ([#454](https://github.com/jaapstronks/deckyard/issues/454)) ([1bdbacc](https://github.com/jaapstronks/deckyard/commit/1bdbacc331be53daf05068d28995abb653354684))
* **capture:** the tranche-1 marketing recipes, and three fixes they surfaced ([#456](https://github.com/jaapstronks/deckyard/issues/456)) ([1fc63d5](https://github.com/jaapstronks/deckyard/commit/1fc63d5a2c0ceb5fe53bdd954bbd65c6aa590c71))
* **deck-format:** point schema $id at deckyard.eu and license the spec under CC0 ([#441](https://github.com/jaapstronks/deckyard/issues/441)) ([cddf708](https://github.com/jaapstronks/deckyard/commit/cddf708dca698ab833562140adb8d62ca34d8473))
* **kpi-slide:** let a theme colour the KPI tiles through tokens ([#438](https://github.com/jaapstronks/deckyard/issues/438)) ([ed14676](https://github.com/jaapstronks/deckyard/commit/ed146762fc7de36b477f53ade45521ad6ad48737))
* **ops:** add maintenance mode so a deploy stops failing saves silently ([#447](https://github.com/jaapstronks/deckyard/issues/447)) ([23bf94f](https://github.com/jaapstronks/deckyard/commit/23bf94f8edee93ffb28f97505e027bc1781ad2fc))
* **organizations:** add an organization switcher to the user menu ([#446](https://github.com/jaapstronks/deckyard/issues/446)) ([33f231d](https://github.com/jaapstronks/deckyard/commit/33f231dc9318bfdbe42a67057a3b78d9320ddd7e))
* **organizations:** gate admin UI on the membership role of the active org ([#449](https://github.com/jaapstronks/deckyard/issues/449)) ([6be2c55](https://github.com/jaapstronks/deckyard/commit/6be2c5516f5bc260a44cce7bc1b00d3bc452c77d))
* **organizations:** manage the member list from the Users tab ([#486](https://github.com/jaapstronks/deckyard/issues/486)) ([3dcd05e](https://github.com/jaapstronks/deckyard/commit/3dcd05e62b28863f99fc0de1798d5230dc9c5678))
* **organizations:** the Users tab becomes the member list in multi-org ([#484](https://github.com/jaapstronks/deckyard/issues/484)) ([0503117](https://github.com/jaapstronks/deckyard/commit/0503117e72207428731e693e2a105daf1840846d))
* **scripts:** rename migration lijstje-slide → list-slide, on both stores ([#464](https://github.com/jaapstronks/deckyard/issues/464)) ([4e6f999](https://github.com/jaapstronks/deckyard/commit/4e6f999151c216a0de5fe40b065a4237f1ef6557))
* **slide-types:** assert no duplicate types and no lossy layout variants ([#457](https://github.com/jaapstronks/deckyard/issues/457)) ([5d56ae2](https://github.com/jaapstronks/deckyard/commit/5d56ae233eab370140cb98d52d56c54559f3a4fc))
* **slide-types:** declare the `runtime` facet so nine modules stop guessing ([#460](https://github.com/jaapstronks/deckyard/issues/460)) ([3cbfb32](https://github.com/jaapstronks/deckyard/commit/3cbfb32a323f8d5b99b596b2024b985eb715a6f1))
* **slide-types:** declare the `structure` facet and guard it in CI ([#453](https://github.com/jaapstronks/deckyard/issues/453)) ([dd42f93](https://github.com/jaapstronks/deckyard/commit/dd42f9376b81763f8fd1e83a1af78769a3266584))
* **slide-types:** derive the name-branching inventory so the matrix has no hole ([#458](https://github.com/jaapstronks/deckyard/issues/458)) ([e36b96e](https://github.com/jaapstronks/deckyard/commit/e36b96eddf9290dbba2494781ee824f42578f83e))
* **themes:** a green/brass brand theme, and it becomes the default ([#455](https://github.com/jaapstronks/deckyard/issues/455)) ([f239adf](https://github.com/jaapstronks/deckyard/commit/f239adfd82197ac250db4edc9be1b0c7fa282840))
* **video-slide:** let the author set the watch link shown in exports ([#434](https://github.com/jaapstronks/deckyard/issues/434)) ([67e55b2](https://github.com/jaapstronks/deckyard/commit/67e55b26008c2bc1be3297f1edf91588cbb6bd02))


### Fixed

* **comments:** recognise AI suggestions by the effective author identity ([#442](https://github.com/jaapstronks/deckyard/issues/442)) ([95da202](https://github.com/jaapstronks/deckyard/commit/95da202e251f9332c370a0531e1159dadf99af35))
* **deps:** reflect the optional dependency story in the manifest (B6-C4) ([#431](https://github.com/jaapstronks/deckyard/issues/431)) ([9184d21](https://github.com/jaapstronks/deckyard/commit/9184d2132921c2f64fb9ef0f90110765b7fd7f76))
* drop a stray node_modules symlink that rode along in [#460](https://github.com/jaapstronks/deckyard/issues/460) ([#461](https://github.com/jaapstronks/deckyard/issues/461)) ([09a9c63](https://github.com/jaapstronks/deckyard/commit/09a9c63e3c171bb78d5694efcf2457df4a3c057d))
* **editor:** stop redundant slide-list rebuilds from lock/comment SSE echoes ([#435](https://github.com/jaapstronks/deckyard/issues/435)) ([8f466a1](https://github.com/jaapstronks/deckyard/commit/8f466a12e71a590490adeb1fa07249fcc4f81284))
* **export:** render the video poster in PDF/PNG placeholders ([#433](https://github.com/jaapstronks/deckyard/issues/433)) ([a14922d](https://github.com/jaapstronks/deckyard/commit/a14922dbd38aeacb619780b30c8c63145ca6717f))
* **i18n:** detect duplicate keys in i18n:validate over raw lines ([#439](https://github.com/jaapstronks/deckyard/issues/439)) ([a1dfa9b](https://github.com/jaapstronks/deckyard/commit/a1dfa9bdcb6114e7bc0d53a1f666aa01108bd1cf))
* **slide-types:** make the aggregator seam registry-first, and put the companions on the wire ([#473](https://github.com/jaapstronks/deckyard/issues/473)) ([a83927e](https://github.com/jaapstronks/deckyard/commit/a83927ef0ae3e8162428cd06e1870535451a7e43))
* **slides:** three lemonade-stand defects — list alignment, nested-surface contrast, slide-copy language ([#463](https://github.com/jaapstronks/deckyard/issues/463)) ([fcf7a3a](https://github.com/jaapstronks/deckyard/commit/fcf7a3a7fd510107e7492efd7e86eae1b39a8994))
* **spec:** stop publishing legacy fields in the JSON Schema ([#452](https://github.com/jaapstronks/deckyard/issues/452)) ([3a2334b](https://github.com/jaapstronks/deckyard/commit/3a2334ba52e94237ace2c579f59cafc4167a6ed4))
* **storage:** stop partial writes from erasing deck columns ([#440](https://github.com/jaapstronks/deckyard/issues/440)) ([71f9a16](https://github.com/jaapstronks/deckyard/commit/71f9a16cd882c344237fa4803a8d47b3bbf5ada3))


### Changed

* **editor:** debounce the slide-search rerender ([#437](https://github.com/jaapstronks/deckyard/issues/437)) ([a5a8f3f](https://github.com/jaapstronks/deckyard/commit/a5a8f3f7429439be006848e46d61972271ae1589))
* **editor:** patch slide-list lock indicators in place instead of rebuilding ([#436](https://github.com/jaapstronks/deckyard/issues/436)) ([410986c](https://github.com/jaapstronks/deckyard/commit/410986c8f3b0e46277887c415077603e478cb688))
* **export:** ship viewer CSS, not the 630 KB editor bundle ([#462](https://github.com/jaapstronks/deckyard/issues/462)) ([b9dd8a2](https://github.com/jaapstronks/deckyard/commit/b9dd8a23ea650da0f46b1a575276df313fbf0000))
* **thumbnails:** warm the deck raster on save, debounced per deck ([#426](https://github.com/jaapstronks/deckyard/issues/426)) ([5bbc8a2](https://github.com/jaapstronks/deckyard/commit/5bbc8a2781aa6dc60376cb47c644eb8376c26717))
* **slide-types:** retire the `lijstje-slide` alias; built-in types go from 37 to 36. It was a second name for `list-slide`, never a second type. Stored decks are renamed automatically on upgrade by database migration `056`; file-store installs run `node scripts/migrate-lijstje-slide.js`. Anything missed renders as an archived slide pointing at `list-slide`, not as a broken one ([#485](https://github.com/jaapstronks/deckyard/issues/485)) ([0fb97b7](https://github.com/jaapstronks/deckyard/commit/0fb97b791eb80a944e77dd31c98e44c725f198e9))

## [1.9.0](https://github.com/jaapstronks/deckyard/compare/v1.8.0...v1.9.0) (2026-07-27)


### Added

* **lint:** add advisory dead-CSS-selector scanner ([#424](https://github.com/jaapstronks/deckyard/issues/424)) ([3c48ed1](https://github.com/jaapstronks/deckyard/commit/3c48ed168ef9aa9f4ea6455612d8b0f5fb9b9d4a))
* **table-slide:** add cornerCell to colour the whole top row ([#418](https://github.com/jaapstronks/deckyard/issues/418)) ([ac15833](https://github.com/jaapstronks/deckyard/commit/ac15833c4633acd7802d749c2902e68f2b7061c0))


### Fixed

* **ai:** accept rows[]-canonical text-blocks slides in the refine schema ([#420](https://github.com/jaapstronks/deckyard/issues/420)) ([0bee87e](https://github.com/jaapstronks/deckyard/commit/0bee87e0cbd53169861ad5a3c1ab929e2d329351))
* **slide-locks:** make acquire atomic to stop a delete-then-insert 500 ([#423](https://github.com/jaapstronks/deckyard/issues/423)) ([a30996a](https://github.com/jaapstronks/deckyard/commit/a30996abfa8f6e13a1f7394a9b0cda12a093ce58))
* **thumbnails:** stop invalidating deck rasters on unrelated saves ([#422](https://github.com/jaapstronks/deckyard/issues/422)) ([87ca965](https://github.com/jaapstronks/deckyard/commit/87ca9654d3418b75b2174abd6d519ea2e8ec44e2))

## [1.8.0](https://github.com/jaapstronks/deckyard/compare/v1.7.1...v1.8.0) (2026-07-27)


### Added

* **text-blocks:** allow a fourth row ([#417](https://github.com/jaapstronks/deckyard/issues/417)) ([d5fbd40](https://github.com/jaapstronks/deckyard/commit/d5fbd4039cb32d936a17c19289bb6577fe3d977c))


### Fixed

* **list-slide:** stop dropping "Large" and fill the slide ([#414](https://github.com/jaapstronks/deckyard/issues/414)) ([c344b54](https://github.com/jaapstronks/deckyard/commit/c344b54ffbdb682dd7681cd400df0a0c2b64065d))
* **quote-slide:** remove the quote typewriter effect ([#416](https://github.com/jaapstronks/deckyard/issues/416)) ([a71f036](https://github.com/jaapstronks/deckyard/commit/a71f036b92cfe8ddf781b5ecbc9155dc7f37c5eb))

## [1.7.1](https://github.com/jaapstronks/deckyard/compare/v1.7.0...v1.7.1) (2026-07-27)


### Fixed

* **process-slide:** top-align the steps in the horizontal layout ([#411](https://github.com/jaapstronks/deckyard/issues/411)) ([67d84d7](https://github.com/jaapstronks/deckyard/commit/67d84d7e1db02329ac6aa4e9b09d790c8982988f))

## [1.7.0](https://github.com/jaapstronks/deckyard/compare/v1.6.0...v1.7.0) (2026-07-27)


### Added

* **deck-format:** name the interchange format deckyard.deck ([#410](https://github.com/jaapstronks/deckyard/issues/410)) ([e5397c3](https://github.com/jaapstronks/deckyard/commit/e5397c3654bba28574ff0dbd8f79f929fff4e034))
* **slide-types:** derive the agent-facing schema from the registry ([#407](https://github.com/jaapstronks/deckyard/issues/407)) ([a194159](https://github.com/jaapstronks/deckyard/commit/a1941599b898f7db8c4060cc81949dd1d1a288da))


### Fixed

* **export:** return Node Buffers from headless Chrome, guard with a smoke test ([#404](https://github.com/jaapstronks/deckyard/issues/404)) ([d458ad9](https://github.com/jaapstronks/deckyard/commit/d458ad97dd1d63a164ffb1b98ef01811a3fe6ef2))

## [1.6.0](https://github.com/jaapstronks/deckyard/compare/v1.5.1...v1.6.0) (2026-07-26)


### Added

* **export:** add ?ui=min to the standalone export runtime ([8312d4e](https://github.com/jaapstronks/deckyard/commit/8312d4e958e400113bb7811464ca49423c1e62ca))


### Fixed

* **export:** load Prism, KaTeX and player.js only when a deck needs them ([14d239c](https://github.com/jaapstronks/deckyard/commit/14d239c4d49037b8e9ab54f5f503748291f44190))

## [1.5.1](https://github.com/jaapstronks/deckyard/compare/v1.5.0...v1.5.1) (2026-07-26)


### Fixed

* **ai:** adopt zod 4 and read ZodError.issues ([ffac67e](https://github.com/jaapstronks/deckyard/commit/ffac67e2bd8f75ec5f66cab1ff3336aeb39a48a5))

## [1.5.0](https://github.com/jaapstronks/deckyard/compare/v1.4.1...v1.5.0) (2026-07-26)


### Added

* **theme:** one contrast implementation, three consumers, and a readout ([#397](https://github.com/jaapstronks/deckyard/issues/397)) ([105dd3f](https://github.com/jaapstronks/deckyard/commit/105dd3f227f4be5062c7163caebd51297680c146))


### Fixed

* **theme:** pick text colour by contrast ratio, not luminance midpoint ([#396](https://github.com/jaapstronks/deckyard/issues/396)) ([3f2a2d7](https://github.com/jaapstronks/deckyard/commit/3f2a2d75f07ed8642743c4bb494d00bbab6f2be4))

## [1.4.1](https://github.com/jaapstronks/deckyard/compare/v1.4.0...v1.4.1) (2026-07-26)


### Fixed

* **api:** give SSE error events one shape, distinct from the HTTP envelope ([#362](https://github.com/jaapstronks/deckyard/issues/362)) ([7411843](https://github.com/jaapstronks/deckyard/commit/7411843f25e9492b8490536ae7e00cf86df4718a))

## [1.4.0](https://github.com/jaapstronks/deckyard/compare/v1.3.0...v1.4.0) (2026-07-26)


### ⚠ BREAKING CHANGES

* the `freeform-slide` type is no longer registered. Slides stored with `type: "freeform-slide"` render the generic unknown-type placeholder instead of their canvas; their content remains in the deck JSON.

### Added

* **editor:** split the inspector background by frequency, drop the header row ([#393](https://github.com/jaapstronks/deckyard/issues/393)) ([5a842e4](https://github.com/jaapstronks/deckyard/commit/5a842e47f16996ccadf818b7ff3cb265f6aec782))
* **mcp:** derive get_slide_types from the registry, not the AI catalog ([#386](https://github.com/jaapstronks/deckyard/issues/386)) ([84f87d3](https://github.com/jaapstronks/deckyard/commit/84f87d3696202451c44bb4720d9a8ed4a09c7bd1))
* **slide-types:** gate companion coverage so a type cannot drift silently ([#388](https://github.com/jaapstronks/deckyard/issues/388)) ([b9b18ee](https://github.com/jaapstronks/deckyard/commit/b9b18eee395f07d4dfc3033969d514ed9bdf2aaa))
* **slide-types:** give a removed slide type a real render contract ([#384](https://github.com/jaapstronks/deckyard/issues/384)) ([e1eb3d9](https://github.com/jaapstronks/deckyard/commit/e1eb3d9e2d87d2f46ba1ade9c2b6bea7b277e49b))
* **slide-types:** let a type carry its own usage rules for agents ([#390](https://github.com/jaapstronks/deckyard/issues/390)) ([b1f79a0](https://github.com/jaapstronks/deckyard/commit/b1f79a041c989d2aa201a5d5026debb8be5cf5ef))


### Fixed

* **export:** repair broken #slide=&lt;n&gt; deep-link in exported HTML ([#391](https://github.com/jaapstronks/deckyard/issues/391)) ([ba8dadc](https://github.com/jaapstronks/deckyard/commit/ba8dadce470c02419e312c8559db32ad05a87bfc))


### Changed

* cap the version at 1.x while Deckyard is in beta ([18701a4](https://github.com/jaapstronks/deckyard/commit/18701a4adf586316895c5d7bc0f411224c9e8e6d))
* remove the deprecated freeform slide type ([#377](https://github.com/jaapstronks/deckyard/issues/377)) ([e12a0ee](https://github.com/jaapstronks/deckyard/commit/e12a0ee7263a669bd283620c9557a9835256f7d3))

## [1.3.0](https://github.com/jaapstronks/deckyard/compare/v1.2.0...v1.3.0) (2026-07-25)


### Added

* **auth:** bind each request to the organization its session resolved to ([#356](https://github.com/jaapstronks/deckyard/issues/356)) ([ddab92f](https://github.com/jaapstronks/deckyard/commit/ddab92f90501d0c5ffc5df1fb9d11719e05fe42f))
* **auth:** make the presentation authorization layer organization-aware ([#359](https://github.com/jaapstronks/deckyard/issues/359)) ([2f8e823](https://github.com/jaapstronks/deckyard/commit/2f8e8230ba62c927e41bcb59072088e807734187))
* **auth:** resolve identity independently of organization ([#349](https://github.com/jaapstronks/deckyard/issues/349)) ([20cb58f](https://github.com/jaapstronks/deckyard/commit/20cb58f0b80918af7697ca591bc892a38667a16d))
* **slide-types:** make alignment a property of the block, not of each field ([#365](https://github.com/jaapstronks/deckyard/issues/365)) ([a1c8349](https://github.com/jaapstronks/deckyard/commit/a1c8349c993726ede5715587f6bca78d25570fd3))


### Fixed

* **api:** route optimistic-lock errors through the canonical envelope ([#361](https://github.com/jaapstronks/deckyard/issues/361)) ([b4de3a3](https://github.com/jaapstronks/deckyard/commit/b4de3a3a8c304e38876fe4f2ff4310a1fa56f192))
* **card-stack:** derive the fallback palette from theme tokens ([#364](https://github.com/jaapstronks/deckyard/issues/364)) ([676135e](https://github.com/jaapstronks/deckyard/commit/676135eb2e1a8331c340ae6c17cccc8f1b42aac0))
* **client:** stop listeners, timers and streams outliving their view ([#343](https://github.com/jaapstronks/deckyard/issues/343)) ([76ea389](https://github.com/jaapstronks/deckyard/commit/76ea389618abf9dea1dd3b888c4646bf1aa450c5))
* **i18n:** default a new deck's language to the UI locale ([#360](https://github.com/jaapstronks/deckyard/issues/360)) ([d5df6ed](https://github.com/jaapstronks/deckyard/commit/d5df6eda282183dceedb1951f40aac62bfc93bdb))
* **list:** guarantee the deck-grid shimmer always reaches a terminal state ([#363](https://github.com/jaapstronks/deckyard/issues/363)) ([4f28aff](https://github.com/jaapstronks/deckyard/commit/4f28aff6f376594e243a5ed5617e59068f1e86e4))


### Security

* escape user-authored content in editor innerHTML sinks (B8 slice 1) ([#370](https://github.com/jaapstronks/deckyard/issues/370)) ([1e6267c](https://github.com/jaapstronks/deckyard/commit/1e6267cb8c8292e18ef644445aece07a17bdeede))

## [1.2.0](https://github.com/jaapstronks/deckyard/compare/v1.1.0...v1.2.0) (2026-07-24)


### Added

* **i18n:** audit hardcoded copy and gate it in CI ([#335](https://github.com/jaapstronks/deckyard/issues/335)) ([c1ea16d](https://github.com/jaapstronks/deckyard/commit/c1ea16dbb17e15c5086c4f4542c674cce3df883a))


### Fixed

* **editor:** route json-debug invalid-JSON toast through t() ([#332](https://github.com/jaapstronks/deckyard/issues/332)) ([459ce4b](https://github.com/jaapstronks/deckyard/commit/459ce4b26849710f9a0ee01c0282d4b6df5c2c18))


### Security

* **sandbox:** launch-hardening PR 1 — proxy trust, per-guest quota, CSS-bg SSRF net ([#334](https://github.com/jaapstronks/deckyard/issues/334)) ([e4b12aa](https://github.com/jaapstronks/deckyard/commit/e4b12aaf15ce5c5e0d8aa4cab48a2fcf8b15ac62))

## [1.1.0](https://github.com/jaapstronks/deckyard/compare/v1.0.0...v1.1.0) (2026-07-24)


### Added

* **a11y/seo:** HTML semantics audit — landmarks, native lists, RTL, meta/JSON-LD ([#247](https://github.com/jaapstronks/deckyard/issues/247)) ([46d018f](https://github.com/jaapstronks/deckyard/commit/46d018f44185f5f740a47b5120334b27c7d5bdeb))
* **a11y:** nested document heading outline for visual export/embed (tier 3) ([#251](https://github.com/jaapstronks/deckyard/issues/251)) ([4b2760f](https://github.com/jaapstronks/deckyard/commit/4b2760f71d1c662206df39d53835fd576329fe87))
* **activity:** a bundled slide.added feed event ([#84](https://github.com/jaapstronks/deckyard/issues/84)) ([b6b79c5](https://github.com/jaapstronks/deckyard/commit/b6b79c50a613ab71a65a97949d357355a493e9ba))
* **activity:** slide-preview thumb next to comments in the "from others" rail ([#86](https://github.com/jaapstronks/deckyard/issues/86)) ([2f8ffa0](https://github.com/jaapstronks/deckyard/commit/2f8ffa0cdde4110d5462ef34f759021fa099cbd7))
* **ai-review:** click-to-preview grid, hover-select, peek nav ([#115](https://github.com/jaapstronks/deckyard/issues/115)) ([b6ccee2](https://github.com/jaapstronks/deckyard/commit/b6ccee26febfc4c381095f884089625cea036b0b))
* **api,mcp:** comments via public API v1 + MCP write tools ([6b96292](https://github.com/jaapstronks/deckyard/commit/6b962925b15fc3f324ff70899e283be3c16f5596))
* **auth:** self-hosted single-IdP SSO via OIDC (Track 1) ([#280](https://github.com/jaapstronks/deckyard/issues/280)) ([780c074](https://github.com/jaapstronks/deckyard/commit/780c0740177dfc2192f54aef30929e69326208f7))
* **branding:** configurable app name (APP_NAME) + help/docs link (HELP_URL) ([#58](https://github.com/jaapstronks/deckyard/issues/58)) ([1234f7f](https://github.com/jaapstronks/deckyard/commit/1234f7fb16cd3419c02187d25ae137d9a0f9997f))
* **builds:** typewriter-per-bullet reveal style (build-animations phase 1) ([#263](https://github.com/jaapstronks/deckyard/issues/263)) ([f92049a](https://github.com/jaapstronks/deckyard/commit/f92049a5142d0aa7bb559684eb7d069e43504984))
* **capture:** deterministic docs screenshot factory (Phase 0) ([#324](https://github.com/jaapstronks/deckyard/issues/324)) ([499e568](https://github.com/jaapstronks/deckyard/commit/499e568c5e41c775869a08f04aa291eb55c79221))
* **chart:** chart-data editing moves to a bottom-panel "Data" tab ([f2573db](https://github.com/jaapstronks/deckyard/commit/f2573dbfda025cfb603bc6f21bd07cc91fd9af40))
* **chart:** chart-data editor as a roomy modal with live preview ([#210](https://github.com/jaapstronks/deckyard/issues/210)) ([2776dd7](https://github.com/jaapstronks/deckyard/commit/2776dd7d86db261edf563f70fb2506e8ad80dfb6))
* **chart:** spreadsheet keyboard-nav + smarter header-cell paste ([#127](https://github.com/jaapstronks/deckyard/issues/127)) ([b765edb](https://github.com/jaapstronks/deckyard/commit/b765edb7b6efb0180d98831eeae49ce2d5d6e143))
* **chart:** spreadsheet-style data grid editor with raw-CSV toggle ([#121](https://github.com/jaapstronks/deckyard/issues/121)) ([868eb94](https://github.com/jaapstronks/deckyard/commit/868eb94c7781ceb0903e21bfb6e1391f44694366))
* **collab:** deck ⇄ Y.Doc codec — CRDT schema + serializer (fase 2, stap 1) ([#7](https://github.com/jaapstronks/deckyard/issues/7)) ([ca1a69b](https://github.com/jaapstronks/deckyard/commit/ca1a69baedd3089380f63fd9cf3d40c3a1ca43e2))
* **collab:** editor live-doc binder - Y.Doc as write target (fase 2, stap 3) ([#9](https://github.com/jaapstronks/deckyard/issues/9)) ([38b0946](https://github.com/jaapstronks/deckyard/commit/38b09460438292740062fcae05394346082af131))
* **collab:** presence round 2 - notes co-typing, presence on all edit surfaces, robust focus state ([#14](https://github.com/jaapstronks/deckyard/issues/14)) ([a491b4a](https://github.com/jaapstronks/deckyard/commit/a491b4a327cc2270eef75a02591b9e304800a0e6))
* **collab:** presence round 3 — gliding slide-list labels + fallback focus chip ([#17](https://github.com/jaapstronks/deckyard/issues/17)) ([0730cf3](https://github.com/jaapstronks/deckyard/commit/0730cf3b43adc187039e4265cedbfce1bb11d648))
* **collab:** server-as-collaborator - facade writes reach the live doc (fase 2, stap 4) ([#10](https://github.com/jaapstronks/deckyard/issues/10)) ([332e53a](https://github.com/jaapstronks/deckyard/commit/332e53a890abb85a9ac90ca7e0f4ced0091c18d0))
* **collab:** step-5 finish - conflict-semantics tests, lock retirement, revision hygiene (fase 2, stap 5) ([#11](https://github.com/jaapstronks/deckyard/issues/11)) ([af6cc6c](https://github.com/jaapstronks/deckyard/commit/af6cc6c4522f13afc11fd5a9c881a479088aae43))
* **collab:** Y.Doc persistence — storage adapters + Hocuspocus hooks (fase 2, stap 2) ([#8](https://github.com/jaapstronks/deckyard/issues/8)) ([bd18db9](https://github.com/jaapstronks/deckyard/commit/bd18db9e672393855243e49fe4e816b969230e51))
* **comments:** [@mentions](https://github.com/mentions) met autocomplete + toegangs-prompt (fase 3) ([da04498](https://github.com/jaapstronks/deckyard/commit/da044982103a77fc2846a9128bfcf2e91b76f238))
* **comments:** [@mentions](https://github.com/mentions) met inline autocomplete, toegangs-prompt en comment_mention-notificatie ([0dec0b6](https://github.com/jaapstronks/deckyard/commit/0dec0b6b71befaa66a20f39824a5653b00c000ce))
* **comments:** comment-activiteit voedt de notificatie-bel, bel ook in de editor ([04aa0a2](https://github.com/jaapstronks/deckyard/commit/04aa0a289356c553e3b0b905ea8fac72f2885b66))
* **comments:** comments voeden de bel + bel in de editor-topbar (fase 1) ([628c7f0](https://github.com/jaapstronks/deckyard/commit/628c7f02089b6a22228294f18ac1ebfa7c34f311))
* **comments:** link button in the composer ([#167](https://github.com/jaapstronks/deckyard/issues/167)) ([c054a5c](https://github.com/jaapstronks/deckyard/commit/c054a5ce079532fcbb23d6f12815f8dc84b1a51e))
* **comments:** per-user leesstatus + 'wacht op mij'-filter (fase 2) ([c2324ee](https://github.com/jaapstronks/deckyard/commit/c2324eecf915c2644b45f329081fbeaeeadd5287))
* **comments:** per-user leesstatus met unread-dots en 'wacht op mij'-filter ([170c6fe](https://github.com/jaapstronks/deckyard/commit/170c6feed72ae0dc661e4acc3a3bfd319d3df196))
* **comments:** render [@mention](https://github.com/mention) markers as inline chips everywhere ([#105](https://github.com/jaapstronks/deckyard/issues/105)) ([66fe50d](https://github.com/jaapstronks/deckyard/commit/66fe50d54b9fdf97652192642b5308de1c55da89))
* **comments:** show mentions as chips while typing ([#163](https://github.com/jaapstronks/deckyard/issues/163)) ([baccbf9](https://github.com/jaapstronks/deckyard/commit/baccbf910e445b98f7260a5f0932544fa4d2c1d2))
* **comments:** subscriptions + voorkeuren (fase 4) ([e6cb5cf](https://github.com/jaapstronks/deckyard/commit/e6cb5cf5ae40eb2b1920e798dd4fcfa9735fdc83))
* **comments:** subscriptions à la GitHub - participating default, per-deck override, voorkeuren ([9cc9f21](https://github.com/jaapstronks/deckyard/commit/9cc9f21537e8e0bad5373128b6a78a5009ef496a))
* **content-columns:** col{n}* image keys → ImageRef (datamodel step 4, laatste stap) ([89641b4](https://github.com/jaapstronks/deckyard/commit/89641b4270f9395ff68218b6a3b5550edd119fc5))
* **content-columns:** resolve col{n}* image keys into the ImageRef (datamodel step 4) ([678760c](https://github.com/jaapstronks/deckyard/commit/678760c20f0b2cf112a8647cf2bae4934dec365a))
* **create:** creation view + reuse consolidation (create-flow track, Slices 1-4) ([#76](https://github.com/jaapstronks/deckyard/issues/76)) ([78d9439](https://github.com/jaapstronks/deckyard/commit/78d9439728243166af2631ab217903386c6445d4))
* **data-model:** .deck bundle import / re-hydrate (PR 5b) ([#219](https://github.com/jaapstronks/deckyard/issues/219)) ([02786e8](https://github.com/jaapstronks/deckyard/commit/02786e80b84383b1885d426aeeea2ea19ec1337a))
* **data-model:** declare field-type vocabulary as single source (move 1a) ([ad32de7](https://github.com/jaapstronks/deckyard/commit/ad32de7706df19ae6cba126191d67d7fb236501b))
* **data-model:** field-type vocabulary as single source (move 1a) ([2a59898](https://github.com/jaapstronks/deckyard/commit/2a5989846ea805b51b38b2fefdcaff7f79712f7a))
* **data-model:** generate + serve the deck JSON Schema (move 1c) ([#213](https://github.com/jaapstronks/deckyard/issues/213)) ([a3f1e21](https://github.com/jaapstronks/deckyard/commit/a3f1e216a908c3cd04f97ac5b719fbbe07c2164c))
* **data-model:** pull markdown dialect toward CommonMark (PR 9) ([#215](https://github.com/jaapstronks/deckyard/issues/215)) ([6e7fbe2](https://github.com/jaapstronks/deckyard/commit/6e7fbe2c15227612b19a2039a87ddc1392311c0c))
* **data-model:** schemaVersion stamp + single migration runner (move 1b) ([#212](https://github.com/jaapstronks/deckyard/issues/212)) ([7a8e444](https://github.com/jaapstronks/deckyard/commit/7a8e44476760727eff448050838eaa6b80d5b247))
* **data-model:** self-contained .deck bundle export (PR 5a) ([#218](https://github.com/jaapstronks/deckyard/issues/218)) ([f049699](https://github.com/jaapstronks/deckyard/commit/f049699c5f2efa04ab736379ffc7a9d0dabd0790))
* **data-model:** semantic reflowable HTML reader export (PR 7) ([#217](https://github.com/jaapstronks/deckyard/issues/217)) ([af81b14](https://github.com/jaapstronks/deckyard/commit/af81b14b6608d5f04c3d5bcb77f0b8ae2195cc47))
* **data-model:** slide-type identity, namespaces + collision detection (PR 6) ([#216](https://github.com/jaapstronks/deckyard/issues/216)) ([e6704b6](https://github.com/jaapstronks/deckyard/commit/e6704b69c83e4f9ea84cda5e8cc66c1152c3a911))
* **editor:** "Settings" chip on images opens the inspector to their section ([#173](https://github.com/jaapstronks/deckyard/issues/173)) ([beeac1f](https://github.com/jaapstronks/deckyard/commit/beeac1f4b2bad278940520828ca168bb3b5fcb88))
* **editor:** clickable empty image slots - add a first image from the slide ([#24](https://github.com/jaapstronks/deckyard/issues/24)) ([03a0ac0](https://github.com/jaapstronks/deckyard/commit/03a0ac0ea30bd6f65bc2151639c8c8d2278d7d7a))
* **editor:** comments-pane krijgt scope-switch, filters worden één dropdown ([4a870e4](https://github.com/jaapstronks/deckyard/commit/4a870e4f53129678f028f8ce70617978b14d2938))
* **editor:** Cover/Contain fit toggle on images (wysiwyg) ([#172](https://github.com/jaapstronks/deckyard/issues/172)) ([42cf3b3](https://github.com/jaapstronks/deckyard/commit/42cf3b34a8e347f7e2d8093170244a03634e32ad))
* **editor:** drag & drop image files onto empty canvas placeholders ([cac98c4](https://github.com/jaapstronks/deckyard/commit/cac98c4621c35e38dbbdbf4de389f7dd54268de0))
* **editor:** drag & drop image files onto empty canvas placeholders ([a1ebe4d](https://github.com/jaapstronks/deckyard/commit/a1ebe4d16dba3494a3ce04c5d346095938dd6e8e))
* **editor:** draggable focal point on cropped images ([#171](https://github.com/jaapstronks/deckyard/issues/171)) ([39525eb](https://github.com/jaapstronks/deckyard/commit/39525eb1f8f308a3bc8b9a8335fd912796605dff))
* **editor:** finish selection-aware inspector — image-text per-image focus + content-columns element tab ([55a4c22](https://github.com/jaapstronks/deckyard/commit/55a4c2221d6cb53f364742d11e7a2be09a429122))
* **editor:** finish selection-aware inspector (image-text focus + content-columns element tab) ([2b3a730](https://github.com/jaapstronks/deckyard/commit/2b3a7307e46efb832681593cc5f46d3407757d61))
* **editor:** flag empty required fields in the form, not just on save ([00d78fc](https://github.com/jaapstronks/deckyard/commit/00d78fcdaf75ee19eb63711ef7face615cca5882))
* **editor:** focal point + fit on per-item images (gallery, team-cards, content-columns) ([#176](https://github.com/jaapstronks/deckyard/issues/176)) ([eb55c2e](https://github.com/jaapstronks/deckyard/commit/eb55c2ef6e1181446547c46dc7c67979f6ba8e0b))
* **editor:** icon-cards krijgen een inline icon-picker op de canvas ([63239d8](https://github.com/jaapstronks/deckyard/commit/63239d82e312f9c6d98eb0dba77c59183786bd9e))
* **editor:** images single-source in the inspector (retire pill/chip/popover) ([ef4dd9b](https://github.com/jaapstronks/deckyard/commit/ef4dd9be6d870b18ca8806afbd55f9de39d45767))
* **editor:** inline card reorder via overlay grip handles ([#23](https://github.com/jaapstronks/deckyard/issues/23)) ([d26ef3a](https://github.com/jaapstronks/deckyard/commit/d26ef3a71a844e1b3d5ba06f9b0ec445efb7c470))
* **editor:** inspector leidt met settings, grote per-type blokken inklapbaar ([d280a63](https://github.com/jaapstronks/deckyard/commit/d280a6346139b161319a51ab34984fcd012e555e))
* **editor:** keyboard-operable focal point (arrow keys + Home) ([d44f4eb](https://github.com/jaapstronks/deckyard/commit/d44f4ebe74a12a64d07f8f19b5d3a3d12bf959c5))
* **editor:** keyboard-operable focal point (arrow keys + Home) ([5cc226b](https://github.com/jaapstronks/deckyard/commit/5cc226bbb483a5b2e4c399a2f31d06a5df083b8b))
* **editor:** loading skeleton + faster deck open ([#19](https://github.com/jaapstronks/deckyard/issues/19)) ([7bb3e82](https://github.com/jaapstronks/deckyard/commit/7bb3e82a62bba9c83d9e6e781b08d909773bec0f))
* **editor:** notes under the slide, discoverable comment placement ([#64](https://github.com/jaapstronks/deckyard/issues/64)) ([402a169](https://github.com/jaapstronks/deckyard/commit/402a16923084e49eae108f9d5bc9f8053a698a2e))
* **editor:** Option A — full-width slide bar with labeled Inspector/Comments openers ([#149](https://github.com/jaapstronks/deckyard/issues/149)) ([72d014d](https://github.com/jaapstronks/deckyard/commit/72d014de7273fdf35b3d7936c66cc18fc5d1aa23))
* **editor:** presenter notes worden de derde inspector-pane ([fc0e872](https://github.com/jaapstronks/deckyard/commit/fc0e872d94a1bc8862bb3a5e2986ae6df1f552f0))
* **editor:** reflect the selected slide in the URL (?slideId=) ([726fd7f](https://github.com/jaapstronks/deckyard/commit/726fd7fc8d1090598b983bbb12662205a8ca2c44))
* **editor:** retire the 3x3 cover-focus grid from the inspector ([aa9c3e2](https://github.com/jaapstronks/deckyard/commit/aa9c3e27b1f3d64921cf58dc1b4fc280d630cdf9))
* **editor:** retire the 3x3 cover-focus grid from the inspector ([4d6c2f8](https://github.com/jaapstronks/deckyard/commit/4d6c2f8539d46dec8e98ba94ec8f4144e250a0e4))
* **editor:** selection-aware inspector with [This element | Slide] tabs ([#175](https://github.com/jaapstronks/deckyard/issues/175)) ([0868d2f](https://github.com/jaapstronks/deckyard/commit/0868d2f269b0f3ee5ad6c2a0de28e0035d375130))
* **editor:** show personal + team slides in insert-slide library strip ([008b1b9](https://github.com/jaapstronks/deckyard/commit/008b1b9407cb14de13dd56af091e1ad57b9422fa))
* **editor:** topbar in zones, gelabelde pane-switcher, slide-toolbar boven de canvas ([18f9c87](https://github.com/jaapstronks/deckyard/commit/18f9c87357843182fc644275adde15d1f1ad0474))
* **editor:** topbar wordt deck-only, pane-tabs verhuizen naar de slide-toolbar ([a4da34b](https://github.com/jaapstronks/deckyard/commit/a4da34b20e6a1cc61bab95ce276f4ecb9cc78321))
* **editor:** unified Background section + logo-wall 30-cap and colour ([#20](https://github.com/jaapstronks/deckyard/issues/20)) ([14a5314](https://github.com/jaapstronks/deckyard/commit/14a5314bee89625568eebe008503c5f21e9a03f0))
* **editor:** unify Share into one tabbed dialog; polish Export rows ([#164](https://github.com/jaapstronks/deckyard/issues/164)) ([27db530](https://github.com/jaapstronks/deckyard/commit/27db53037e92e1ce82c8731609dd7daa7787db62))
* **export:** compress images before embedding in server-side PDF ([f4bcd5d](https://github.com/jaapstronks/deckyard/commit/f4bcd5d37858edfb5c83a060575a682be3ad1549))
* **export:** unified export modal with colour-coded formats and one PDF entry ([#131](https://github.com/jaapstronks/deckyard/issues/131)) ([32917c9](https://github.com/jaapstronks/deckyard/commit/32917c9dc2cb42eb8ab8e34eb84222d1fd2a40ad))
* **follow:** collapsible Q&A so the slide fills a landscape phone ([#264](https://github.com/jaapstronks/deckyard/issues/264)) ([67953aa](https://github.com/jaapstronks/deckyard/commit/67953aafb03fdfd354b100c786a7827ea8d16819))
* **home:** building-blocks shelf replaces the theme-picker create zone ([#78](https://github.com/jaapstronks/deckyard/issues/78)) ([1a18ad0](https://github.com/jaapstronks/deckyard/commit/1a18ad03ddf9ca4265203b48fb8fc9c2b582d60f))
* **home:** coherent, content-first dashboard layout ([#63](https://github.com/jaapstronks/deckyard/issues/63)) ([f5d4fd1](https://github.com/jaapstronks/deckyard/commit/f5d4fd15b1f96acaeb92fbda4dbde1c637244446))
* **home:** per-user reuse tracking + "New to you" badge on the blocks shelf ([#81](https://github.com/jaapstronks/deckyard/issues/81)) ([d2b34fa](https://github.com/jaapstronks/deckyard/commit/d2b34fa57ce8e08f5ce00e2d0f7beb2e30092266))
* **home:** show comment text in the from-others rail; drop Popular's 0-count badge ([#80](https://github.com/jaapstronks/deckyard/issues/80)) ([3a15ee4](https://github.com/jaapstronks/deckyard/commit/3a15ee4714e7245c17f2821f3bc40bad976626ee))
* **home:** single /api/home aggregation replacing the client fan-out ([#83](https://github.com/jaapstronks/deckyard/issues/83)) ([75d9c11](https://github.com/jaapstronks/deckyard/commit/75d9c119e0af2f6ced006731e3eac38827db1e87))
* **home:** two-column canvas with a from-others activity rail ([#77](https://github.com/jaapstronks/deckyard/issues/77)) ([2b234fa](https://github.com/jaapstronks/deckyard/commit/2b234fa63c2be66ee138f3dbeea680694e218f64))
* **i18n:** honor ?lang=/?locale= URL param for initial UI locale ([#317](https://github.com/jaapstronks/deckyard/issues/317)) ([b94793c](https://github.com/jaapstronks/deckyard/commit/b94793cbfc46725043d6d56668327ed636d79b3c))
* **image-blocks:** justified rows for imageAspect: original ([#59](https://github.com/jaapstronks/deckyard/issues/59)) ([f61299b](https://github.com/jaapstronks/deckyard/commit/f61299b04eb639510e01337380bfccef54686947))
* **image-slide:** split conflated layout into ImageRef fit + bleed (datamodel step 3) ([ce57bdd](https://github.com/jaapstronks/deckyard/commit/ce57bdd145671fc2399ea0b07da99e42720d2aba))
* **image-slide:** split layout into ImageRef fit + bleed (datamodel step 3) ([940308c](https://github.com/jaapstronks/deckyard/commit/940308c235ee4304e54b53b9b0bd1fcfef9d3d6c))
* **image-text:** datamodel step 2 - fold focus + alt into the canonical ImageRef ([#182](https://github.com/jaapstronks/deckyard/issues/182) follow-up) ([#183](https://github.com/jaapstronks/deckyard/issues/183)) ([a12abb8](https://github.com/jaapstronks/deckyard/commit/a12abb86a5e4fe836baf9746ebf356786a4b8179))
* **image-text:** fit becomes an ImageRef property (datamodel step 2b) ([3d3b667](https://github.com/jaapstronks/deckyard/commit/3d3b667e7ecc3d42368547afed57dd504581d93d))
* **image-text:** layout-catalogus fase 1 - breedtereeks (1/3-2/3), hoekbeeld, layout-switcher ([bf9fdf5](https://github.com/jaapstronks/deckyard/commit/bf9fdf523d5aff28935896c77b8a242974d0711f))
* **image-text:** layout-catalogus fase 1 - breedtereeks, hoekbeeld, layout-switcher ([d3de142](https://github.com/jaapstronks/deckyard/commit/d3de142885202597ab10965e36342678b803cbd5))
* **image-text:** layout-catalogus fase 2 - beeldrijen, duo en de images[]-migratie ([c75ba88](https://github.com/jaapstronks/deckyard/commit/c75ba886d69b5cb1a45f59135859f0368483a5f5))
* **image-text:** layout-catalogus fase 2 - beeldrijen, duo en de images[]-migratie ([a1e4593](https://github.com/jaapstronks/deckyard/commit/a1e45939c99306db0629ed41a2d9e3bb07783de3))
* **image-text:** layout-catalogus fase 3 - cross-type tegels, spiegel-toggle en polish ([1d8813a](https://github.com/jaapstronks/deckyard/commit/1d8813a883bb46aa58883444c17bcbe7001ce988))
* **image-text:** layout-catalogus fase 3 - cross-type tegels, spiegel-toggle en polish ([bb5de58](https://github.com/jaapstronks/deckyard/commit/bb5de5889d000b67c5b4953a5a04372bff1d5772))
* **image-text:** optionele twee tekstkolommen bij beeldrij en duo ([2824349](https://github.com/jaapstronks/deckyard/commit/2824349424329804cf99f9ab89d9ea2e4a49eb92))
* **image-text:** optionele twee tekstkolommen bij beeldrij en duo ([35ae672](https://github.com/jaapstronks/deckyard/commit/35ae672ffa98b0f35692e55bce7edf678d3942d1))
* **image-text:** unify fit CSS + move fit onto the ImageRef (datamodel step 2b) ([45b0c0b](https://github.com/jaapstronks/deckyard/commit/45b0c0b0e0ad626cd0a46d1552f2e9710a4b5c09))
* **inline-edit:** block-level text alignment & colour ('This text' tab) ([d9be868](https://github.com/jaapstronks/deckyard/commit/d9be86876d5865380288b8f9dd2ac9b23071aa34))
* **inline-edit:** block-level text alignment & colour ('This text' tab) ([5e7f116](https://github.com/jaapstronks/deckyard/commit/5e7f116cb63ab6e87671c6ea436e2906b364eb2b))
* **inline-edit:** edit markdown fields in place on the canvas (editing-surfaces text phase 1) ([b4e673e](https://github.com/jaapstronks/deckyard/commit/b4e673e34ce106d51fb191a8f3f8f80815a5d6dc))
* **inline-edit:** floating selection toolbar for rich edits ([c9b9560](https://github.com/jaapstronks/deckyard/commit/c9b95607e75d14c949021884b0530e9191da2b09))
* **inline-edit:** floating selection toolbar for rich edits (editing-surfaces text, step 2) ([113900f](https://github.com/jaapstronks/deckyard/commit/113900f98ba651e1857d09188f61dc0830d337e3))
* **inline-edit:** image-picker parity for logo-wall, image-blocks, quote ([#148](https://github.com/jaapstronks/deckyard/issues/148)) ([adfe3b2](https://github.com/jaapstronks/deckyard/commit/adfe3b275a84cd8c1fb28d6e1c0347ba0bd67861))
* **inline-edit:** text-size scale (S/M/L) on the 'This text' tab ([#194](https://github.com/jaapstronks/deckyard/issues/194)) ([2f52f83](https://github.com/jaapstronks/deckyard/commit/2f52f83eb631d2036467f7e36b9bc5c1a850f5af))
* **inline-edit:** theme text swatches on the 'This text' colour control ([#199](https://github.com/jaapstronks/deckyard/issues/199)) ([4f499cd](https://github.com/jaapstronks/deckyard/commit/4f499cd22cf430fdf15484991788016bffd70b7f))
* **inspector:** enforce the element/slide split for image-text and image-slide ([e31d2a4](https://github.com/jaapstronks/deckyard/commit/e31d2a4e86f05cd949fba76551ecfa3f8cdae5fd))
* **inspector:** honest accessibility status chip + collapsible/flat rule ([#200](https://github.com/jaapstronks/deckyard/issues/200)) ([a6f025d](https://github.com/jaapstronks/deckyard/commit/a6f025d3be7069caa9b4998bb7975c8f2e7ba22a))
* **install:** agent-native install flow + non-interactive setup flags ([#284](https://github.com/jaapstronks/deckyard/issues/284)) ([c248d14](https://github.com/jaapstronks/deckyard/commit/c248d14579e60d9993de5e2ffd7c0299907e7644))
* **install:** one-command installer + interactive .env setup wizard ([#281](https://github.com/jaapstronks/deckyard/issues/281)) ([2ad0a07](https://github.com/jaapstronks/deckyard/commit/2ad0a077c614849e596e159a08783ac3f1bdc4be))
* **mcp:** read comments across decks (list_comments, list_recent_comments) ([#5](https://github.com/jaapstronks/deckyard/issues/5)) ([4e04c86](https://github.com/jaapstronks/deckyard/commit/4e04c86fd7dccace81c550a9a08311a57e78346f))
* **nav:** consolidate 9 sidebar items to 6 with a unified Presentations view ([#79](https://github.com/jaapstronks/deckyard/issues/79)) ([328e612](https://github.com/jaapstronks/deckyard/commit/328e612701550be93bb7e9166c7616a72b98e569))
* **notifications:** bundled "someone worked on your deck" notification ([#106](https://github.com/jaapstronks/deckyard/issues/106)) ([1108d32](https://github.com/jaapstronks/deckyard/commit/1108d32a0fa9b670df6875de312f3de3d38a81ed))
* **notifications:** events-inbox + auto-archive bij eigen reply (fase 5) ([c16886a](https://github.com/jaapstronks/deckyard/commit/c16886a3949ee78c6582b1f401a7783c3fff5dfb))
* **notifications:** events-inbox met archiveren, filters en auto-archive bij eigen reply ([8b4608a](https://github.com/jaapstronks/deckyard/commit/8b4608a6094b2393c78567b9e38d8b810fdf1c78))
* **pdf:** video slides export as 'watch online' placeholder ([#104](https://github.com/jaapstronks/deckyard/issues/104)) ([24cf8de](https://github.com/jaapstronks/deckyard/commit/24cf8dec227b6b90cc9a680db67ca8bab8bcf4e0))
* **picker:** schematic slide-type view + shared schematic renderer ([#134](https://github.com/jaapstronks/deckyard/issues/134)) ([44156bb](https://github.com/jaapstronks/deckyard/commit/44156bb86cfff4e4ff694708ca58913411fbaddd))
* **quote-slide:** canvas add/remove for 2nd/3rd quote + content-aware sizing ([#206](https://github.com/jaapstronks/deckyard/issues/206)) ([0a75f15](https://github.com/jaapstronks/deckyard/commit/0a75f15e4b908f7933fa3fe75b31130149b62773))
* **quote-slide:** edit-mode fixes, centre-align block, 2 portraits on extras ([#208](https://github.com/jaapstronks/deckyard/issues/208)) ([0e9232a](https://github.com/jaapstronks/deckyard/commit/0e9232ab533178f3de5e56b151eb47e0eb4ffc0b))
* **quote:** optional round portrait photos (1-2) next to the attribution ([#26](https://github.com/jaapstronks/deckyard/issues/26)) ([c83dc8a](https://github.com/jaapstronks/deckyard/commit/c83dc8a203c28ed9fbd8257fc974e13803fff084))
* **quote:** support up to 3 quotes with alternating alignment ([03fbbd1](https://github.com/jaapstronks/deckyard/commit/03fbbd147f6f2024d6d5452bd3403c2fce9e97d5))
* real-time collaboration — presence + live CRDT edits (ADR 001) ([#12](https://github.com/jaapstronks/deckyard/issues/12)) ([1c2860a](https://github.com/jaapstronks/deckyard/commit/1c2860a602207b51a22e5f45b0d1f54e4d790e1e))
* **sandbox:** example decks + focused Home, conditional ImageKit source ([4c265f4](https://github.com/jaapstronks/deckyard/commit/4c265f42c21c347ada63880245cdc1dc8238a30f))
* **sandbox:** explain agent-native instead of a dead 'connect an agent' CTA ([65101ce](https://github.com/jaapstronks/deckyard/commit/65101ceb617589b4e24a2b0524cbf114d5e3d0fd))
* **sandbox:** grey out irrelevant settings (export, notifications, digest) ([ea85c20](https://github.com/jaapstronks/deckyard/commit/ea85c20d951e0fa4e068f99eb7a082bbbbb313f4))
* **sandbox:** library explainer page + theme-picker production hint ([c5897ef](https://github.com/jaapstronks/deckyard/commit/c5897ef95a38f2c1ed948abdea3c52b27f3031db))
* **sandbox:** public-playground guards (publish off, banner, stock media) ([#290](https://github.com/jaapstronks/deckyard/issues/290)) ([ba4f3a9](https://github.com/jaapstronks/deckyard/commit/ba4f3a91e87985449dbca1b7da0bc72aab03bc4e))
* **sandbox:** sample media + logos in the image library, greyed source hint ([742ac4e](https://github.com/jaapstronks/deckyard/commit/742ac4e65562a976f8f9370d80984ee06645dcd6))
* **security:** fail closed on multi-workspace over a non-org-isolating backend ([#286](https://github.com/jaapstronks/deckyard/issues/286)) ([04c711e](https://github.com/jaapstronks/deckyard/commit/04c711ec0183492ea1e44d9eb5d9fe3d60965769))
* **self-install:** UX round 3 (cleaner Home, agent onboarding, MCP id alias, quiet locks) ([#291](https://github.com/jaapstronks/deckyard/issues/291)) ([8343ccd](https://github.com/jaapstronks/deckyard/commit/8343ccd38ebe8dc01fd94e1f360673cd7e28c772))
* **settings:** redesign the settings page as a real settings UI ([#147](https://github.com/jaapstronks/deckyard/issues/147)) ([2432f35](https://github.com/jaapstronks/deckyard/commit/2432f3532acba8d53c35f615999fbfd96f3fcd1f))
* **slide-types:** archive split-partner-title-slide ([#197](https://github.com/jaapstronks/deckyard/issues/197)) ([e5f78b8](https://github.com/jaapstronks/deckyard/commit/e5f78b80a12813f48b842905644f5d10f1952b6d))
* **slide-types:** count-aware semantic projection + url field type (2a substrate) ([#254](https://github.com/jaapstronks/deckyard/issues/254)) ([c2b6868](https://github.com/jaapstronks/deckyard/commit/c2b68681947c976a1f9dcd32210d279603ea930f))
* **slide-types:** drag-to-reorder custom types in settings ([4467c85](https://github.com/jaapstronks/deckyard/commit/4467c854e7089dc81038dfef14edb746f0197b2c))
* **slide-types:** full template syntax reference in the type editor ([86e6b0c](https://github.com/jaapstronks/deckyard/commit/86e6b0c193acb877de5dc090f7f1fa76cacd0b46))
* **slide-types:** import/export custom slide-type definitions ([#124](https://github.com/jaapstronks/deckyard/issues/124)) ([77d034b](https://github.com/jaapstronks/deckyard/commit/77d034bfa46a39cd60a55d9a82b9b93bf8348646))
* **slide-types:** migrate text-blocks to the nested rows model + relation-aware projection (PR B) ([#257](https://github.com/jaapstronks/deckyard/issues/257)) ([99946ae](https://github.com/jaapstronks/deckyard/commit/99946ae80783a11ebeca4625f8cccf08ea650ce9))
* **slide-types:** park lead-capture pending cookie-consent wiring ([#318](https://github.com/jaapstronks/deckyard/issues/318)) ([21b0ced](https://github.com/jaapstronks/deckyard/commit/21b0ced554a40dd7daa42db49226da6ff11ea8c5))
* **slide-types:** roll out text-role vocabulary, retire quote hardcode (PR 2) ([#226](https://github.com/jaapstronks/deckyard/issues/226)) ([7b5d2c6](https://github.com/jaapstronks/deckyard/commit/7b5d2c660af307b70066a6dc6353e6c5a7fe4596))
* **slide-types:** text-role affordance model, kill centered-bullet bug (PR 1) ([#225](https://github.com/jaapstronks/deckyard/issues/225)) ([f615cf0](https://github.com/jaapstronks/deckyard/commit/f615cf0be02a6baca8dfab4bdd4e80f6df6c248b))
* **slides:** layout setting + optional subheading on section title slide ([53e5f58](https://github.com/jaapstronks/deckyard/commit/53e5f58daea20e780606e12adf359a6eb7d3c268))
* **theme:** edit surfaces, heading treatment and locks in the theme editor ([#136](https://github.com/jaapstronks/deckyard/issues/136)) ([a2f19c4](https://github.com/jaapstronks/deckyard/commit/a2f19c47f760c90a4d5982a49dcd48f9ea864a1a))
* **theme:** enforce override locks at edit- and render-time ([#130](https://github.com/jaapstronks/deckyard/issues/130)) ([a529292](https://github.com/jaapstronks/deckyard/commit/a5292928d7d00a0826f42083363adda8d3b62e5d))
* **theme:** name background options in the theme editor ([#141](https://github.com/jaapstronks/deckyard/issues/141)) ([c99454e](https://github.com/jaapstronks/deckyard/commit/c99454e931f09a5abe4bccdfd28656b55319dab7))
* **theme:** name the two built-in backgrounds ([#142](https://github.com/jaapstronks/deckyard/issues/142)) ([a5dc830](https://github.com/jaapstronks/deckyard/commit/a5dc830e4af568630a93d6376f9e6a1f6c1c8c90))
* **theme:** preview real slides in the theme editor ([#133](https://github.com/jaapstronks/deckyard/issues/133)) ([26824e5](https://github.com/jaapstronks/deckyard/commit/26824e578cb22c5b69292021e2d60b6f68156555))
* **themes:** replace sandbox base themes with sharp archetype set ([#152](https://github.com/jaapstronks/deckyard/issues/152)) ([778cfbd](https://github.com/jaapstronks/deckyard/commit/778cfbd5372fe8eb662aa3574dbb879b2154a088))
* **theme:** store a rich config on database themes ([#120](https://github.com/jaapstronks/deckyard/issues/120)) ([c69bb6e](https://github.com/jaapstronks/deckyard/commit/c69bb6e5d9b97c852d103634e9723ca4e05bf2a4))
* **theme:** the theme owns its background presets ([#119](https://github.com/jaapstronks/deckyard/issues/119)) ([7355401](https://github.com/jaapstronks/deckyard/commit/7355401a26cf29dc0d62f3d9d4318fcbe64fd056))
* **theme:** upload background images to a theme from the editor ([#137](https://github.com/jaapstronks/deckyard/issues/137)) ([553afb7](https://github.com/jaapstronks/deckyard/commit/553afb7dcbf2e6248681e5680edd81007581ab4b))
* **theme:** wire theme surface tokens into the slide design system ([#129](https://github.com/jaapstronks/deckyard/issues/129)) ([b985c5f](https://github.com/jaapstronks/deckyard/commit/b985c5f1a64976ead7c2fe07f0c3865e77287c9f))
* **title-slide:** theme-driven layout (bottom/center/top) ([f864405](https://github.com/jaapstronks/deckyard/commit/f86440567677f57b4bc2f50de10230b75c95f676))
* **title-slide:** theme-driven layout (bottom/center/top) ([4bd9c63](https://github.com/jaapstronks/deckyard/commit/4bd9c6345461301dff03a443b5d90f868af87c58))
* **title-slide:** title/subtitle/meta field model + subtitle render fix ([349c73c](https://github.com/jaapstronks/deckyard/commit/349c73ca1d200dfe17c6e60798d39512cc4ac5fc))
* **title-slide:** title/subtitle/meta field model + subtitle render fix ([116e036](https://github.com/jaapstronks/deckyard/commit/116e036b1b0a68221dd98747148d7111fa64d5d6))
* **title-slide:** unify background onto shared slideBgImage ([#196](https://github.com/jaapstronks/deckyard/issues/196)) ([228c4c3](https://github.com/jaapstronks/deckyard/commit/228c4c37ca9e2fb33d02d2efbcb2676636d2e382))
* **ui:** Inter as the app-chrome sans, self-hosted with system fallback ([#135](https://github.com/jaapstronks/deckyard/issues/135)) ([b1ee8c8](https://github.com/jaapstronks/deckyard/commit/b1ee8c87d047ca58aeacebc4aecd6c66a2c65d9a))
* **ultrawide:** let a wide screen actually buy width ([#155](https://github.com/jaapstronks/deckyard/issues/155)) ([5b98e84](https://github.com/jaapstronks/deckyard/commit/5b98e8435c4690bd99725bf20894687afda11b8a))
* **wysiwyg:** afbeelding toevoegen/verwijderen als directe intentie (type-wissel text ↔ image-text) ([928de2e](https://github.com/jaapstronks/deckyard/commit/928de2e9401634e1ab4c922ca543f9e6f758d763))


### Fixed

* **ai-catalog:** expose image-grid slide types to the AI ([9bd9b3d](https://github.com/jaapstronks/deckyard/commit/9bd9b3d937ad00b3357e78e71599aa940d4c0218))
* **ai-catalog:** expose image-grid slide types to the AI ([233f416](https://github.com/jaapstronks/deckyard/commit/233f416fa8895d1dfc01dfa7650ada1fc98e07aa))
* **ai-prompts:** stop advertising buildThemeContextSection as overridable ([#203](https://github.com/jaapstronks/deckyard/issues/203)) ([57e8182](https://github.com/jaapstronks/deckyard/commit/57e8182712da261c522ac5818158a38e47b06866))
* **ai:** stop the catalog offering the deprecated content-columns-slide (F6) ([#323](https://github.com/jaapstronks/deckyard/issues/323)) ([f2127f8](https://github.com/jaapstronks/deckyard/commit/f2127f813b997c89a3b3e463062335001efdacfb))
* **analytics:** store slide IDs as text, not uuid ([7f8f833](https://github.com/jaapstronks/deckyard/commit/7f8f833f690e7b63c480f80f63e099413f0ac80e))
* **analytics:** store slide IDs as text, not uuid ([4727739](https://github.com/jaapstronks/deckyard/commit/472773977ada2d10ef5cfe2d501f1c3c1e04d16d))
* **api:** layoutVariants meesturen in /api/slide-types ([867f281](https://github.com/jaapstronks/deckyard/commit/867f2811c6f19a5518d77d8ec82c558d14caa70c))
* **api:** require If-Match for admins too on presentation writes ([#262](https://github.com/jaapstronks/deckyard/issues/262)) ([fc7deeb](https://github.com/jaapstronks/deckyard/commit/fc7deeb3292810979902951ca375a3394b73405f))
* **api:** unify the internal error envelope on a machine-code contract ([#261](https://github.com/jaapstronks/deckyard/issues/261)) ([34daeb0](https://github.com/jaapstronks/deckyard/commit/34daeb05c006cfc6bb22d613115f43282b2eb48c))
* **authz:** per-deck authorization for MCP tools and public API ([#6](https://github.com/jaapstronks/deckyard/issues/6)) ([9a29feb](https://github.com/jaapstronks/deckyard/commit/9a29feb8f1714ab41720b3cdd1eaed4ffce80efc))
* **authz:** stop leaking decks without view access on Home/overviews ([fb78386](https://github.com/jaapstronks/deckyard/commit/fb78386e5c183466761643ac4bc59e73aac0e90d))
* **chart:** route canvas chart click to the Data tab; tighten grid in panel ([d30362d](https://github.com/jaapstronks/deckyard/commit/d30362dbfc6ed54b0c508722994a876199458b2a))
* **collab:** presence label polish + clipping fix + stale slide-dot ([#15](https://github.com/jaapstronks/deckyard/issues/15)) ([f8d3cba](https://github.com/jaapstronks/deckyard/commit/f8d3cba95f469923cc05924401b2eb88589d9213))
* **collab:** review blockers - traversal, custom-html gate, load race, store consistency ([#13](https://github.com/jaapstronks/deckyard/issues/13)) ([6fcb513](https://github.com/jaapstronks/deckyard/commit/6fcb51364b06226f4ef5b859743da8db6b0361e6))
* **comments:** drop href on composer link nodes; document paren-URL limit ([#169](https://github.com/jaapstronks/deckyard/issues/169)) ([ba0bc8b](https://github.com/jaapstronks/deckyard/commit/ba0bc8b74063e5a91d2298085efc7a573ef664f8))
* **comments:** let presentation owner delete any comment on their deck ([#1](https://github.com/jaapstronks/deckyard/issues/1)) ([bee5661](https://github.com/jaapstronks/deckyard/commit/bee56614733518d41690b639aa973bebcad22ad5))
* **comments:** review-fixes op de notificatie-stack ([3c88c00](https://github.com/jaapstronks/deckyard/commit/3c88c000675c28b30ada6c30fb4424658bea8c85))
* **create:** active-tab highlight, optional theme in library, language up top ([#138](https://github.com/jaapstronks/deckyard/issues/138)) ([3ddc54d](https://github.com/jaapstronks/deckyard/commit/3ddc54dcf44cdbcb54faffd6372ca97dbea3ceaf))
* **css:** map analytics dashboard onto --app-* tokens (was undefined --ps-*) ([#316](https://github.com/jaapstronks/deckyard/issues/316)) ([d6e613f](https://github.com/jaapstronks/deckyard/commit/d6e613f5b2ef8b28b0a584192ab2f703319b054a))
* **css:** map auto-advance bar onto --app-* tokens (was undefined --ps-*) ([#314](https://github.com/jaapstronks/deckyard/issues/314)) ([032f5fa](https://github.com/jaapstronks/deckyard/commit/032f5fad21456ab6c06687869c0aebb87137f1e4))
* **css:** use the accent tokens that exist ([#146](https://github.com/jaapstronks/deckyard/issues/146)) ([3f50024](https://github.com/jaapstronks/deckyard/commit/3f50024f7ea803a684b5d033af7e77c81b751b3c))
* **data-model:** stop leaking owner email into public surfaces (move 3, narrow) ([#214](https://github.com/jaapstronks/deckyard/issues/214)) ([5b5b058](https://github.com/jaapstronks/deckyard/commit/5b5b0582d7e29b7eccfdedf002ac6e6548a69124))
* **editor:** clickable comment markers, whole-thread jump, dropdown factory ([#61](https://github.com/jaapstronks/deckyard/issues/61)) ([5945e5e](https://github.com/jaapstronks/deckyard/commit/5945e5ee0de81e18c9287fb2f55a100ab7a2af78))
* **editor:** close two low-frequency edge cases in cards and comments ([6810ccd](https://github.com/jaapstronks/deckyard/commit/6810ccd3a30a7ea2c56b8b25bede170590a7c74e))
* **editor:** grab-bag polish — search-focus, notes close, presence dot, card titles ([#60](https://github.com/jaapstronks/deckyard/issues/60)) ([f686743](https://github.com/jaapstronks/deckyard/commit/f6867439793af85e8080a51ed069c6819a7a6d7b))
* **editor:** keep the slide preview fully in view, no vertical scrollbar ([#66](https://github.com/jaapstronks/deckyard/issues/66)) ([660d8b8](https://github.com/jaapstronks/deckyard/commit/660d8b8511478f5fac7e4763c552632eca26bfe4))
* **editor:** preview-collapse-val weg, icon-cards remove-fix, bredere bulk-modal, hint-regel weg ([7a1560b](https://github.com/jaapstronks/deckyard/commit/7a1560b2d66260219f60e93dd4c09660b7d59cea))
* **editor:** rebuild element tab on image fit change so the cover-only focus grid toggles with the mode ([63b6bcc](https://github.com/jaapstronks/deckyard/commit/63b6bcc101994dd35ba6f1a4809e4d712eab6c96))
* **editor:** reserve "Layout" for the toolbar chip, dedup the naming ([#151](https://github.com/jaapstronks/deckyard/issues/151)) ([425e005](https://github.com/jaapstronks/deckyard/commit/425e005d9567e4e0a58a2274bbf51c9706110e70))
* **editor:** stop insert-row + button flickering on edge hover ([#65](https://github.com/jaapstronks/deckyard/issues/65)) ([bad18d4](https://github.com/jaapstronks/deckyard/commit/bad18d4591ea6cc7489025f799c9e8f39c94ecf5))
* **editor:** unify empty-image placeholders and gate the alt field ([#166](https://github.com/jaapstronks/deckyard/issues/166)) ([c59065a](https://github.com/jaapstronks/deckyard/commit/c59065a1d744a02f0050619683a1c8a84c7590f1))
* **editor:** WYSIWYG card add/remove + per-item affordance reveal + column-major 5-card grid ([#258](https://github.com/jaapstronks/deckyard/issues/258)) ([684ff0a](https://github.com/jaapstronks/deckyard/commit/684ff0adc87c085f92437e079c15cc8fa15fc004))
* **export:** embed local fonts in standalone HTML for offline rendering ([#108](https://github.com/jaapstronks/deckyard/issues/108)) ([60acae3](https://github.com/jaapstronks/deckyard/commit/60acae3f08a2e5dd85959a267c2eb3fb5d5dd1f9))
* **hardening:** prune rate-limit map + weak-config startup warnings ([#117](https://github.com/jaapstronks/deckyard/issues/117)) ([c422e57](https://github.com/jaapstronks/deckyard/commit/c422e570e3f6a803c0cd42a29aa6890d4f54ac2b))
* **i18n:** complete NL/EN coverage and make strings translatable ([#174](https://github.com/jaapstronks/deckyard/issues/174)) ([043cfae](https://github.com/jaapstronks/deckyard/commit/043cfae9bd0f33319c9f0d3d5f3963ea2a6c6729))
* **icon-card-grid:** make the tiles layout fill its grid, drop numbering ([1a98973](https://github.com/jaapstronks/deckyard/commit/1a989734081a6bddcd42e7c580a8a7fd86c00841))
* **icon-card-grid:** tint icons via CSS mask, not &lt;img&gt; currentColor ([#3](https://github.com/jaapstronks/deckyard/issues/3)) ([8639fcc](https://github.com/jaapstronks/deckyard/commit/8639fcc7a63b58d82d6d85c34b75a716d24c15dc))
* **image-text:** per-beeld cover-override wint ook van de multi-contain frame-regel ([f93bce6](https://github.com/jaapstronks/deckyard/commit/f93bce6cfdb513bb862d5255c7abf39a13497d5a))
* **inline-edit:** band-aware muted colour + drop the inverse token (rollout QA) ([#195](https://github.com/jaapstronks/deckyard/issues/195)) ([f3e248c](https://github.com/jaapstronks/deckyard/commit/f3e248c742ce4e9f77bd313505c6bc159ae59460))
* **inline-edit:** de-collide affordance chips across anchors ([#315](https://github.com/jaapstronks/deckyard/issues/315)) ([978296a](https://github.com/jaapstronks/deckyard/commit/978296ad242fa6bd4e1dbe6e4a50936be094c9e0))
* **inline-edit:** don't live-truncate rich edits via textContent ([37290ea](https://github.com/jaapstronks/deckyard/commit/37290eac7464469e7cd0b65141355e5c49c0ebfa))
* **inline-edit:** keep the + Subheading ghost chip off the first body line ([#114](https://github.com/jaapstronks/deckyard/issues/114)) ([faacd48](https://github.com/jaapstronks/deckyard/commit/faacd48457d321ae04e70244c75866aa6aa6a223)), closes [#113](https://github.com/jaapstronks/deckyard/issues/113)
* **inspector:** a11y heading proxy mirrors export's heading fields ([#202](https://github.com/jaapstronks/deckyard/issues/202)) ([f194be3](https://github.com/jaapstronks/deckyard/commit/f194be3346f5ffcfeac0a008da0390c015351c15))
* **inspector:** per-type coverage audit — no config field is bulk-only ([#192](https://github.com/jaapstronks/deckyard/issues/192)) ([c48ac43](https://github.com/jaapstronks/deckyard/commit/c48ac435d00733a65f1e601b0ed0249adc1ed035))
* **inspector:** surface video source and embed URL in the inspector ([098ab6e](https://github.com/jaapstronks/deckyard/commit/098ab6ea91db0d730667b85d3b553e53774800dc))
* **inspector:** surface video source and embed URL in the inspector ([0f33b2e](https://github.com/jaapstronks/deckyard/commit/0f33b2e36befa5e544673a5966f8fecd31fa3cdb))
* **install:** make the default file-storage install actually usable end-to-end ([#285](https://github.com/jaapstronks/deckyard/issues/285)) ([7a37b97](https://github.com/jaapstronks/deckyard/commit/7a37b97437ab619ab0d9cff3d853bf53c592183a))
* **layout-switcher:** set van cross-type tegels na conversie echt toepassen ([a718862](https://github.com/jaapstronks/deckyard/commit/a7188627299b9c9ab46b42c3398e60f82433ded5))
* **list:** stop the deck-card menu leaking a document click listener (F7) ([#322](https://github.com/jaapstronks/deckyard/issues/322)) ([d5e83da](https://github.com/jaapstronks/deckyard/commit/d5e83da8d688d4ca1e26e09268a87a837ddad24e))
* **llm:** stop sending temperature to OpenAI models that reject it ([#85](https://github.com/jaapstronks/deckyard/issues/85)) ([e712222](https://github.com/jaapstronks/deckyard/commit/e7122223aaf200110c8f6cbefcb76d066acf49db))
* **markdown:** stop infinite loop on unsupported heading lines (# / ###) ([2f6356c](https://github.com/jaapstronks/deckyard/commit/2f6356cf25453db9d67783e0ac77ba2e0d3791ba))
* **mcp:** pass acting owner to updatePresentation so author-locked slides stay editable for the author ([#30](https://github.com/jaapstronks/deckyard/issues/30)) ([91d714d](https://github.com/jaapstronks/deckyard/commit/91d714d9b5a6bd84478b05b8c28d2497339cb260))
* **mobile:** shorten the long-press compat-click guard to 350ms ([#158](https://github.com/jaapstronks/deckyard/issues/158)) ([3acdf6a](https://github.com/jaapstronks/deckyard/commit/3acdf6aba467f10a4dce8e07d9d5ef82e99bca19))
* **new-deck:** put the deck's own name on the opening title slide ([#112](https://github.com/jaapstronks/deckyard/issues/112)) ([0c94758](https://github.com/jaapstronks/deckyard/commit/0c947582fb2f9c878e7ce167a3eeeaf3f14bdeee))
* **notifications:** give the bell dropdown a real row design ([#111](https://github.com/jaapstronks/deckyard/issues/111)) ([6c0dafb](https://github.com/jaapstronks/deckyard/commit/6c0dafb8e4576c45f21684dde4fdd5ee18b8728d))
* **notifications:** guard fire-and-forget comment email against unhandled rejection ([#328](https://github.com/jaapstronks/deckyard/issues/328)) ([d0d5166](https://github.com/jaapstronks/deckyard/commit/d0d5166e4a66e167d0711d93584a606d10df63c4))
* **partner-split:** readable subheading, and no hardcoded demo photo ([#126](https://github.com/jaapstronks/deckyard/issues/126)) ([34a742a](https://github.com/jaapstronks/deckyard/commit/34a742a035ad92f9151264ad38656716a510800e))
* **pdf-export:** configurable timeout for server-rendered PDF ([#4](https://github.com/jaapstronks/deckyard/issues/4)) ([c389b9d](https://github.com/jaapstronks/deckyard/commit/c389b9db48f4b56f8c23002038a43b4dcd7dcee3))
* **picker:** make "Content columns" the explicit two-column choice ([#143](https://github.com/jaapstronks/deckyard/issues/143)) ([c116af8](https://github.com/jaapstronks/deckyard/commit/c116af821843b012e50bc9648ced1e9f0d871202))
* **picker:** polish add-slide schematics ([#140](https://github.com/jaapstronks/deckyard/issues/140)) ([12ada28](https://github.com/jaapstronks/deckyard/commit/12ada28a9941e3dae924efbb67f8245e38ae254c))
* **quote:** don't render an empty portrait circle - portraits are fully optional ([#28](https://github.com/jaapstronks/deckyard/issues/28)) ([e4844e2](https://github.com/jaapstronks/deckyard/commit/e4844e20cb8abc4a04202bdf1384131bf2cea25d))
* **rate-limit:** await allowRequest so the limiter trips under Redis ([#229](https://github.com/jaapstronks/deckyard/issues/229)) ([5cd280a](https://github.com/jaapstronks/deckyard/commit/5cd280a2fb27f7d44d5299bcad2d3c0f52fc4de8))
* **sandbox:** fill theme picker, drop library/AI, breathe under topbar ([#293](https://github.com/jaapstronks/deckyard/issues/293)) ([8ae9adc](https://github.com/jaapstronks/deckyard/commit/8ae9adc54bd54eb48901531ae10475699b8294b1))
* **sandbox:** keep the examples shelf on Home after the first deck ([83b857d](https://github.com/jaapstronks/deckyard/commit/83b857d2170e3ed567ec70b96154b08c78a2418d))
* **save:** stale-tab follow-ups - wake-up refresh, volgorde-behoud en merge-audit ([5a13125](https://github.com/jaapstronks/deckyard/commit/5a13125ff80785e448732a2d6c871b6ece24518f))
* **save:** staleness-cap + per-slide conflictdetectie op de slide-level merge ([8951677](https://github.com/jaapstronks/deckyard/commit/895167778bdd2c3ab750f366411a3d0161a00217))
* **save:** staleness-cap + per-slide conflictdetectie op de slide-level merge ([d9f1b64](https://github.com/jaapstronks/deckyard/commit/d9f1b645bd873fc0e209fedf0130c03afc863735))
* **security:** cap public SSE connections (MH3) + clear prod-tree advisories (M4) (cluster 5) ([#240](https://github.com/jaapstronks/deckyard/issues/240)) ([a465958](https://github.com/jaapstronks/deckyard/commit/a465958091134f2ece3eecdf3ddc49ee880ce481))
* **security:** cap publish/follow-codes body + CSRF-check sandbox cookie ([#123](https://github.com/jaapstronks/deckyard/issues/123)) ([043cab2](https://github.com/jaapstronks/deckyard/commit/043cab21109b90176c7b3af3b95a76db602ba761))
* **security:** close file-read + IDOR holes in export/api-keys/jobs (cluster 1) ([#231](https://github.com/jaapstronks/deckyard/issues/231)) ([1c0e088](https://github.com/jaapstronks/deckyard/commit/1c0e088f05c409052ce596f7c8bd2f96c01ea7d1))
* **security:** LOW-batch hardening — SSRF, CSS filter, error/log leaks (cluster 7, L2/L4/L5/L6/L7/L8) ([#248](https://github.com/jaapstronks/deckyard/issues/248)) ([2655cab](https://github.com/jaapstronks/deckyard/commit/2655cab2509ee9afbe5f9d16ac230334237f2a35))
* **security:** per-resource authz on present-sessions + csv-url SSRF + share-link IDOR (cluster 4, H4/MH1/MH2) ([#235](https://github.com/jaapstronks/deckyard/issues/235)) ([70807ed](https://github.com/jaapstronks/deckyard/commit/70807ed9002af258f3a5c592099cf47afbb34e8d))
* **security:** stop stack-trace leaks + add framing/security headers (cluster 3) ([#233](https://github.com/jaapstronks/deckyard/issues/233)) ([ddbd1a3](https://github.com/jaapstronks/deckyard/commit/ddbd1a345cd78706786020ccd51842c088905efb))
* **security:** trust rightmost XFF hop + CSPRNG follow codes (cluster 6, M2/M3) ([#246](https://github.com/jaapstronks/deckyard/issues/246)) ([ce87a8f](https://github.com/jaapstronks/deckyard/commit/ce87a8f73f3c03bde2bdaad940a0937ec665d060))
* **security:** versioned scrypt cost + AUTH_SECRET boot floor (cluster 8, L1/L3) ([#250](https://github.com/jaapstronks/deckyard/issues/250)) ([285c9c5](https://github.com/jaapstronks/deckyard/commit/285c9c5db7fd7664e511126fb756d8d9bc705836))
* **server:** guard fire-and-forget email/notify tasks against unhandled rejection (F8) ([#321](https://github.com/jaapstronks/deckyard/issues/321)) ([75ea614](https://github.com/jaapstronks/deckyard/commit/75ea614cda8ebc9e899b0bc7966ab6945d7eefb1))
* **settings:** hide Fonts/Slide Types panels when leaving their tab ([#150](https://github.com/jaapstronks/deckyard/issues/150)) ([a87e370](https://github.com/jaapstronks/deckyard/commit/a87e370d568d5cae8af9b4232d60a1a11ba3d754))
* **share:** guard presenter-control link, inline created link, drop dead edit perm ([#110](https://github.com/jaapstronks/deckyard/issues/110)) ([1ef7104](https://github.com/jaapstronks/deckyard/commit/1ef7104eec92597fdf247f0c16053ffc43b7ce0c))
* **share:** persist isViewOnly on Postgres so workspace pills survive reload ([#165](https://github.com/jaapstronks/deckyard/issues/165)) ([8da7b6a](https://github.com/jaapstronks/deckyard/commit/8da7b6a08e1c761e54066cddf32f099da74b8725))
* **slide-library:** persist i18n per-language content on both backends ([#107](https://github.com/jaapstronks/deckyard/issues/107)) ([7466e94](https://github.com/jaapstronks/deckyard/commit/7466e94922981d2405d9585cbae1b857d69e7877))
* **slides:** background-aware link colour token for slide-body links ([#222](https://github.com/jaapstronks/deckyard/issues/222)) ([4fd1ae9](https://github.com/jaapstronks/deckyard/commit/4fd1ae9d557e15d78c2ffb8e88acbdfe4a6905f1))
* **slides:** use shadow tokens so print drops elevation (no grey blocks) ([#230](https://github.com/jaapstronks/deckyard/issues/230)) ([636f5e7](https://github.com/jaapstronks/deckyard/commit/636f5e7082969172e64f4adceb3d52eb3fdf56fa))
* **storage:** route version history through the storage adapter + import migration ([#237](https://github.com/jaapstronks/deckyard/issues/237)) ([df7c5c8](https://github.com/jaapstronks/deckyard/commit/df7c5c8a9ff6c905eb270e3906c37b19a79770f0))
* **theme-editor:** keep Save reachable, and stop shadowing it ([#139](https://github.com/jaapstronks/deckyard/issues/139)) ([d52fe2a](https://github.com/jaapstronks/deckyard/commit/d52fe2ad43b625f447cb86d71304b84e741cb026))
* **theme:** let /change-theme switch the theme via a gated escape hatch ([#236](https://github.com/jaapstronks/deckyard/issues/236)) ([5f03a8e](https://github.com/jaapstronks/deckyard/commit/5f03a8eb9bdba18ac7a38f19c4be7fb82c60d863))
* **theme:** load database themes in the client, and invalidate on save ([#132](https://github.com/jaapstronks/deckyard/issues/132)) ([845445f](https://github.com/jaapstronks/deckyard/commit/845445f62278d682576afe1144caa72abd28004c))
* **theme:** one shared normalizeTheme, and emit the legacy alias tokens ([#116](https://github.com/jaapstronks/deckyard/issues/116)) ([c5b6c99](https://github.com/jaapstronks/deckyard/commit/c5b6c9959bafef7e3e07b4d1d64ace3dd9fbcb75))
* **theme:** pin accent-contrast token in the config back-compat fixture ([#122](https://github.com/jaapstronks/deckyard/issues/122)) ([43a12f4](https://github.com/jaapstronks/deckyard/commit/43a12f4f511ee06a854956976de41b2f18546dce))
* **theme:** readable quote author/byline on deckyard's dark quote slide ([#16](https://github.com/jaapstronks/deckyard/issues/16)) ([8ee2f7c](https://github.com/jaapstronks/deckyard/commit/8ee2f7cc768593cfc7ea4865721d14ad2ecbb362))
* **timeline:** keep cards readable on every background ([92bc5c1](https://github.com/jaapstronks/deckyard/commit/92bc5c1ff50d01d063c676f257ec289d8d6c136e))
* **timeline:** keep cards readable on every background ([a6dd602](https://github.com/jaapstronks/deckyard/commit/a6dd602d494aa2602427c64944d881976b708946))
* **title-slide:** apply muted caption colour on dark-text canonical backgrounds ([43f8aa6](https://github.com/jaapstronks/deckyard/commit/43f8aa626e79e9a3c83e641a664e023374a766c6))
* **validate:** accept the '' cleared-value convention for optional enum fields ([e0ffd1f](https://github.com/jaapstronks/deckyard/commit/e0ffd1fed5895c21d6495329802087654b1f65a6))


### Security

* **auth:** brute-force throttle on password login ([918d5c2](https://github.com/jaapstronks/deckyard/commit/918d5c228a769e9fd2a519d4e08e42165b391f6a))
* **auth:** gate AUTH_DEV_BYPASS on NODE_ENV=development ([1471e1b](https://github.com/jaapstronks/deckyard/commit/1471e1be259a2e7bdc93ba64bdf8b03027fb50ea))
* **auth:** hard-fail instead of failing open to anonymous admin ([9fc371d](https://github.com/jaapstronks/deckyard/commit/9fc371d6ed9342e3e822e7248d1ffbf941275653))
* **container:** run as non-root, gate Chromium sandbox behind env ([7b8ef4a](https://github.com/jaapstronks/deckyard/commit/7b8ef4a612b494d7988876dbc7fff4ff9cd64eea))
* **csrf:** origin-check on cookie-authed state-changing requests ([18e5710](https://github.com/jaapstronks/deckyard/commit/18e5710ffbd74f1cae6b48b62d2717ea73319460))
* **export:** SSRF guard for remote images in render/export ([1f91de2](https://github.com/jaapstronks/deckyard/commit/1f91de218abe8b7a0e27a7e75e4a8ff716e9a835))
* **http:** cap request-body size to prevent memory DoS ([898606e](https://github.com/jaapstronks/deckyard/commit/898606e363915fb5869e5078762674940ecc4157))
* **media:** confine LocalProvider keys to uploadsDir ([6953fb2](https://github.com/jaapstronks/deckyard/commit/6953fb21e92fcac06a6e36aee0b3413fa9055bbb))
* **ssrf:** block IPv4-mapped/compatible IPv6 in hex-group form ([91b22b2](https://github.com/jaapstronks/deckyard/commit/91b22b2c31e88c27c9b2fa526639f0297ddf4246))
* **uploads:** serve user-uploaded SVG inert (stored-XSS fix) ([a7b09f2](https://github.com/jaapstronks/deckyard/commit/a7b09f27b0b462374320d02995a5b588b87acb63))


### Changed

* **export:** embed images in parallel with a per-run dedupe cache ([#223](https://github.com/jaapstronks/deckyard/issues/223)) ([3bca65a](https://github.com/jaapstronks/deckyard/commit/3bca65a662fe7d9569c55b896f9bd22dea683040))
* **list:** downscale ImageKit thumbnail images to card size (Fase A, rest) ([#289](https://github.com/jaapstronks/deckyard/issues/289)) ([b1463c2](https://github.com/jaapstronks/deckyard/commit/b1463c2c1c48935031316541e086b5c006debf3d))
* **list:** front-page-perf follow-ups — slim payload, themed placeholder, warm-on-publish ([58fa1f9](https://github.com/jaapstronks/deckyard/commit/58fa1f96c69d2f285fd786f12d9f61b9da9246f0))
* **list:** front-page-perf follow-ups — slim payload, themed placeholder, warm-on-publish ([5ca30f3](https://github.com/jaapstronks/deckyard/commit/5ca30f339dec18085000a8cb08ef33bb39573c74))
* **list:** lazy-render deck thumbnails with skeletons (front-page phase 1) ([#287](https://github.com/jaapstronks/deckyard/issues/287)) ([34da75d](https://github.com/jaapstronks/deckyard/commit/34da75d3734a37672b38a81ce5d12bd78b3a9173))
* **list:** serve resized variants for local-upload thumbnails (Fase A deel 3) ([39777a1](https://github.com/jaapstronks/deckyard/commit/39777a19d9fb190681ae8cabfb5520f81fbed059))
* **list:** serve resized variants for local-upload thumbnails (Fase A deel 3) ([#292](https://github.com/jaapstronks/deckyard/issues/292)) ([5b5f2f9](https://github.com/jaapstronks/deckyard/commit/5b5f2f90015c377f1fd9f4976b93c09abde26de5))
* **list:** server-rasterized PNG thumbnails for the deck grid (Fase B) ([29ae4e2](https://github.com/jaapstronks/deckyard/commit/29ae4e2a501932fa7abf65cd476ecf0119307747))
* **list:** server-rasterized PNG thumbnails for the deck grid (Fase B) ([2c72007](https://github.com/jaapstronks/deckyard/commit/2c7200754251b810031181e3f4f4c0113a743f0e))

## [1.0.0] — 2026-07-14

### Added

- First public open-source release 🎉
- 38 typed slide types with a shared schema → render → editor pipeline
- AI deck generation, iteration, analysis and validation (BYO LLM: OpenAI,
  Claude, Mistral, DeepSeek, or any OpenAI-compatible endpoint)
- MCP server (22 tools, 6 guided prompts) over stdio and SSE
- Live presenting: speaker console, two-window presenter, audience
  follow-along with polls, Q&A and feedback
- Theming system with custom themes, custom slide types and fork-friendly
  `custom/` directories
- Exports: PDF, PPTX, standalone HTML, PNG; embed SDK
- i18n groundwork for 12 locales (en/nl fully populated)
