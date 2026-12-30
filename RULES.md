# Weekly Story Rules

Fluenta teaches English to Turkish speakers. This repository holds the stories the app downloads each week. `feed.json` is the only file the app reads, plus the pictures under `img/`.

## Choosing the level

Let `n` be the number of stories already in `feed.json`. Use position `n mod 8` of this sequence:

B1, A2, B2, B1, A2, C1, B2, A1

## Story format

Append one object to the `stories` array in `feed.json`. Never edit or remove earlier stories.

```json
{
  "id": "wk-2026-11-09",
  "publishedAt": "2026-11-09T06:00:00Z",
  "title": "The Wrong Suitcase",
  "trTitle": "Yanlış Bavul",
  "level": "B1",
  "category": "Gizem",
  "trSummary": "Two or three Turkish sentences that create curiosity and do not reveal the ending.",
  "body": "First paragraph.\n\nSecond paragraph.",
  "glossary": { "suitcase": "bavul" },
  "images": [
    { "after": 2, "alt": "Kısa Türkçe açıklama", "src": "https://raw.githubusercontent.com/HomerSapihen/fluenta-hikayeler/main/img/wk-2026-11-09-1.webp" }
  ],
  "imagePrompts": [
    { "after": 2, "alt": "Kısa Türkçe açıklama", "prompt": "English scene description" }
  ]
}
```

- `id` is `wk-` plus today's UTC date. `publishedAt` is the current UTC time.
- `category` is one of: Macera, Gizem, Bilim Kurgu, Aile, Dostluk, Tarih, Yolculuk, Aşk, Komedi, Doğa, Gerilim, İş Hayatı, Fantastik.
- `images` has exactly 3 entries, one per picture drawn by following `ART.md`: `{ "after": 2, "alt": "Kısa Türkçe açıklama", "src": "https://raw.githubusercontent.com/HomerSapihen/fluenta-hikayeler/main/img/wk-2026-11-09-1.webp" }`. `after` and `alt` match the same position in `imagePrompts`.
- `imagePrompts` also has exactly 3 entries and records what each picture shows.

## Text rules

- `title` is English, Each Main Word Capitalized. `trTitle` is Turkish, Her Ana Kelime Büyük Harfle.
- Word count limits are hard: A1 500-750, A2 700-950, B1 1000-1350, B2 1300-1650, C1 1500-1950.
- Paragraphs are separated by a blank line (`\n\n`). At least 12 paragraphs, each at most 110 words.
- The characters "—" and "–" are banned in every field. Dialogue uses curly double quotes: “Like this,” she said.
- Apostrophes are straight: don't, Maya's. The body contains no curly apostrophes and no straight double quotes.
- No emoji, lists or headings. Plain story text only.
- Turkish fields use correct Turkish characters (ç, ğ, ı, İ, ö, ş, ü).

## Level language

- A1: Very common words. Present simple, present continuous, simple "was/were", common regular past. Sentences of 5-10 words.
- A2: Past simple, going to, can/must, simple linked clauses (because, when, so). Sentences of at most 15 words.
- B1: Past continuous, present perfect, first and second conditional, everyday idioms.
- B2: Mixed tenses, passive, past perfect, phrasal verbs, reported speech, richer vocabulary.
- C1: Literary and fluent narration, nuance, irony, idioms, long well-built sentences.

## Quality

The goal is to keep the reader on the screen. Every story:

- Sets a hook in its first two sentences, moves through real scenes with plenty of dialogue and concrete detail, and ends with a real turn or a satisfying close.
- Never ends on a moral or lesson.
- Is completely original: not an adaptation of any book, film, series or folk tale. No real people, brands or company names.
- Suits readers aged 12 and up: no sexual content, gore, drugs or suicide, and no political or religious argument.
- Has a premise, setting and title clearly different from everything in `titles.txt` and `feed.json`. Vary names and settings; Turkish and international settings are both welcome.
- Avoids tired patterns: "little did she know", "a shiver ran down", "in that moment", old clocks, lighthouse keepers, and openings built on a mysterious letter.

## Glossary and image prompts

- `glossary`: 20-35 words that are hard for the level. Each key is one lowercase word exactly as it appears in the text. Each value is a short Turkish meaning that fits the context.
- `imagePrompts`: exactly 3, spread evenly. `after` is the zero-based index of the paragraph the picture follows. The first is within the first 3 paragraphs; the last comes before the final 2. Each `prompt` is 15-70 English words describing one striking scene, repeating how recurring characters look. No text, signs or logos in the picture, no style words, and no spoilers of the ending.
