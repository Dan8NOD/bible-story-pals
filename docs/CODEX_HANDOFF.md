# Bible Story Pals — Codex handoff (2026-12-08)

## Repo
- URL: https://github.com/Dan8NOD/bible-story-pals
- Default branch: `main` (head 1e5f085, 2026-12-05, the merge of PR #17 `store/paid-1.0`).
- Stack: plain HTML/CSS/JS ES modules, SVG art in `js/art.js`, no build step. Capacitor 8 wrappers in `ios/` and `android/` (`com.dancruz.biblestorypals`). Bilingual EN/ES, ages 3-6, 15 stories + 3 prayers.
- Run: `npm start` (python3 -m http.server 8080), open http://localhost:8080.
- Test: `npm install && npx playwright install chromium` (first time), then `npm test` (7 suites: play-through, regressions, voices, native, android, unlocks, prayers). `node tests/play-through.mjs --shots <dir>` saves screenshots.
- CI: `.github/workflows/test.yml` (Node 22, Playwright Chromium) on PRs and pushes to main. On main it runs only play-through, regressions and voices, not all 7 `npm test` suites. `pages.yml` deploys `main` to GitHub Pages. GitHub Pages publishes the whole repo, so nothing private goes in it.
- Native: `npm run ios` / `ios:open` (Mac + Xcode), `npm run android` / `android:open` / `android:bundle`.
- Read first: `CLAUDE.md` (multi-machine rules: check `claude-handoff` issues, claim before starting, never `--redo` voices), `docs/CREATOR-CANON.md` (theology canon, outranks the agent), `docs/app-store-listing.md`, `docs/google-play.md`.

## Current state
- Google Play: "Bilingual Bible Story Pals" 1.0.0 (1) is live in production, free, with no products, published Nov 26 (vault `07-Release-Readiness-2026-12-04/Store console log 2026-12-04 (MacBook Pro).md`). Play target audience is saved as 13+ because the children's-ages form would not advance (`02-Agents/macbook-air.md`, 12-06).
- App Store Connect: app 6831689539 is at 1.0 Prepare for Submission, with 16 IAP drafts and TestFlight builds 8 and 9 (same note, 12-04). On 12-05 the EN (U.S.) and ES (Mexico) promotional text, description and keywords were saved as a draft and the Marketing URL was cleared. Still missing: build attached, screenshots, review notes and contact, category, age rating, prices (same note, "2026-12-05 addition"). Not on the App Store as of 12-06 (`02-Agents/macbook-air.md`).
- Dan's 12-05 answer (same note): iOS 1.0 is free to start. The first 3 stories are free; the rest are low-price purchases or a bundle of about $7.
- `main` versions: iOS build 8 (`ios/App/App.xcodeproj/project.pbxproj`), Android versionCode 2 / versionName 1.0.1 (`android/app/build.gradle`). Branch `claude/bsp-build-numbers` (4da4122) raises them to iOS 10 / Android 3; no PR yet.
- `docs/app-store-listing.md` on main is current since PR #17 merged on 12-05: 15 stories, 3 free stories + 2 free prayers, 16 purchases, "Submit build 9 or later". It still sets Kids Category "Made for Kids, Ages 5 and Under", which is Dan's open decision.
- Everything Pack is $6.49 in code and tests; PR #43 proposes $4.99 ($4.49 launch week). Not decided (`02-Agents/macbook-air.md`).
- 12-06 Windows run (`npm test`, 7 suites): passes on main and PRs #40, #34, #42, #38, #39, #33. PR #37 fails on Windows only (`tests/offline.test.mjs` compares paths and gets backslashes). Branch `claude/bsp-phone-map-fit` (5786f03, no PR) fits the map on landscape phones. Screenshots 01-map and 07-friendship-sea must then be retaken with `tools/store-shots.mjs`, which is on `claude/store-ready-1204` and not on main (`02-Agents/macbook-air.md`).
- Other pushed branches without PRs (12-06): `claude/bsp-unlock-voice-lines`, `claude/bsp-music-stings`, `claude/bsp-elevenlabs-sfx` (GitHub branches API).
- Issue #7 (work queue, opened 2026-10-27, last edited 10-28, no label) still lists three unwritten stories: Let the Little Children Come, Easter morning, Joseph's coat. Issues #36 (signed Android bundle, Windows PC), #25 (App Store IAPs + TestFlight 9) and #23 (Torah Story Pals) are open `claude-handoff` issues.
- Launch dates disagree: Company Goals says Dec 5; the Launch Board says Thu 2026-12-11 (unconfirmed) (`Grand Cache — Daniel's Operation/Game Studio/Fat Cat Launch Board.md`). On 12-06 Dan paused small-game work for the Steam launch (`Decision Log.md`).

## Open pull requests
| PR | branch | draft? | updated | what it is | suggested action |
|---|---|---|---|---|---|
| #43 | docs/catalog-pricing-launch-20261204 | yes | 2026-12-04 | Pricing/launch proposal doc | leave |
| #42 | claude/store-ready-1204 | yes | 2026-12-04 | Screenshots, Play graphics, listing and privacy drafts (on #40; ~35 MB screenshots) | review for Dan |
| #40 | claude/bsp-first-tap-sound | yes | 2026-12-04 | Start sound on first tap on phones; clear cancelled swipe | review for Dan |
| #39 | claude/content-check | yes | 2026-12-04 | Check story/prayer data without a browser | review for Dan |
| #38 | claude/gate-a11y | yes | 2026-12-04 | Grown-ups gate: keyboard, screen reader, Escape, Back | review for Dan |
| #37 | claude/offline-narration | yes | 2026-12-04 | Cache narration clips offline (206 fix) | continue (Windows path fix) |
| #34 | store/free-to-play-1.0 | yes | 2026-11-27 | Store pages for free-to-play 1.0 (base `store/paid-1.0`, already merged via #17) | review for Dan |
| #33 | weekend/free-to-play-shop | yes | 2026-12-06 | Free to play, 4 products $2-$6.49, Play Billing on Android | review for Dan |
| #28 | torah/everything-pack | no | 2026-11-19 | Torah Story Pals Everything Pack (base `feat/torah-version`) | leave |
| #26 | testflight/1.0.0-9 | no | 2026-11-17 | Build number 9 for TestFlight | leave (superseded by `claude/bsp-build-numbers` if Dan agrees) |

## Next tasks
1. Make PR #37's offline test pass on Windows. Branch from `claude/offline-narration` and normalise path separators in `tests/offline.test.mjs` only.
   Done when: `npm test` (all 7 suites plus the offline test) passes locally, the comparison no longer depends on `\` vs `/`, and the PR's CI check is green. Say in the PR which OS actually ran `npm test`, and whether Windows was run.
2. Retake store screenshots 01-map and 07-friendship-sea (iphone-6.9, iphone-6.3, play-phone) with `tools/store-shots.mjs` on a branch that combines `claude/store-ready-1204` and `claude/bsp-phone-map-fit`.
   Done when: the new shots show the whole map without scrolling, and `npm test` passes on that branch.
3. Write the next issue #7 story (Let the Little Children Come, Mark 10:13-16), but only after Dan says new stories are wanted now. Follow `docs/CREATOR-CANON.md` and the "How each story ships" list in issue #7. No voices.
   Done when: `npm test` passes with the new story count and the REFS line.

## Waiting on Dan
- Confirm the 12-06 pause is lifted, and the real launch date (Dec 5 vs Dec 11).
- Which source ships: merges in order #40, #42, `claude/bsp-phone-map-fit`, `claude/bsp-build-numbers`; #34 only if still wanted now that #17 is merged; #33 only if the Android shop ships now.
- Whether to open draft PRs for the pushed branches without PRs (phone-map-fit, build-numbers, unlock-voice-lines, music-stings, elevenlabs-sfx).
- Everything Pack price ($6.49 now vs #43's $4.99; on 12-05 Dan said "a bundle of about $7").
- iOS: Apple Kids Category yes/no (cannot be undone); age-rating answers. (Free-with-purchases was answered on 12-05.)
- Play target audience (saved as 13+; the children's-ages form will not advance; Little Bible Adventures was rejected for this).
- Native check of the Spanish text.
- App Store Connect sign-in, iOS build/upload from a Mac, IAP prices, App Privacy form, review contact details and notes, screenshots upload.
- Play signed bundle (upload key on the Windows PC, issue #36), upload, review, Data safety form.
- Any ElevenLabs recording (credits).

## Rules
- Work on a new branch named codex/<short-topic>-<MMDD>, open a DRAFT pull request, never merge, never push to the default branch, never force-push, never delete branches.
- No store uploads or submissions (App Store, Google Play, Amazon, Steam, itch), no store-console changes, no sign-ins, no purchases, no spending, no API keys or secrets in files, prompts or commits.
- No deleting user files or assets. Git LFS for binaries where the repo uses it.
- Report what actually ran and passed; never claim a test passed that was not run.
- Fat Cat Cruz is Claude's lane: do not touch the FatCatCruz-Game repo.
- Commit trailer: none required; say in the PR body that Codex wrote it.

## Unknowns
- Store states after 2026-12-05/12-06.
- Whether Dan has lifted the 12-06 pause; which launch date is real.
- I did not run `npm test`. Results come from the 12-06 Windows report. GitHub CI checks are green on all 10 open PRs (2026-12-08), but CI on main runs only 3 of the 7 suites.
- Whether the three branches without PRs (voice lines, music stings, SFX) are wanted; they spent ElevenLabs credits.
- Whether issue #7's story queue is still current; the repo's CLAUDE.md workflow (handoff issues, machine claims) may need a Codex version.
- Whether PR #26's build 9 is the build already in TestFlight (#25 comments say so; not verified).
