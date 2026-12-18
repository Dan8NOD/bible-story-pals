# Phone map screenshots

This folder contains the 12 corrected map captures: `01-map.png` (Story Island)
and `07-friendship-sea.png` (Friendship Sea), in English and Spanish for each phone
size. They show the full map beside the navigation column. Smaller landscape
phones below 780 CSS pixels keep the existing scrolling layout so the story
buttons remain large enough to tap.

| Folder under `screenshots/<language>/` | Pixels | Build represented |
|---|---|---|
| `iphone-6.9/` | 2868 × 1320 | iOS, nothing purchased |
| `iphone-6.3/` | 2622 × 1206 | iOS, nothing purchased |
| `play-phone/` | 1920 × 1080 | Android, all stories open |

The iOS maps show the existing purchase padlocks and stars only for the three
free stories. The Play maps follow this checkout's Android behavior. These are
replacement map images only; the other five screens and tablet sets from the
earlier store draft are not included here.

## Reproduce

```sh
npm ci
npx playwright install chromium
npm run screenshots:phones
```

The command captures both maps in both languages at all three phone sizes.
`tools/store-shots.mjs` also supports individual size, language and screen names,
for example `node tools/store-shots.mjs iphone-6.3 es 01-map`.
CI regenerates these maps on Linux and Windows and attaches them with the
play-through screenshots as `screenshots-<OS>` artifacts.

## Source and checks

The PNGs were reused byte-for-byte from [PR #45](https://github.com/Dan8NOD/bible-story-pals/pull/45),
commit `1e7ec42d3c457994e1e66fd606003683b0660c75`, together with its landscape
home CSS, layout regression and capture script. They were not retaken overnight:
the local sandbox blocks Chromium startup with `bootstrap_check_in ... Permission
denied (1100)`, and browser control was unavailable. All 12 files were opened for
visual review and checked for exact pixel dimensions, RGB format and size.

The same overnight pass brings the offline narration work from
[PR #37](https://github.com/Dan8NOD/bible-story-pals/pull/37) into this checkout,
with the URL-path correction from [PR #46](https://github.com/Dan8NOD/bible-story-pals/pull/46).
Coordinate these overlapping drafts when choosing a merge order. The unrelated
first-touch audio changes, listings, privacy drafts and store graphics in #45
were not included.

Before upload, check the final native build on real phones, including safe-area
insets and Spanish text. Headless captures use zero safe-area insets. In the
Story Island captures, the top row still crowds the map's small instruction
line; the story buttons, names and navigation are visible. Store uploads and
native builds were not performed.
