# Store assets: Bible Story Pals · Amiguitos de la Biblia

Screenshots and Google Play graphics for the App Store and Google Play, made from the real game.

**Draft for Dan to check. Nothing here has been uploaded.**

## What to upload where

### App Store Connect

There are two localizations: **English (U.S.)** and **Spanish (Mexico)**. In each one, upload the files from the matching folder.

- **iPad:** all seven, in name order.
- **iPhone (both sizes): not in name order.** In both iPhone sets, `01-map` and `07-friendship-sea` are cut off (see "Not checked" below). Upload `02` to `06` first, so a cut-off map is not the first screenshot. Then add `01` and `07` at the end, or leave them out; five screenshots is within Apple's limit of 1 to 10. Or fix the phone layout first and re-take the sets.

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
| `01-map` | Story Island with three stories done (gold stars) and the Christmas Special banner. Only the iPad and Play tablet shots show the whole map. The phone shots cut it off (see "Not checked"). |
| `02-both-languages` | A page of God Made the World in EN + ES mode, with English and Spanish captions together |
| `03-noah-game` | Noah's Big Boat, two animals already on board |
| `04-moses-game` | Baby Moses: the basket floats down the river, and one flower has been caught |
| `05-memory-match` | Jesus Is Baptized: a memory match with one pair found and one card turned over |
| `06-reward` | "You earned a star!" after Noah, with the lesson and confetti |
| `07-friendship-sea` | Friendship Sea, the second map. In the App Store sets, its three stories are locked and have no stars, so the counter reads 3/15 (on iPad; on the iPhones it is scrolled off screen). In the Play sets, The Big Catch has three stars (4/15), because the Android build sells nothing. |

`02-both-languages` is the same picture in the `en` and `es` folders, because EN + ES mode reads both languages.

**App Store sets show padlocks** on the stories that cost money, as the App Store build does with nothing bought (guideline 2.3.2: screenshots must make clear what needs a purchase). Only the three free stories (God Made the World, Noah, Baby Moses) have stars. No screenshot shows a price.

**`05-memory-match` shows paid content.** Jesus Is Baptized is a paid story, so for that one screen the script owns the Everything Pack, and no padlock shows. Under 2.3.2 the App Store description must then say which stories are purchases.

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
- **Real gameplay:** every image was opened and looked at. None shows a blank, loading or error screen. After review, the six App Store `07-friendship-sea` files (both iPhone sizes and iPad, en and es) were re-taken without stars on The Big Catch and opened again.
- **Counts:**
  - App Store: 7 per set, within the limit of 1 to 10.
  - Play phone: 7, within the limit of 2 to 8.
  - Play tablet: 7, which meets the minimum of 4 and stays within 8.
- **No store-policy problems:** there are no device frames, no prices, and no "best", "#1" or "free" claims in any image.

## Not checked

- **Store previews:** the files have not been uploaded, so App Store Connect and Play Console have not shown how they look in their previews.
- **Spanish text:** a native speaker has not reviewed it.
- **Small phone layout.** The home screen does not fit a phone on its side. This is how the game lays out today, so the shots show it. Fixing it is a design decision for Dan. Eight App Store files and four Play files are affected:

  | Set (CSS viewport) | `01-map` | `07-friendship-sea` |
  |---|---|---|
  | `iphone-6.9` (956 × 440), en and es | Only the first row of 4 stops shows, out of 12 on the island. The Christmas Special banner is cut to a red bar with no text at the bottom edge. The Baby Moses stop touches the "Tap a place on the map" line. | Scrolled so the whole header (title, language switch, star counter, map tabs) is off screen. Grey slivers of the tabs show at the top edge, and the two lower islands are cut at the bottom edge. |
  | `iphone-6.3` (874 × 402), en and es | The same, but the banner doesn't show at all. Apple lists this size as required. | The same as 6.9. |
  | `play-phone` (960 × 540), en and es | The bottom row of stops runs off the screen, so their names are cut. The first row covers part of "Tap a place on the map". | Scrolled down, so the top of the title and sheep badge is cut off. |

  On the iPhones the island map is about 1.75 times the screen height (776 of 440 and 707 of 402 CSS pixels), so no scroll position shows it all. The script does not shrink the page to fit, because then the shots would not show the app as it is. Upload the iPhone sets in the order given above.
- **Safe areas.** `css/style.css` uses `env(safe-area-inset-*)`, and `index.html` sets `viewport-fit=cover`. Headless Chromium reports those insets as 0. A real iPhone Pro or Pro Max on its side pulls the UI in from the sides (Dynamic Island) and the bottom (home indicator), so the phone layout would be tighter than the shots show. The inset values were not checked on a device or simulator.

## Repo weight

This folder holds about 35 MB of PNGs, and `.gitattributes` already marks `*.png` as binary. The repo doesn't use Git LFS.

- `tools/stage-www.mjs` copies only the game files into the apps, so these images never go into the iOS or Android build.
- The GitHub Pages workflow publishes the whole repo (`path: .`), so once this is on `main` the images are also on the website.

If that is unwanted, the options are:

- keep them in a release asset or another repo, or
- publish Pages from a staged folder instead of the whole repo.
