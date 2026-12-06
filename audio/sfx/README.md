# Sound effects

Recorded with ElevenLabs (Sound Effects v3) on 2026-12-06 from the Dell (steammachine), through the ElevenLabs
connector. No API key was used or stored. `js/audio.js` plays these files and falls back to its synthesized version of
a sound when a file is missing or can't be decoded. `count` stays synthesized because it climbs a musical scale.
`sw.js` precaches the files for offline play.

To replace a sound, drop a new `<name>.mp3` here with the same name. The game skips leading silence and evens out
loudness by itself.

## Credit log

The ElevenLabs flow "Story Pals SFX and stings (Dell, Dec 2026)" has every take. Each prompt made 4 takes at 17 credits
a take (68 per sound). The kept take was picked by measuring each take: one clean hit, a quick start and a short tail.

| Sound | Prompt | Takes | Credits | Kept generation |
|---|---|---|---|---|
| pop | Soft cartoon bubble pop, bright and gentle, close-mic, very short | 4 | 68 | 1rwHh7OinilYVED0Cnia |
| tap | Tiny soft wooden tap, gentle UI button click for a children's app, very short | 4 | 68 | P1mJYIIl4jodqw8czsOH |
| ding | Bright two-note glockenspiel ding, correct answer chime, warm and gentle, short | 4 | 68 | ADSMnaZD51YVneUfcFq0 |
| boing | Playful cartoon spring boing, soft and friendly, falling pitch, short | 4 | 68 | OkkL2nadm5ZSbc1C25n2 |
| whoosh | Soft airy whoosh, gentle swipe sound, short | 4 | 68 | RlL3M4IsaNvsMCqAKfwS |
| splash | Small gentle water splash, playful, close-mic, short | 4 | 68 | 8WqkUuGqU5rtQ8NMfHij |
| bump | Soft muffled cartoon bump, cushioned low thud, gentle, very short | 4 | 68 | A0NuIKQsDiX9QDWKDMeW |
| page | Single paper storybook page turning, soft rustle, close-mic, short | 4 | 68 | I4TaBy8cU731FZpNtvI8 |
| tada | Short cheerful celebration jingle, glockenspiel and harp rising arpeggio ending on a warm major chord, gentle, two seconds | 4 | 68 | h0KwR9BExvFj9I6sNbAf |
| **Total** | | 36 | **612** | |

Account before this batch: 17,593 of 221,478 used (203,885 left). The Dell's share for December is 40,000.

## Music stings (2026-12-06)

Three short stings (eleven_music_v2_5, 2 takes each, 900 credits a take) replace the shared tada at three
moments: finishing a story (`story_done`), finishing a prayer (`prayer_done`) and unlocking stories (`unlocked`).
Missing files fall back to tada. ElevenLabs flow S4nHThuad8inrHVgCelE.

| file | prompt (short) | kept | discarded | credits |
|---|---|---|---|---|
| story_done.mp3 | joyful glockenspiel and celesta arpeggio, strings swell, bright major chord, 6 s | 3W0RgpXgxugps0F9INCq | X0pVR6qp5RqaV8ElkemL | 1,800 |
| prayer_done.mp3 | peaceful organ pad and harp, gentle bells, soft chord fading out, 6 s | IqTW7zZQMpXvGgZd4WpW | 6SRau00vMKPkVaPmveXx | 1,800 |
| unlocked.mp3 | sparkling harp glissando, chimes, short brass-and-strings flourish, 4 s | Tpb9guVo0Cnl19GuLxAz | i6pzTV0N6Hlq2c29AOPR | 1,800 |

Total 5,400 credits.
