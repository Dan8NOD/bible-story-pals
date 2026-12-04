# Store assets: Bible Story Pals · Amiguitos de la Biblia

Screenshots and Google Play graphics for the App Store and Google Play, made from the real game.

**Draft for Dan to check. Nothing here has been uploaded.**

## What to upload where

### App Store Connect

There are two localizations: **English (U.S.)** and **Spanish (Mexico)**. In each one, upload the seven files from the matching folder, in name order.

| Display class (Apple's name) | Pixels | English (U.S.) | Spanish (Mexico) |
|---|---|---|---|
| iPhone with Dynamic Island, large ("6.9-inch") | 2868 × 1320 | `screenshots/en/iphone-6.9/` | `screenshots/es/iphone-6.9/` |
| iPhone with Dynamic Island, medium ("6.3-inch") | 2622 × 1206 | `screenshots/en/iphone-6.3/` | `screenshots/es/iphone-6.3/` |
| iPad 13-inch (required: the app runs on iPad) | 2752 × 2064 | `screenshots/en/ipad-13/` | `screenshots/es/ipad-13/` |

The App Store icon is not in this folder. It is the 1024 × 1024 PNG in the iOS project, `ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png`, which has no alpha channel.

### Google Play Console

There are two listings: **English (United States) – en-US** and **Spanish (Latin America) – es-419**.

| Slot | Pixels | en-US | es-419 |
|---|---|---|---|
| App icon | 512 × 512, 32-bit PNG | `google-play/icon-512.png` | the same file |
| Feature graphic | 1024 × 500, 24-bit PNG, no alpha | `google-play/feature-graphic-en.png` | `google-play/feature-graphic-es.png` |
| Phone screenshots (16:9) | 1920 × 1080 | `screenshots/en/play-phone/` | `screenshots/es/play-phone/` |
| 7-inch and 10-inch tablet screenshots | 3840 × 2160 | `screenshots/en/play-tablet/` | `screenshots/es/play-tablet/` |

The listing text, release notes and alt text are in `google-play/listing.md`. The App privacy and Data safety answers are in `privacy-answers.md`.

## The seven screens

Every set has the same seven screens, in this order:

| File | What it shows |
|---|---|
| `01-map` | Story Island with three stories done (gold stars) and the Christmas Special banner |
| `02-both-languages` | A page of God Made the World in EN + ES mode, with English and Spanish captions together |
| `03-noah-game` | Noah's Big Boat, two animals already on board |
| `04-moses-game` | Baby Moses: the basket floats down the river, and one flower has been caught |
| `05-memory-match` | Jesus Is Baptized: a memory match with one pair found and one card turned over |
| `06-reward` | "You earned a star!" after Noah, with the lesson and confetti |
| `07-friendship-sea` | Friendship Sea, the second map |

`02-both-languages` is the same picture in the `en` and `es` folders, because EN + ES mode reads both languages.

**App Store sets show padlocks** on the stories that cost money, as the App Store build does with nothing bought (guideline 2.3.2: screenshots must make clear what needs a purchase). The memory game is a paid story, so for that one screen the script owns the Everything Pack. No screenshot shows a price.

**Google Play sets have no padlocks**, because the Android build on `main` sells nothing. If the free-to-play shop (PR #33) ships on Android, run the script again with `--play-shop`. That shows the padlocks on Play too.

## How they were made

Each set is a real run of the game, not a mock-up:

- `tools/store-shots.mjs` serves the repo locally and opens the game in headless Chromium at a viewport close to the real device.
- It plays to each screen: it taps animals onto the ark, steers the basket to a flower, and matches a pair.
- It saves an opaque PNG at the exact store size: the CSS viewport times the device scale.
- Saved progress (stars, language, map) is set through the game's own `localStorage` key, `bsp:v1`.
- For the App Store sets, a stand-in for the iOS `Unlocks` plugin reports what is owned. It is the same stand-in that `tests/unlocks.test.mjs` uses.
- On the reward screen, the confetti is frozen at the moment of capture, and only the pieces that cover the words or buttons are hidden.

`tools/store-graphics.mjs` draws the Play icon and feature graphics from the game's own vector art (`js/art.js`) and font. Nothing is upscaled.

| Task | Command |
|---|---|
| Install the browser once | `npx playwright install chromium` |
| Every screenshot, both languages | `node tools/store-shots.mjs` |
| One size and one language | `node tools/store-shots.mjs ipad-13 es` |
| One screen in every size | `node tools/store-shots.mjs 06-reward` |
| Play sets with padlocks | `node tools/store-shots.mjs --play-shop` |
| Icon and feature graphics | `node tools/store-graphics.mjs` |

The script stops with an error if the page logs one.

## Checks done on 2026-12-04

- **Pixel sizes:** every file was checked with `sips`, and each matches its slot exactly.
- **Alpha:**
  - All 70 screenshots and both feature graphics are 24-bit RGB with no alpha (PNG color type 2). The App Store rejects alpha in screenshots, and Play asks for 24-bit.
  - The Play icon is 32-bit RGBA (color type 6) as Play asks, and every pixel is opaque.
- **File size:** the largest screenshot is 2.5 MB, under Play's 8 MB limit. The Play icon is 60 KB, under its 1024 KB limit.
- **Real gameplay:** every image was opened and looked at. None shows a blank, loading or error screen.
- **Counts:**
  - App Store: 7 per set, within the limit of 1 to 10.
  - Play phone: 7, within the limit of 2 to 8.
  - Play tablet: 7, which meets the minimum of 4 and stays within 8.
- **No store-policy problems:** there are no device frames, no prices, and no "best", "#1" or "free" claims in any image.

## Not checked

- **Store previews:** the files have not been uploaded, so App Store Connect and Play Console have not shown how they look in their previews.
- **Spanish text:** a native speaker has not reviewed it.
- **Small phone layout:** on the Play phone shots (960 × 540 CSS pixels), the map's bottom row runs off the screen. The first row of stops also covers part of the "Tap a place on the map" line. That is how the game lays out at that size today, so the shots show it. On the same size, `07-friendship-sea` is scrolled down to fit the whole sea map, so the top of the app's title and sheep badge is cut off.

## Repo weight

This folder holds about 35 MB of PNGs, and `.gitattributes` already marks `*.png` as binary. The repo doesn't use Git LFS.

- `tools/stage-www.mjs` copies only the game files into the apps, so these images never go into the iOS or Android build.
- The GitHub Pages workflow publishes the whole repo (`path: .`), so once this is on `main` the images are also on the website.

If that is unwanted, the options are:

- keep them in a release asset or another repo, or
- publish Pages from a staged folder instead of the whole repo.
