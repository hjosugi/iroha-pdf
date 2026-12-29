# Changelog

## 0.12.1 - 2026-12-29

A security and maintenance release. There is no new feature, and no screen
changed; what moved is the code underneath both apps.

The desktop shell now runs on Tauri 2.13.1. On Linux that takes the GTK
bindings to a line whose `glib` carries the RUSTSEC-2024-0429 fix, so the
patched copy of `glib` 0.18.5 this repository had vendored since that advisory
is gone, and so are the unmaintained `chrono` and `proc-macro-error` crates
(#280). Four RustSec vulnerabilities, three in `serde_json` and one in `zbus`,
are cleared by their patched releases (#278).

The mobile app bundles a decoder for percent-encoded links that could be made to
spend hours on a malformed one. The fixed upstream release cannot be loaded by
the router that uses it, so its single-pass decoder is backported into the
version that can (#278). The mobile app is not in the stores yet; this reaches a
build made from this tag.

The desktop packages are still **unsigned**: macOS Gatekeeper refuses the first
launch and Windows SmartScreen warns, because signing and notarization are
unimplemented (#64) and `docs/RELEASE_GATE.md` still has its package, device and
account rows pending. Check a download against `SHA256SUMS`, which records what
CI built — it is not a signature.

### Changed

- Desktop: `tauri` 2.12.7 → 2.13.1, `tauri-plugin-dialog` 2.8.4 → 2.9.0 and
  `tauri-plugin-fs` 2.7.1 → 2.8.0, with their JavaScript halves moved to the
  same minor versions, and `@tauri-apps/cli` 2.11.5 → 2.12.6 (#280).
- Mobile: `expo-sqlite` 57.0.4 → 57.0.7 (#280).

### Removed

- The vendored `glib` 0.18.5 and its verification step (#280).

### Security

- Mobile: decoding a malformed percent-encoded link takes linear time
  (GHSA-vcc3-ghjq-m6fr, GHSA-qr28-fpjm-wq7f). Both advisories stay listed as
  exceptions until 2027-01-23, because an audit matches on the version number and
  a backport cannot change it (#278).
- Desktop: `serde_json` 1.0.157 (RUSTSEC-2026-0649, RUSTSEC-2026-0650,
  RUSTSEC-2026-0659) and `zbus` 5.19.1 (RUSTSEC-2026-0724) (#278).
- npm, mostly build and development tooling: node-forge 1.6.0, tar 8.2.1, vite
  8.3.7, ws, cross-spawn, terser, minimatch, css-select and css-what move to
  releases without open advisories (#278).

## 0.12.0 - 2026-11-26

A small release: one desktop safeguard, and the documentation a first-time user
and a maintainer were each missing. Nothing about the mobile screens changed.

A link inside a PDF is a URL the document chose. Left to the viewer's annotation
plugin, navigating one would open it at once. That handler is disabled: the
desktop now refuses anything that is not `http`, `https`, `mailto` or `tel`,
shows the exact address in a confirmation, and opens it through the system only
if the reader agrees. The link is made clickable in memory; the file is not
rewritten (#264, part of #57 — engine and native process isolation are still
open).

Installing a release is written down where a reader looks for it: both READMEs
and the build guide name the package for each platform and the Soar route for
the Linux AppImage (#263). Publishing one is written down too. `docs/RELEASE.md`
is a single runbook for the desktop release, the documentation site and the
store submission that has not been run yet, and it opens with a direct link to
every page a step is carried out on (#265).

The documentation site was rebuilt around getting from one page to another.
Every document lists the others and links to its neighbours, the landing page
puts the common destinations first, and an issue number in the text is a link to
that issue. Its 404 page had been rendering with no stylesheet on the published
site, because it asked the root of the origin for one rather than the path the
site is served from; that is fixed and checked on every build (#265).

The desktop packages are still **unsigned**: macOS Gatekeeper refuses the first
launch and Windows SmartScreen warns, because signing and notarization are
unimplemented (#64) and `docs/RELEASE_GATE.md` still has its package, device and
account rows pending. Check a download against `SHA256SUMS`, which records what
CI built — it is not a signature.

### Added

- Desktop: a confirmation showing the exact URL before a link in a document is
  opened; only `http`, `https`, `mailto` and `tel` are accepted (#264).
- Installing a release, including through Soar, in both READMEs and the build
  guide (#263).
- `docs/RELEASE.md`, the runbook for the desktop release, the documentation site
  and store submission (#265).
- Documentation site: a list of every document on each page, previous and next
  links, quick links on the landing page, and linked issue numbers (#265).

### Changed

- Documentation site: on a phone the contents list starts closed under the
  title, and a two-column table wraps instead of scrolling sideways (#265).
- The site build fails on a relative link to a file that is not in the
  repository (#265).

### Fixed

- Documentation site: the 404 page loads its stylesheet and icons on the
  published site (#265).
- `SECURITY.md` no longer names v0.4.0 as the latest prerelease (#265).

## 0.11.0 - 2026-11-24

A desktop feature release. Nothing about the mobile screens changed; the work is
in the document workspace and in the dependency and supply-chain batches that had
queued since 0.10.1.

Writing a document is safer to do. The first in-place save now asks before it
replaces the file the user opened, and a failed save is a banner with Retry rather
than a line in the toolbar (#236). Linked notes moved out of the webview's
`localStorage` and into a write-ahead journal in the app data directory, so
clearing site data no longer clears them and an interrupted write is offered back
(#239). Every save also keeps the bytes it wrote, so any revision in the history
can be restored to a new file (#101).

The desktop gained the tools the core already had. AcroForm fields can be filled
from a dialog and written to a copy (#48); blank pages can be previewed and
removed (#30); and a note can link a text selection as Markdown and jump back to
the page and rectangle (#46).

Printing gained layouts: 2-up and 4-up sheets, a saddle-stitch booklet in duplex
order, and poster tiles, with the produced document handed to the print dialog
rather than only saved (#23). The side panel gained a Search tab that extracts the
open document's text, searches it and the linked note, and jumps to a result
(#45, single document; a cross-library index is still open).

The desktop packages are still **unsigned**: macOS Gatekeeper refuses the first
launch and Windows SmartScreen warns, because signing and notarization are
unimplemented (#64) and `docs/RELEASE_GATE.md` still has its package, device and
account rows pending. Check a download against `SHA256SUMS`, which records what
CI built — it is not a signature.

### Added

- Desktop: confirmation before the first in-place overwrite, and a visible save
  failure with Retry (#236).
- Desktop: linked notes in an app-data write-ahead journal, with recovery (#239).
- Desktop: restore any saved revision from the edit history (#101).
- Desktop: AcroForm filling dialog (#48).
- Desktop: blank-page preview and removal (#30).
- Desktop: note links to text selections, with page and rectangle jumps (#46).
- Desktop: N-up, booklet and poster print layouts, including Create and print
  (#23).
- Desktop: document and linked-note search with page jumps (#45).

### Changed

- Dependencies refreshed: Expo 57.0.33 and its patch train, tauri 2.12.7,
  serde_json 1.0.154, `@vitejs/plugin-react` 6.3.0, Playwright 1.65.1 and
  expo-dev-client 57.0.21.

### Security

- cookie 0.18.3, for RUSTSEC-2026-0594 (private cookie nonces in forking
  processes).
- The Expo 57.0.33 train clears the glob, minimatch and zod advisories; the two
  remaining decode-uri-component findings stay excepted with their reason and an
  expiry.
- `@embedpdf` major bumps are ignored until the whole set ships a 3.x line, since
  a partial upgrade cannot typecheck.

## 0.10.1 - 2026-11-06

A build fix for the Android debug gate. React Native 0.86.2 downloads Hermes
from GitHub and strips a `facebook-hermes-` prefix from the tarball's root
before extracting it into `sdks/hermes`. The repository is now served as
`meta-hermes`, so the root arrives as `meta-hermes-<hash>`, the prefix check
missed it and `CMakeLists.txt` landed one directory too deep:
`configureBuildForHermes` then failed and the main-branch Android matrix could
not build any of the four debug APKs. The reviewed React Native patch now drops
the first path segment whatever the folder is called, so another rename cannot
reintroduce the same failure.

No application behaviour changes. The Android debug packages are unsigned, as
the desktop ones are, and the package, device and account rows of
`docs/RELEASE_GATE.md` remain pending (#64, #69).

### Fixed

- The Android debug matrix builds again now that the renamed Hermes tarball is
  flattened at its root (#227).

## 0.10.0 - 2026-11-05

A dependency and supply-chain release. No application behaviour is meant to
change; the work is taking the updates that had queued up since 0.9.0 in one
tested commit instead of merging them one at a time.

The twenty open Dependabot pull requests and the security update batch together.
Expo moves from 57.0.9 to 57.0.26, which also clears the image-size and
node-forge advisories that had no fixed release at 57.0.9. happy-dom moves to
21, vite to 8.3.5, esbuild to 0.28.2, the Tauri JavaScript plugins to their
pending minors, and the Rust side to tauri 2.12.0, tauri-build 2.7.0 and the
plugin crates at the versions the pending pull requests named. Transitive
packages the advisory database flagged — brace-expansion, compression,
fast-uri, ip-address, shell-quote, source-map-js, @vue/server-renderer, devalue
and @vitest/mocker — are pinned through root overrides so the fix reaches every
copy in the tree, not only the direct dependency.

React Native reanimated and worklets stay at 4.5.0 and 0.10.0. A fresh resolve
floated them to newer versions that expo-modules-core 57.0.24 does not accept as
a peer, so the pair is pinned while the other Expo packages take their patch
updates.

The desktop packages are still **unsigned**: macOS Gatekeeper refuses the first
launch and Windows SmartScreen warns, because signing and notarization are
unimplemented (#64) and `docs/RELEASE_GATE.md` still has its package, device and
account rows pending. Check a download against `SHA256SUMS`, which records what
CI built — it is not a signature.

### Changed

- Dependencies refreshed across both applications and the desktop Rust crate,
  including Expo 57.0.26, happy-dom 21, vite 8.3.5 and Tauri 2.12.0.

### Security

- The advisory gate now accounts for four Expo build-tooling findings —
  deepmerge, glob, minimatch and zod — which live in the CLI and bundler rather
  than in either shipped application, and extends the decode-uri-component entry
  to the new quadratic-replacement advisory. The installed decoder already
  carries the backport patch. Every exception states its reason and expires on
  2026-12-24 or 2027-01-31; none is permanent.

## 0.9.0 - 2026-09-29

A fix for long documents. The page strip in the side panel could not be scrolled:
past the first screenful its pages were unreachable, because the workspace grid
declared its columns but not its row, so the implicit row grew to the strip's full
height — 49,676 pixels for a 500-page document — and the strip's `overflow-y:
auto` never engaged. The strip is a scroll container again, and every page in a
long document can be reached.

The thumbnail cache behind that strip also learned when to let go. A window that
is hidden releases every rendered page and asks for them back when it is shown
again, so a backgrounded window holds no bitmaps and a render that lands after it
hid is dropped rather than kept. The byte budget and least-recently-used eviction
already existed; this connects them to the one signal a webview actually offers,
and the 8 MiB budget is now exercised by a scan rather than only by unit tests at
sizes chosen to reach it.

The desktop packages are still **unsigned**: macOS Gatekeeper refuses the first
launch and Windows SmartScreen warns, because signing and notarization are
unimplemented (#64) and `docs/RELEASE_GATE.md` still has its package, device and
account rows pending. Check a download against `SHA256SUMS`, which records what
CI built — it is not a signature.

### Fixed

- The page strip scrolls for a long document (#52). A document's pages past the
  first screenful were unreachable: the workspace grid had columns but no row, so
  the row took the strip's full height and its `overflow-y: auto` did nothing. The
  row is now bounded, and the strip reaches every page.

### Changed

- A hidden window holds no rendered thumbnails, and restoring it refills the strip
  (#52). The rendered pages are released when the window is hidden and requested
  again when it is shown; a render that completes after the window hid is dropped
  instead of retained.

## 0.8.0 - 2026-09-27

Three gaps close. PDF forms can be filled: the app reads an AcroForm's fields,
fills text, checkboxes and choices, and exports a new document. An opt-in
diagnostics log can be turned on that records only fixed codes and numbers —
never document content, paths, titles or tokens — and previewed, exported or
deleted. And a raw platform rejection no longer reaches anyone as text: it is
classified, said in the user's language, and replaced when it carries the marks
of a technical error.

The desktop packages are still **unsigned**: macOS Gatekeeper refuses the first
launch and Windows SmartScreen warns, because signing and notarization are
unimplemented (#64) and `docs/RELEASE_GATE.md` still has its package, device and
account rows pending. Check a download against `SHA256SUMS`, which records what
CI built — it is not a signature.

### Added

- PDF form filling (#48). `@iroha-pdf/core` lists an AcroForm's fields with their
  kind, choices and current value, and fills text, checkbox, radio, dropdown and
  option-list fields. Every value is checked before any is written, so a field
  the form does not have, a value of the wrong shape or an option that is not on
  the list refuses the whole fill rather than producing a half-answered document;
  the result can be flattened. XFA forms are read out of the catalog before
  pdf-lib can strip them and refused, so a hybrid file is never silently
  half-filled. The mobile Tools screen has the UI: choose a form, fill the fields
  it lists, export a new PDF.
- Opt-in diagnostics (#66). Off by default and a no-op while disabled. An event
  carries a code drawn from a closed set, a level, a timestamp and at most two
  numbers — there is no free-text field, so document content, file names, paths,
  notes and tokens have nowhere to go. The log can be previewed as a crash
  report, exported as versioned JSON, and deleted, from a desktop dialog. Stored
  events are re-validated on read and an event carrying an unknown key is dropped
  whole, so a tampered store cannot leak through an export.

### Fixed

- A platform or provider rejection is no longer shown as-is (#55). It is mapped
  to a category — network, sign-in, storage-full, busy, permission, not-found,
  corrupt-file, unsupported, cancelled — and said in the user's language; a
  message that is neither recognised nor the app's own wording, and that carries
  the marks of a technical error (native or SQLite codes, stack frames, URLs,
  absolute paths, JavaScript type errors), becomes a generic message instead of
  reaching the screen.

## 0.7.0 - 2026-09-27

A maintenance release with no user-facing change of its own. It takes the
dependency updates that had been waiting, and moves the build graph from
FrostBuild v0.8.0 to v0.15.0.

The desktop packages are still **unsigned**: macOS Gatekeeper refuses the first
launch and Windows SmartScreen warns, because signing and notarization are
unimplemented (#64) and `docs/RELEASE_GATE.md` still has its package, device and
account rows pending. Check a download against `SHA256SUMS`, which records what
CI built — it is not a signature.

### Changed

- The desktop PDF stack takes its upstream patch release: the eighteen
  `@embedpdf/*` packages move from 2.15.0 to 2.15.1, and the Tauri shell moves
  with them — `tauri` 2.11.5 → 2.11.6, `@tauri-apps/cli` 2.11.4 → 2.11.5 and
  `@tauri-apps/plugin-dialog` 2.7.2 → 2.7.3.
- The mobile file and browser modules take their upstream patch releases:
  `expo-file-system` 57.0.5 → 57.0.7 and `expo-web-browser` 57.0.2 → 57.0.3.
- Local, CI and Release builds move to FrostBuild v0.15.0, pinned and
  checksum-verified as before. The manifest is unchanged — every one of its 22
  targets resolves under the new binary — so the upgrade is confined to the
  version, the release URLs and the three digests in the two workflows.
- The lockfile's mirrored ranges for `@tauri-apps/cli`, `expo-file-system` and
  `expo-web-browser` are restored to what `package.json` declares. Dependabot's
  branches had carried a caret where the manifests pin an exact version or a
  tilde range, the same drift #142 corrected.

## 0.6.0 - 2026-09-26

Desktop can now organize a document's pages in a grid — drag, select, duplicate,
rotate, insert blank pages, with undo — as well as merge, split, extract and
remove them, and has a page strip in its side panel. Its tabs can be reordered
and reopened, and a file opens at the page it was left at. Both apps introduce
themselves on first run, with a practice PDF. Most of the rest is places that
reported success after something had failed: a desktop note that could not be
stored blanked the window, both note editors said "Autosaved locally" about
writes that had been refused, the mobile library and Recovery screens said
there was nothing there when they could not look, and a save whose rename was
refused left its partial behind.

The desktop packages are still **unsigned**: macOS Gatekeeper refuses the first
launch and Windows SmartScreen warns, because signing and notarization are
unimplemented (#64) and `docs/RELEASE_GATE.md` still has its package, device and
account rows pending. Check a download against `SHA256SUMS`, which records what
CI built — it is not a signature.

### Added

- Merge, split, extract and remove pages on desktop, from a Pages… dialog beside
  Print. Every operation writes a new file the user names and leaves the open
  document alone, and the dialog says so: that document has unsaved annotations,
  a draft and an edit history keyed to its path, and splitting it must not be a
  way to lose them. Split is a named operation in `@iroha-pdf/core`, so the two
  halves cover the document exactly once by construction, and desktop and mobile
  read a page list such as `2, 5, 9-12` with the same parser — which no longer
  takes `2e3` for page 2000 or `0x10` for page 16. The operations load on
  demand; opening a document does not pay for them.
- A page strip in the desktop side panel. Every page has a slot from the start,
  so the list is the right length and scrolls correctly immediately, and each
  picture is drawn only when its page comes near the view — a 500-page document
  draws single digits of them rather than 500. What has been drawn is held to a
  byte budget and released in least-recently-seen order, which is the first thing
  to use the bounded cache that had been sitting in `@iroha-pdf/core` with tests
  and no caller. Leaving the tab releases every bitmap it was holding.
- Organize… on desktop, beside Pages…, lays the document's pages out as a grid
  that draws only what is near the view. Drag a page or a selection to where it
  should go; click, Ctrl/⌘-click and Shift-click select; Duplicate puts the
  copies straight after the selection and selects them, so "duplicate, then
  move" moves the copies; Delete, Rotate left/right and Insert blank page (sized
  like the page it follows, as that page is seen). Undo and Redo cover every
  step, and the keyboard does all of it.
- Desktop tabs can be reordered, by dragging one onto another or with
  Ctrl+Shift+Page Up / Page Down, and a closed tab can be reopened with
  Ctrl/⌘+Shift+T or the ↺ button: the last ten are remembered for the session,
  and a file moved or deleted since is reported rather than silently skipped.
  Each file opens again at the page it was being read at, whether reopened or
  opened through the dialog in a later session. Which tabs were open is not yet
  restored across a restart: that needs the dialog's file grant to outlive the
  session, which changes what the app may read without asking.
- A first-run introduction on both apps. Over an empty library it says where
  files live, that opening a PDF never writes to the original, and — on mobile —
  what Google Drive would and would not see; it offers a sample PDF to practise
  on and can be skipped. Either choice is remembered, and the card never appears
  over a library that already has something in it.

### Changed

- Desktop startup no longer loads pdf-lib and fontkit. The viewer never called
  either — its PDF work is all wasm — but it imports two i18n functions from
  `@iroha-pdf/core`, whose barrel re-exported the module that does, and nothing
  told the bundler it could drop that graph. Startup JavaScript went from
  1.80 MB to 0.63 MB. The page operations above do use pdf-lib, so it is back in
  the desktop's dependencies and SBOM, but only in a chunk fetched the first time
  one of them runs, with its own size budget.
- The rules that turn a document's path into the names a save works with live in
  one module now. The e2e suite carried its own copy, because the module they
  were in reaches for Tauri at import time, so renaming one in the application
  moved the assertions onto the same different file instead of failing.
- The desktop webview no longer holds `fs:default`. tauri-plugin-fs 2.5.2 fixed
  that set so that it really grants recursive read access to the app's own
  config, data, cache and log directories; until then it had granted the
  commands with no paths. The webview reads nothing there, and its file scope is
  meant to hold only what a dialog or a save granted, so the capability now asks
  for `fs:deny-default`, which keeps the webview-data deny rules, and the five
  file commands it uses.
- Dependency updates: expo-asset, expo-constants, expo-sharing and
  expo-splash-screen within the Expo SDK 57 set; Playwright 1.63; Vitest 5; the
  Tauri dialog, fs and opener plugins; and @xmldom/xmldom 0.8.15, browserslist
  4.29, baseline-browser-mapping 2.11.25, devalue 5.9.2, js-yaml 4.3.2 and
  fast-uri 3.1.8, which clear the advisories published against the versions the
  lockfile pinned.

### Fixed

- The mobile library no longer says "No PDFs yet" when it could not read the
  library. A failed read raised an alert, and behind it the lists rendered empty
  because nothing had been read into them. A card now says the library could
  not be read, that this does not mean anything was deleted, and offers Try
  again.
- A failed desktop save is announced as an alert, not shown in the same grey
  line as "Saved to …". A failed save or page operation is now coloured as an
  error and spoken by screen readers as it appears; the next success turns it
  back into an ordinary status.
- Erasing an annotation on mobile can be undone. The undo stack recorded only
  the marks that had been drawn, so taking a step back always meant deleting
  something — which left the eraser, the tool whose whole purpose is fixing a
  mistake, as the one mistake that stuck. Steps now carry what happened to them,
  so undo knows whether to remove a mark or put it back, and the history is
  dropped when the screen moves to another document rather than offering to undo
  marks belonging to the previous one.
- A save that fails now takes its own half-written bytes with it, instead of
  leaving a `.iroha-part.pdf` beside the document. Those bytes are never what an
  interrupted edit is recovered from — the draft is — so a file named almost
  like the document was only ever going to be mistaken for it. The webview still
  cannot delete anything: the app derives the one path it may remove on the Rust
  side, so it can reach a document's partial and nothing else. If the clean-up
  itself fails, the file stays and the error says where. This now covers a
  refused rename too — the way a save fails on Windows when another program has
  the document open — and "Access is denied" is recognised as a permission
  failure instead of falling through to "the PDF could not be written".
- Opening `report.pdf` on desktop no longer grants write access to
  `report-final.pdf`, `reportcard.pdf` or any other sibling that starts with the
  same name. Only the two files a save derives, `<name>.iroha-original.pdf` and
  `<name>.iroha-part.pdf`, are granted, and the rule has Rust unit tests that CI
  runs.
- A desktop note that cannot be stored no longer blanks the window. The write is
  flushed from an effect cleanup, React treated the throw there like one during
  render, and with no error boundary the whole app unmounted after a single
  typed character. The label under the note, on desktop and on mobile, now says
  "Note could not be saved" when a write was refused, instead of "Autosaved
  locally" regardless.
- The mobile Recovery screen no longer says there is nothing to recover when it
  could not read the list. An unreadable list is its own state: storage is
  unavailable, so whether anything survived is unknown, with a retry.
- Mobile storage recovers from a database that failed to open once, instead of
  replaying the same rejection until the app is killed, and erasing a mark no
  longer leaves a recovery copy that would offer to bring it back.
- Rotate rejects a bad page number in the app's own words, like extract and
  remove, rather than in pdf-lib's untranslated ones, and turns a page named
  twice once instead of twice.
- The Google Drive client, not yet wired into either app, escapes backslashes in
  query literals, stops following a repeated page token, gives up on an upload
  that makes no progress, and reports a failed scheduled sync instead of leaving
  an unhandled rejection on every tick.
- The site gate really pins the privacy-policy URL the stores were given. It
  accepted any canonical address, including one a changed Pages base URL would
  have produced.
- `decode-uri-component` 0.2.2, which expo-router bundles into the mobile app
  through query-string 7, carries the upstream single-pass decoder: 0.2.2 took
  32 s on 400 malformed escapes (GHSA-vcc3-ghjq-m6fr). The fixed 0.5.0 is
  ESM-only and query-string 7 cannot load it, so the fix is backported as a
  patch, checked by digest in CI, with an expiring advisory exception because
  npm audit matches on the version.

## 0.5.0 - 2026-08-07

A desktop save can no longer be interrupted into losing the document. The new
bytes are assembled beside the file and renamed over it in one step, so a crash
or a full disk leaves the file exactly as it was; the first overwrite of a file
opened through the dialog also used to fail outright, on a scope the dialog
never granted. Mobile keeps an interrupted edit through a full disk, and a full
disk no longer stops the app from opening.

The desktop packages are still **unsigned**: macOS Gatekeeper refuses the first
launch and Windows SmartScreen warns, because signing and notarization are
unimplemented (#64) and `docs/RELEASE_GATE.md` still has its package, device and
account rows pending. Check a download against `SHA256SUMS`, which records what
CI built — it is not a signature.

### Added

- Native mobile pen input records pointer identity and per-point pressure, uses
  the same variable-width mapping in the on-screen preview and flattened PDF,
  and has Android instrumentation that injects `TOOL_TYPE_STYLUS` events and
  reads the persisted SQLite payload back. The retained evidence includes the
  pressure endpoints, in-app screen, and accessibility tree.
- A controlled Android evidence gate generates a deterministic 300 MiB /
  500-page PDF, boots a 1.5 GiB API 36 AVD, and requires cold open, critical
  trim, background/resume, cold reopen, and process survival. Mobile export and
  print reject inputs above 64 MiB before the JavaScript heap is exhausted;
  native viewing and annotation autosave remain available.
- Reproducible, store-ready screenshot sets for Android phones, 6.9-inch
  iPhones, and 13-inch iPads. A release-configured native app loads only a
  deterministic synthetic PDF, and CI records the source commit, run, emulator,
  dimensions, RGB encoding, and scene order with the committed images.
- Complete English and Japanese App Store and Google Play listing copy, plus a
  validator for every current field limit, URL, screenshot, alt text, and asset
  provenance.
- Google Play's mandatory 1024x500 feature graphic and separate 512x512 RGBA
  listing icon, generated from the same font-independent SVG brand source.
- A full English project overview mirrors the current Japanese README and is
  published beside it on GitHub Pages with working language navigation.

### Fixed

- A desktop save no longer writes into the document it is replacing. The bytes
  are assembled beside it and renamed over it in one step, so a crash or a full
  disk partway through leaves the file exactly as it was rather than a fragment
  where the document used to be. Every save failure now says the file on disk is
  unchanged.
- The first overwrite of a file opened through the desktop dialog failed with a
  forbidden path: the dialog grants exactly the file it returned, so the
  `.iroha-original.pdf` copy taken beside it was never in scope. A narrow
  `allow_derived_file` command grants that one derived name, and the
  real-runtime suite now runs under the same single-file scope the dialog gives,
  where the whole save path is exercised as a user meets it.
- A full disk no longer stops the mobile app from opening. Reconciling an
  interrupted edit at launch is bookkeeping over work that is already durable
  one way or the other, so a status update that cannot be written now leaves the
  entry for the next launch instead of taking the database layer down. When
  there is no room to record an interrupted edit at all, the failure says so
  rather than implying a recovery copy exists.
- Main CI now compiles and retains Android debug APKs in four parallel ABI jobs.
  All supported ABIs remain covered, while one runner no longer holds every
  React Android source-build intermediate until a universal APK packaging step.
- The Linux real-Tauri gate now accepts both WebKitGTK object results and
  Chromium-style JSON strings, waits until the Shape tool is actually active,
  checks WebDriver action errors, and refuses a save unless the reopened PDF
  contains the annotation. This removes both a false harness failure and a
  possible false pass where an unchanged document was merely rewritten.
- Android Expo prebuild now enables React Native's guarded pointer-event
  dispatcher before the runtime starts. Without that generated
  `MainApplication` setting, typed `onPointer*` handlers compiled but never
  received touch, mouse, or stylus events in an Android APK. A reviewed React
  Native 0.86.2 patch also forwards Android's normalized `MotionEvent` pen
  pressure instead of replacing every active pen sample with `0.5`; Android
  prebuild compiles that patched bridge and its matching Hermes engine from
  source rather than silently using the unmodified React Android AAR or mixing
  it with duplicate published classes through legacy Maven coordinates.
- Mobile annotation coordinates now use the rendered dimensions of the current
  PDF page, including mixed-size documents. Selecting an edit tool returns to
  100%, keeps its controls in a fixed overlay so the page does not jump, and
  allows the full 44-logical-unit control row to scroll on narrow screens. The
  pressure state now uses a separate token-sized badge, so it cannot clip the
  width controls, and returns when pressure-aware ink is reloaded from SQLite.
  The Android evidence job now cold-relaunches the document before retaining
  its accessibility tree, avoiding a Launcher tree after the instrumentation
  Activity is torn down. It retains separate live-input and cold-reload images,
  with the Pen controls and persisted badge visible in both states.
- Desktop and documentation sizing now comes from CSS custom properties, while
  React Native uses typed spacing, control, type, radius, and layout tokens. A
  Frost validation target rejects newly scattered fixed sizes. The redundant
  Taskfile/go-task command layer was removed; local, CI, and Release builds call
  the pinned FrostBuild v0.8.0 graph directly.
- Mobile library, viewer, notes, tools, Drive, and recovery screens now use
  bounded tablet layouts, safe areas, at least 44-logical-unit primary targets, and
  screen-reader roles, names, hints, and selected/disabled states. Empty,
  loading, missing-document, retry, and irreversible-action states are explicit.
- Document and note deletion now removes the private local copy and related
  database/recovery records without touching the provider original. Annotation
  add/delete/undo/redo updates the screen only after SQLite accepts the change.
- Google Drive no longer presents a usable-looking connect action when OAuth is
  absent, and connected users can refresh, sign out, or revoke access. A
  downloaded PDF opens immediately.
- Mobile and desktop user-facing UI now share the typed Japanese/English message
  catalogue. Desktop tabs use valid independent controls, narrow windows retain
  the history/note panel, toolbars scroll instead of clipping, keyboard focus is
  visible, and the print dialog supports Escape and restores focus.
- iOS prebuild now gives Google Sign-In's transitive Swift dependencies module
  maps and the native screenshot build selects the Swift 6.2 toolchain required
  by Expo SDK 57.
- Release manifests explicitly remove unused microphone, camera, Face ID,
  Android dev-overlay, and legacy broad-storage permissions while retaining a
  specific photo-library purpose for the image-to-PDF feature.
- README, security, architecture, privacy, build, test, Drive, store, and
  verification documents now distinguish the current v0.4.0/`Unreleased`
  implementation from planned sync, signed distribution, and physical-device
  validation.

## 0.4.0 - 2026-08-01

The first release that carries installable desktop applications. They are
**unsigned**: macOS Gatekeeper refuses the first launch and Windows SmartScreen
warns, because signing and notarization are unimplemented and
`docs/RELEASE_GATE.md` is still blocked despite automated verification passing;
the device-, account- and package-dependent rows remain pending. Check a
download against `SHA256SUMS`, which records what CI built — it is not a
signature.

### Added

- Desktop packages are built for all three operating systems and attached to
  the release: **AppImage, deb and rpm** on Linux, a universal **dmg** on macOS,
  and **msi** and NSIS **exe** installers on Windows. CI previously compiled the
  binary on each OS but never ran the bundler, so no installer had ever been
  produced and no release carried one.
- Packaging runs through the build graph rather than as a command in a workflow
  file, so it declares its inputs, depends on the web build instead of letting
  the bundler shell back out to npm, and caches like everything else.
- A release is assembled as a draft with every package already attached and is
  published only once that succeeds. Publishing is what creates the tag, so a
  failed build leaves no tag, no release page and nothing downloadable.
- The documentation is published as a static site: 15 documents and a landing
  page, with no generator, no CDN and no JavaScript, enforced by a per-page
  content-security policy and a link checker that runs in CI. The privacy policy
  now has the stable URL the store checklist asks for.
- The desktop window and the site carry a favicon, which the app had never had.

### Fixed

- Three defects that only appear on a runner this project had never packaged on:
  macOS ships a BSD `sha256sum` that rejects `--check`; GNU `sha256sum` escapes
  the digest line for a filename containing a backslash, which every Windows
  path has; and npm is `npm.cmd` on Windows, which a directly spawned build
  action cannot resolve without naming it per platform.

## 0.3.0 - 2026-08-01

Source preview. Native signed packages are still not included; see
`docs/RELEASE_GATE.md`, which remains blocked, and the open signing and
device-verification issues.

### Fixed

- Annotating in Japanese no longer breaks export and print. `flattenAnnotations`
  embedded Helvetica unconditionally, and Helvetica is WinAnsi, so pdf-lib threw
  `WinAnsi cannot encode "こ"` as soon as a text annotation held Japanese — the
  app's primary locale. Mobile export and mobile print both route through the
  same call, so both failed, naming neither the annotation at fault nor anything
  the user could do. A Japanese face now ships with the app and is embedded as a
  subset; text the chosen font cannot encode is now rejected before anything is
  written, naming the character.
- Annotations stay where they were put on a rotated page. Coordinates were
  mapped through the unrotated MediaBox, so on a page carrying `/Rotate` a mark
  placed at the displayed top-left was flattened to whichever corner the
  rotation carried it to — top-right at 90°, bottom-right at 180°, bottom-left
  at 270° — and text was drawn sideways on every quarter turn.
- Autosave says so when it cannot write. A full quota was caught and discarded,
  so the editor looked like it was drafting when nothing was being stored.
- The mobile write journal no longer hides its own failure. When the lock or
  full disk that refused a write also refused the bookkeeping, the entry stayed
  `pending` and the Recovery screen offered nothing for the rest of the session,
  while the caller told the user the edit was gone.

### Added

- Releases are cut by a workflow that checks the version against every manifest
  and the changelog heading, refuses a commit whose required CI checks did not
  pass, and creates the tag and the GitHub release together, so a failed check
  cannot leave a dangling tag.
- `apps/mobile` has tests. It previously had none — no script, no files, no
  gate — leaving the SQLite schema, the write journal and crash recovery
  unprotected. They run `database.ts` against `node:sqlite`, the same engine, so
  WAL, foreign keys, upserts, ordering and `SQLITE_BUSY` are exercised rather
  than recorded against a double.
- Desktop print-dialog coverage for page range, current page and the
  include-annotations toggle, and encrypted, malformed-but-repairable and
  AcroForm fixtures with tests. Two limits are recorded rather than papered
  over: the app cannot open a password-protected PDF, and saving an annotated
  repairable PDF leaves the damaged xref in place.

## 0.2.0 - 2026-07-31

Source preview. Native signed packages are still not included; see
`docs/RELEASE_GATE.md`, which remains blocked, and the open signing and
device-verification issues.

### Fixed

- The desktop PDF engine is bundled instead of downloaded. `usePdfiumEngine`
  was called without a `wasmUrl`, so pdfium came from `cdn.jsdelivr.net` at
  runtime: with no network a valid PDF never opened, sitting on `Opening PDF…`
  with no error and no timeout. It also put the code that parses untrusted
  PDFs outside the SBOM, the licence allowlist and both advisory audits, and
  aimed at a host the app's own `connect-src 'self'` policy forbids. Bundling
  it surfaced a second fault with the same symptom — Vite emits a
  root-absolute path that a `blob:` worker base cannot resolve — so the URL is
  now resolved against the document first. Guarded by `e2e/offline.spec.ts`,
  which blocks off-origin requests and records them at the same time.

### Changed

- The build graph is pinned to FrostBuild v0.8.0, and the EAS, brand-asset and
  dependency-patch validations are Frost `test` targets declaring the
  checked-in files they read, rather than uncached npm calls. Every Frost task
  refuses a binary whose `frost info version` is not the pinned one.

### Documentation

- Corrected the CI issue in the backlog: the e2e matrix, the Tauri matrix,
  Expo prebuild validation and the SBOM/licence scan were recorded as
  unimplemented or unverified, and all four have been running and passing.

## 0.1.0 - 2026-07-12

Initial source preview of Iroha PDF.

- Expo mobile workspace for importing, viewing, annotating, exporting, and printing PDFs
- Tauri desktop workspace using EmbedPDF
- Local notes, SQLite persistence, and shared mobile/desktop data models
- Image-to-PDF, structural optimization, page reorder/duplicate/merge/extract/remove/rotate tools
- Google Drive least-privilege REST client and starter mobile flow
- Architecture, repository research, test plan, privacy/security model, and 65-item implementation backlog

Native signed packages are not included in this release. See `docs/VERIFICATION.md` and the open issues for device, OAuth, signing, and store-release work.
