# Google Play listing: Bible Story Pals · Amiguitos de la Biblia (draft for Dan)

Paste these into Play Console under **Grow users → Store presence → Main store listing**: English (United States) as the default, plus a translation for **Spanish (Latin America) – es-419**. The counts were checked with a script against Play's limits on 2026-12-04. Spanish was not reviewed by a native speaker.

The name and short descriptions come from `docs/google-play.md`, unchanged. The full description is the App Store description from PR #17/#34, with two changes. The two purchase sections are replaced by "Everything included", as that doc asks, because the Android build on `main` sells nothing. A "Voice-guided prayers" section is added, because the three prayers are in the app on `main` (`js/prayers.js`) and the App Store text does not list them. **If the free-to-play shop (PR #33) ships on Android, replace that section with the purchase text from PR #34, and run `node tools/store-shots.mjs --play-shop`.**

| Field (limit) | English (United States) | Spanish (Latin America) |
|---|---|---|
| App name (30) | `Bilingual Bible Story Pals` (26) | `Amiguitos de la Biblia` (22) |
| Short description (80) | `Fifteen Bible stories read aloud in English, Spanish or both, for ages 3 to 6.` (78) | `Quince historias bíblicas en voz alta en español, inglés o ambos. De 3 a 6 años.` (80) |
| Full description (4000) | below (1883) | below (2089) |

No field uses "free", "best", "#1", a price or a call to action (Play metadata policy).

## Full description, English (1883 characters)

```
Bilingual Bible Story Pals brings fifteen favorite Bible stories to life for little ones, read aloud in English, Spanish, or both.

Every page is narrated, so children don't need to read. Each story ends with a gentle mini-game that practices early-learning skills. Nobody can lose: a wrong tap just wiggles.

STORY ISLAND
• God Made the World: tap sparkles to make the sun, trees and animals
• Noah's Big Boat: bring the animals in two by two
• Baby Moses: steer the basket down the river
• David the Brave: pick five smooth stones
• God Is My Shepherd (Psalm 23): tap the path home
• Jonah and the Big Fish: pop the colored bubbles
• Daniel and the Lions: put the lions to sleep
• Baby Jesus Is Born: light the stars 1 to 5
• Jesus Is Baptized: a memory match about the Father, the Son and the Holy Spirit
• Jesus Calms the Storm: tap the storm clouds away
• Jesus Feeds Everyone: gather 5 loaves and 2 fish
• The Lost Sheep: play hide-and-seek behind the bushes

FRIENDSHIP SEA
• The Big Catch: fill Peter's boat with fish
• The Good Samaritan: bring the hurt man what he needs
• Zacchaeus Climbs a Tree: find him in the leaves

VOICE-GUIDED PRAYERS
• Thank You, God
• Goodnight, God
• God Bless the People I Love
A voice reads each line, then it's your child's turn to say it.

MADE FOR FAMILIES
• English, Español, or EN + ES, which reads every page in both languages. Great for bilingual homes and dual-language classrooms.
• Counting, colors, numbers, memory and new words in two languages
• Gold stars to collect on the map
• Plays offline, even on a plane or in the car
• A grown-ups area with Bible references for each story and tips for talking together

EVERYTHING INCLUDED
All fifteen stories and three guided prayers are in the app. There is nothing to buy.

SAFE BY DESIGN
No ads. No accounts. No tracking. No data collected. Nothing your child does leaves the device.
```

## Full description, Spanish (2089 characters)

```
Amiguitos de la Biblia da vida a quince historias bíblicas favoritas para los más pequeños, leídas en voz alta en español, en inglés o en los dos idiomas.

Cada página se narra, así que los niños no necesitan saber leer. Cada historia termina con un minijuego tranquilo que practica habilidades tempranas. Nadie pierde: si tocan mal, solo se mueve un poquito.

ISLA DE LAS HISTORIAS
• Dios Creó el Mundo: toca los destellos para crear el sol, los árboles y los animales
• El Gran Barco de Noé: sube a los animales de dos en dos
• El Bebé Moisés: guía la canasta por el río
• David el Valiente: escoge cinco piedras lisas
• Dios Es Mi Pastor (Salmo 23): toca el camino a casa
• Jonás y el Gran Pez: revienta las burbujas de colores
• Daniel y los Leones: haz dormir a los leones
• Nace el Niño Jesús: enciende las estrellas del 1 al 5
• El Bautismo de Jesús: un juego de memoria sobre el Padre, el Hijo y el Espíritu Santo
• Jesús Calma la Tormenta: toca las nubes de tormenta
• Jesús Alimenta a Todos: junta 5 panes y 2 peces
• La Oveja Perdida: juega a las escondidas detrás de los arbustos

MAR DE LA AMISTAD
• La Gran Pesca: llena de peces la barca de Pedro
• El Buen Samaritano: lleva al hombre herido lo que necesita
• Zaqueo Sube a un Árbol: encuéntralo entre las hojas

ORACIONES GUIADAS POR VOZ
• Gracias, Dios
• Buenas noches, Dios
• Dios bendiga a quienes amo
Una voz lee cada línea y luego le toca a su hijo decirla.

HECHO PARA LAS FAMILIAS
• Español, English o EN + ES, que lee cada página en los dos idiomas. Ideal para hogares bilingües y salones de doble idioma.
• Contar, colores, números, memoria y palabras nuevas en dos idiomas
• Estrellas de oro para coleccionar en el mapa
• Funciona sin internet, en el avión o en el carro
• Un área para adultos con las citas bíblicas de cada historia y consejos para conversar juntos

TODO INCLUIDO
Las quince historias y las tres oraciones guiadas vienen en la app. No hay nada que comprar.

SEGURO DESDE EL PRINCIPIO
Sin anuncios. Sin cuentas. Sin rastreo. No se recopilan datos. Nada de lo que hace su hijo sale del dispositivo.
```

## Release notes for 1.0.1 (versionCode 2)

Play's limit is 500 characters per language. Paste this block into **Release notes** on the release:

```
<en-US>
Bigger stars on phones: when a game has many stars, they now stand two by two so every star stays big and easy to see.
</en-US>
<es-419>
Estrellas más grandes en los teléfonos: cuando un juego tiene muchas estrellas, ahora se acomodan de dos en dos para que se vean grandes.
</es-419>
```

If the bundle is built after PR #40 merges (sound on the first tap), add one line to each language: "Sound now starts on the very first tap." / "El sonido ahora empieza desde el primer toque."

## Alt text (140 characters each)

Play asks for alt text on each graphic. The screenshot names are the same in `store/screenshots/<en|es>/play-phone/` and `play-tablet/`. Each line fits both the phone and the tablet shot. The phone `01-map` cuts off the bottom row of stops, so its alt text does not give a number of stories.

| File | English | Spanish |
|---|---|---|
| `feature-graphic-en/es.png` | Bible Story Pals: Noah's ark, a sheep, a child, a lion, a giraffe and an elephant by a rainbow on a green hill. (111) | Amiguitos de la Biblia: el arca de Noé, una oveja, un niño, un león, una jirafa y un elefante junto a un arcoíris. (114) |
| `01-map.png` | Story Island map of Bible stories to pick from, gold stars on the first three, and a switch for English, Spanish or both. (121) | Mapa de la Isla de las Historias con historias bíblicas para escoger, estrellas de oro en las tres primeras y botones de idioma. (128) |
| `02-both-languages.png` | A page of God Made the World with the words in English and in Spanish under the animals by the sea. (99) | Una página de Dios Creó el Mundo con el texto en inglés y en español debajo de los animales junto al mar. (105) |
| `03-noah-game.png` | Noah's Big Boat game: tap the giraffes, elephants and sheep to bring them two by two into the ark. (98) | Juego del Gran Barco de Noé: toca las jirafas, los elefantes y las ovejas para subirlos de dos en dos al arca. (110) |
| `04-moses-game.png` | Baby Moses game: steer the basket down the river, past a rock, to catch the water-lily flowers. (95) | Juego del Bebé Moisés: guía la canasta por el río, pasando una roca, para atrapar las flores. (93) |
| `05-memory-match.png` | Memory match for Jesus Is Baptized: turn the cards over to find the matching pairs. (83) | Juego de memoria de El Bautismo de Jesús: voltea las cartas para encontrar las parejas. (87) |
| `06-reward.png` | Reward screen with a smiling gold star, confetti and the lesson: God keeps His promises. (88) | Pantalla de premio con una estrella sonriente, confeti y la lección: Dios cumple sus promesas. (94) |
| `07-friendship-sea.png` | Friendship Sea map with three islands: The Big Catch, The Good Samaritan and Zacchaeus Climbs a Tree. (101) | Mapa del Mar de la Amistad con tres islas: La Gran Pesca, El Buen Samaritano y Zaqueo Sube a un Árbol. (102) |

The icon needs no alt text: Play uses the app name.

## Contact details (Play: required)

- **Email:** the support address on `support.html`.
- **Website:** https://dan8nod.github.io/bible-story-pals/support.html
- **Privacy policy:** https://dan8nod.github.io/bible-story-pals/privacy.html. Read `store/privacy-answers.md` first: the page on `main` is out of date for iOS.
