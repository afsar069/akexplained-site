# Literary Theory, Cultural Studies, Indian Poetics and Key Terms card pictures

The series use the same cards (Literary Theory in `_data/literaryTheory.js`, Cultural Studies in
`_data/culturalStudies.js`, owner 2026-11-25) and the same rules. Pictures for Cultural Studies go
in `assets/cultural-studies/` instead of `assets/literary-theory/`; Indian Poetics (`_data/indianPoetics.js`, owner
2026-11-25) uses `assets/indian-poetics/`; Key Terms & Concepts (`_data/keyTerms.js`, owner 2026-11-25) uses
`assets/key-terms/`; everything else below is the same.

Two sets of cards can each carry a picture:

1. **The eight part cards** in the Literary Theory section of `/literary-criticism/`.
2. **The chapter cards** on each part page,
   `/literary-criticism/literary-theory/<part slug>/` — one card per chapter, the same
   shape as the part cards (owner, 2026-11-25).

The Literary Theory, Cultural Studies, Indian Poetics and Key Terms & Concepts parts have pictures on the hub.
Each chapter in these four series has its own picture on its part page.
A chapter without a picture shows its number on a plain tinted panel.

The eight History of Literary Criticism cards are the same size as the part cards (owner, 2026-11-25: "cards bade hai,
chhota karke ek line me 4 kar do"): the default four-column `.ltx-cards` grid (four, then three, two, one as the screen
narrows) with `partCardImageSizes`, four and four on a wide screen. Their files are in `assets/literary-criticism/`, named
after the slugs in `_data/criticismHistory.json`.

## Adding a picture

Two WebP files per card, in `assets/literary-theory/`:

    <name>.webp        480 x 300, under 200 KB
    <name>-240.webp    240 x 150, the same picture, smaller

For a part, `<name>` is that part's slug. For a chapter, use its own slug (the one that
will become `/notes/<slug>/`), so the file is easy to place later.

Then set `image` and `alt` on that part — or on that chapter — in `_data/literaryTheory.js`:

    image: "mind-and-myth",
    alt: "Painted interpretation of ...",

That is all. The card shows the picture, and the browser picks the smaller file on a
phone. A part card with a picture also gets a small "Part N" badge in its corner; a
chapter card has no badge, because the chapter number is printed right under the
picture. Nothing has to be done at once: a card with a picture and a card without sit
side by side without looking odd.

## The eight part slugs

    form-language-and-structure
    reader-and-meaning
    beyond-structure
    society-history-and-culture
    mind-and-myth
    gender-and-sexuality
    race-empire-and-nation
    postmodern-and-contemporary

The chapter slugs are listed in `_data/literaryTheory.js`, under each part.

## Rules these pictures follow

- WebP, 200 KB or less, at the sizes above (CLAUDE.md image rule). Check the exported
  file size, and look at the picture at card size before using it.
- The `alt` text says only what the picture shows (rule 2).
- A generated painting is described as a painted interpretation. It is never presented as
  a surviving historical object, a photograph, or an authentic portrait of a real person.
- These files are their own set. Do not reuse `assets/age-cards/` files here, and do not
  use these as article headers.

## Cultural Studies parts

    culture-class-and-ideology
    popular-culture-media-and-subculture
    identity-diaspora-and-globalisation

Its three part cards sit in one line of three on the hub page (`.ltx-cards-3`).

## Indian Poetics parts

    drama-rasa-and-the-schools
    alankara-guna-and-riti
    dhvani-vakrokti-and-auchitya
    later-systems-and-other-traditions
    medieval-indian-thought
    modern-indian-aesthetics
    nativism-the-margins-and-the-contemporary

Its chapter cards also show a list of subchapters (`sub` in the registry) under the thinkers line.

## Key Terms & Concepts parts

    figures-of-speech
    sound-metre-and-rhyme
    poetic-forms
    genres-and-modes
    drama-and-narrative
    rhetoric-and-general-terms
    terms-of-criticism
    terms-of-modern-theory

Its eight part cards sit in the default four-column grid (four and four), and its chapter cards show the terms
(`sub`) under the title, as in Indian Poetics. Pictures go in `assets/key-terms/`.

All 271 term strips across the eight parts have their own pictures. A term strip uses one
192 × 120 WebP, set by the term's name in `termArtwork` in `_data/keyTerms.js`. Its 56px thumbnail sits to the
left of the centred label.

On 4 December 2026, the remaining 238 pictures were added to match the original 33 Figures of Speech
thumbnails: small painted interpretations, with dark teal or navy backgrounds, warm gold and ivory,
and a distinct visual for each term. The original 33 files and mappings are preserved. The additions are
3,666–11,478 bytes each (1,804,536 bytes altogether), exported from seven original generated artwork sheets.
Only the individual WebP thumbnails are published; the sheets stay out of the repository. Alt text
describes the pictured scene and labels it a painted interpretation. Term names, order, article addresses
and live/coming-soon behaviour are unchanged.

## World Literature

The 14 region cards and 58 chapter cards use the same two sizes, in `assets/world-literature/`. Each illustration
represents its entry's place, genre or literary tradition. Their `image` and `alt` fields live in `_data/worldLiterature.js`.

## Article hero pictures

The article header uses a separate 2086 × 754 WebP. For the full-width treatment, use `hero-age hero-article-full`
and set `hero_image` to the article's own file. Keep the title area light on the left and the focal subject near the
right for phone cropping. Caption an imagined or representative scene with `hero_caption`.
