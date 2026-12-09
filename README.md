# Bible Story Pals · Amiguitos de la Biblia

A bilingual (English / Español) Bible story game for **pre-K and kindergarten** (ages 3–6).
Every page is read aloud, so kids don't need to read. Each story ends with a short mini-game
that practices early-learning skills. No one can lose; wrong taps just wiggle.

| # | Story | Mini-game | Skill |
|---|-------|-----------|-------|
| 1 | God Made the World · Dios Creó el Mundo | Tap sparkles to create sun, trees, animals… | Vocabulary (EN/ES words) |
| 2 | Noah's Big Boat · El Gran Barco de Noé | Tap the animals into the ark, two by two | Counting to 8 |
| 3 | Baby Moses · El Bebé Moisés | Steer the basket down the river, catch flowers | Fine motor, counting |
| 4 | David the Brave · David el Valiente | Pick five smooth stones | Counting to 5 |
| 5 | God Is My Shepherd · Dios Es Mi Pastor (Psalm 23) | Tap the path home: grass, water, cup, the shepherd's hand | Order, counting to 4 |
| 6 | Jonah and the Big Fish · Jonás y el Gran Pez | "Pop the red bubble!" | Colors |
| 7 | Daniel and the Lions · Daniel y los Leones | Tap each lion to put it to sleep | Counting |
| 8 | Baby Jesus Is Born · Nace el Niño Jesús | Tap stars 1-2-3-4-5 to light the way | Number recognition |
| 9 | Jesus Is Baptized · El Bautismo de Jesús | Memory match: God the Father, Jesus, the Holy Spirit | Memory, the Trinity |
| 10 | Jesus Calms the Storm · Jesús Calma la Tormenta | Tap the storm clouds to calm the sea | Counting |
| 11 | Jesus Feeds Everyone · Jesús Alimenta a Todos | Put 5 loaves and 2 fish in the basket | Counting to 7 |
| 12 | The Lost Sheep · La Oveja Perdida | Hide-and-seek behind the bushes | Searching, persistence |
| 13 | The Big Catch · La Gran Pesca | Tap the fish to fill Peter's boat | Counting to 7 |
| 14 | The Good Samaritan · El Buen Samaritano | Bring the hurt man a bandage, water, bread and a blanket | Vocabulary, kindness |
| 15 | Zacchaeus Climbs a Tree · Zaqueo Sube a un Árbol | Find Zacchaeus in the leaves | Searching |

Stories 1–12 are on **Story Island**. Stories 13–15 are the three ports of **Friendship Sea**. Each world has its own map and a tab above it.

**The Trinity** appears together in the baptism story, as Matthew 3:16–17 describes it: Jesus, the Holy Spirit as
a dove, and the Father as a voice from heaven. The Father is drawn as light pouring down, never as a person.

Finishing a story earns a gold star on the home screen.

### Voice-Guided Prayers · Oraciones guiadas

Three short prayers a family says together, opened from the **Voice-Guided Prayers** tab above the map. The voice
reads one line, then the screen shows **"Your turn! / ¡Ahora ustedes!"** with a filling bar while everyone says it
back, then moves on by itself. Pause holds the current step, the arrows step through by hand, and Listen starts the
line over. Every step has its own animated scene. With narration off, each line waits long enough for a grown-up to
read it aloud.

| Prayer | Passage | App Store build |
|---|---|---|
| Thank You, God · Gracias, Dios | Psalm 100:4 | Free |
| Goodnight, God · Buenas noches, Dios | Psalm 4:8 | Free |
| God Bless the People I Love · Dios bendiga a quienes amo (includes a pause to say the names of people you love) | Numbers 6:24 | $1, the price of one story |

The prayers are data in `js/prayers.js`. They don't earn stars, and on the website all three are open.

## What makes it kid-, parent-, and store-friendly

- **Three language modes:** English, Español, or **EN + ES**, which reads every page in both languages. That's great for bilingual homes and dual-language classrooms. On first launch it picks the device language.
- **Read-aloud narration** uses the device's built-in text-to-speech (`es-MX`/`es-US` preferred for Spanish), so there are no audio files and the whole app is **under 250 KB**.
- **Works offline** after the first visit (service worker). Installable as an app (PWA manifest + icons).
- **No ads, no accounts, no tracking, no network calls.** Progress is stored only on the device. This makes COPPA / Google Play "Designed for Families" / Apple Kids Category review straightforward. The website is free. In the App Store build the first **3 stories are free**, then a grown-up can buy any story for **$1** or everything left in a world for **$2** (see below).
- **Grown-ups area** sits behind a 3-second press-and-hold gate. It has narration and sound toggles, the language setting, Bible references for each story, parent tips, and a star reset.
- Big touch targets, swipe between pages, honors "reduce motion", and works on phones (portrait and landscape), tablets, Chromebooks and desktops.
- All art is hand-built SVG in `js/art.js`, with no emoji or stock images, so there are no licensing questions. The font (Baloo 2) is OFL-licensed and bundled.

## Run it

```bash
npm start             # or: python3 -m http.server 8080
# open http://localhost:8080
```

It is plain HTML/CSS/JS ES modules with no build step. Any static host works.

## Test it

Every pull request runs this automatically (`.github/workflows/test.yml`). To run it yourself:

```bash
npm install && npx playwright install chromium   # first time only
npm test
```

`tests/play-through.mjs` opens every story, reads every page, plays every mini-game to the
reward screen, checks language switching and phone layouts, and fails on any console error.
Add `--shots <dir>` to save a screenshot of every screen.

`npm run test:offline` runs the service-worker and narration-fallback checks in Node,
without a browser. URL paths in the precache check use forward slashes on every OS;
CI runs the complete suite on Linux and Windows.

## Publish it

**Web (fastest, free):** every push to `main` deploys to GitHub Pages through `.github/workflows/pages.yml`.
Turn it on once under **Settings → Pages → Source: GitHub Actions**. (Pages on a private repo needs a paid GitHub plan;
on a free plan, make the repo public or upload the folder to Netlify, Cloudflare Pages or Vercel.)
It must be served over HTTPS for offline/install to work.

**iOS (App Store / TestFlight):** the Capacitor project lives in `ios/` (bundle ID `com.dancruz.biblestorypals`,
iPad and iPhone, landscape only, version in Xcode's General tab). After changing the game:

```bash
npm install
npm run ios        # copies the game into www/ and syncs it into ios/
npm run ios:open   # opens Xcode: pick your team under Signing, Any iOS Device, Product → Archive
```

Inside the app, lines without a recorded clip are read by `@capacitor-community/text-to-speech` (the native iOS
voice) instead of the WebView's speech API, the Donate button stays hidden, and the service worker is off.
`ios/App/App/PrivacyInfo.xcprivacy` declares no tracking and no data collected. `npm run icons` also redraws the
1024×1024 app icon and the launch image from the game art.

**Unlocking stories (App Store build only).** God Made the World, Noah and Baby Moses are free. A locked story shows a padlock on the map and opens to a "Time to ask a grown-up!" screen offering that story, everything left in its world, or the **Everything Pack** ($6.49: every story and prayer, half of buying each one at $1). The grown-ups area sells the worlds and the pack too, and both screens can restore purchases. Buying sits behind a times-table question written in words and answered on a keypad, the kind of parental gate Apple's Kids Category asks for. `js/unlocks.js` holds the rules and `ios/App/App/UnlocksPlugin.swift` talks to StoreKit 2. What a family owns comes from the App Store's signed transactions, so purchases survive a reinstall, follow the family's Apple ID, and lock again after a refund. Ask to Buy approvals open the story as soon as they arrive. To try a purchase in the simulator without App Store Connect, run from Xcode: the shared `App` scheme uses `ios/App/App/Unlocks.storekit`.

In App Store Connect: accept the Paid Apps agreement (Business), then under the app go to **Monetization → In-App Purchases → +** and create these 16 **Non-Consumable** products, each with English and Spanish display names and a review screenshot of the unlock screen. Submit them with the app version.

| Product ID (`com.dancruz.biblestorypals.` + …) | Unlocks | Price |
|---|---|---|
| `world.island` | Everything on Story Island (9 paid stories) | $2.00 |
| `world.sea` | Everything on Friendship Sea (3 stories) | $2.00 |
| `story.david`, `story.psalm23`, `story.jonah`, `story.daniel`, `story.nativity`, `story.baptism`, `story.storm`, `story.loaves`, `story.sheep` | One Story Island story | $1.00 |
| `story.bigcatch`, `story.samaritan`, `story.zacchaeus` | One Friendship Sea story | $1.00 |
| `prayer.blessing` | The voice-guided prayer God Bless the People I Love | $1.00 |
| `bundle.everything` | Everything Pack: every story in both worlds and every prayer (half of the $13 they cost one by one) | $6.49 |

The game shows whatever price the App Store reports, so the buttons always match the tier you pick.

**Android (Google Play):** the Capacitor project lives in `android/` (package `com.dancruz.biblestorypals`,
landscape only, version in `android/app/build.gradle`). The Android build has no purchases: every story and
prayer is open. After changing the game:

```bash
npm install
npm run android          # copies the game into www/ and syncs it into android/
npm run android:open     # opens Android Studio, to run it on a device
npm run android:bundle   # builds the .aab for Google Play and says whether it is signed
```

The upload key stays outside this repo. [docs/google-play.md](docs/google-play.md) has the key setup, the
Play Console answers and the listing text.

Before submitting:
- Google Play: target the **Designed for Families** program, ages 5 & under / 6–8, with content rating "Everyone".
- Apple: Kids Category, ages 5 & under. Privacy "nutrition label": **Data Not Collected**.

## Voices (ElevenLabs)

Narration plays recorded ElevenLabs clips from `audio/` when they exist, and the device's own voice for any line
that hasn't been recorded yet. Clips are named by a hash of their text, so editing a line just falls back to the
device voice until it is recorded again.

```bash
export ELEVENLABS_API_KEY=...                  # elevenlabs.io → Profile → API keys
node tools/voices.mjs --list-voices            # pick a warm storyteller voice for each language
export ELEVENLABS_VOICE_EN=<id> ELEVENLABS_VOICE_ES=<id>
node tools/voices.mjs --dry-run --budget 499   # what it would record, and the cost
node tools/voices.mjs --budget 499             # record (never spends more than the budget)
```

Then bump `VERSION` in `sw.js` and commit `audio/`. Running it again continues where it stopped and never pays for
a line twice. Lines are recorded in priority order: the whole Creation story first, then shared lines (praise and
counting), then the voice-guided prayers (about 710 credits on Flash for all three, both languages), then the other
stories.

| Model | Credits/character | First story (EN + ES) | All 14 stories |
|---|---|---|---|
| `eleven_flash_v2_5` (default) | 0.5 | ~500 | ~5,200 |
| `eleven_multilingual_v2` (`--model`) | 1 | ~1,000 | ~10,400 |

`npm run test:voices` checks the script against a fake ElevenLabs server, so it costs no credits.

## Donations

Set `DONATE_URL` in `js/config.js` to your Ko-fi, Buy Me a Coffee, PayPal.me or Stripe payment link. A bilingual
"Support" section with a **Donate** button then appears in the grown-ups area, behind the hold-to-open gate, so
children can't reach it. It stays hidden inside the native App Store / Google Play builds: Apple and Google don't
allow external donation links in apps (except registered nonprofits). Use in-app "tip" purchases there if you want
in-app support later.

## Getting downloads (App Store Optimization)

- **Title:** `Bible Story Pals: Kids Bible` / Spanish listing `Amiguitos de la Biblia: Biblia para niños`.
  Localize the store listing in **both** English and Spanish (US + Mexico + Latin America). Spanish-language
  kids' Bible apps have far less competition than English ones.
- **Keywords:** kids bible, bible stories for kids, preschool, toddler, bilingual, español, biblia para niños,
  historias bíblicas, Noah's ark, Christian games.
- **Screenshots:** use the reward screen, Noah's ark game and the EN + ES caption. Run `node tests/play-through.mjs --shots shots/`
  to capture them all. `npm run screenshots:phones` captures both maps in English and Spanish at the
  three phone store sizes; see [the screenshot notes](store/README.md) for provenance and limitations.
- **No ads, 3 free stories** is the hook (the website stays free). Churches, Sunday schools, Christian preschools and homeschool co-ops share
  apps like this. A one-page flyer with a QR code to the web version is a cheap way to reach them.
- **Retention:** add a new story every few weeks (see roadmap) so families come back.

## Add a story

Stories are plain data in `js/stories.js`: pages with `{ en, es }` text, plus a scene made from art pieces
(`[art, x, y, scale, options, animation]` on a 1000×600 stage). Then pick one of three mini-game types:

- `collect`: tap items. Modes are `fly` (into a target), `reveal` (sparkle → new thing, says the word) and `transform` (e.g. lion → sleeping lion).
- `prompt`: "tap the ___" rounds (colors, numbers, shapes…).
- `steer`: drag to guide something and catch items.

Add the new file names to `sw.js` if you add files, and bump `VERSION` there whenever you ship changes.

## Roadmap ideas

- More stories: Adam & Eve's garden, Joseph's coat (colors), Easter morning.
- Recorded human narration (EN + ES) as an optional upgrade over device voices.
- Sing-along songs ("This Little Light of Mine" / "Esta lucecita").
- Coloring pages generated from the same SVG art.
- Sticker book screen for collected stars.

## Project layout

```
index.html            app shell
css/style.css         all styles + animations
js/main.js            screens: home, story, game, reward, prayers, grown-ups
js/stories.js         the 15 stories and the two worlds (bilingual text, scenes, game configs)
js/prayers.js         the 3 voice-guided prayers (bilingual lines, echo steps, scenes)
js/games.js           mini-game engine (collect / prompt / steer / memory / seek)
js/art.js             SVG characters, animals, props, backgrounds
js/audio.js           narration (Web Speech) + synthesized sound effects (Web Audio)
js/i18n.js, store.js  UI words, settings & progress
js/unlocks.js         App Store build: 3 free stories, then $1 a story or $2 a world; 2 free prayers, then $1 a prayer; $6.49 Everything Pack
ios/                  Capacitor iOS app (UnlocksPlugin.swift sells stories and worlds)
sw.js, manifest.webmanifest, icons/   offline + install
tests/play-through.mjs                end-to-end test
tools/make-icons.mjs                  regenerates the app icons from the art
```
