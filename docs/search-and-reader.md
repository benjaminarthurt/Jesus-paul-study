# Search, passage citations, and the parallel Bible reader

- `/search/` filters passage references, editorial summaries, and metadata by query, book, topic, corpus, review status, and textual cautions. The complete list is available without JavaScript. Search URLs can preserve the filters.
- `/passages/<id>/` is the permanent citation page for an indexed passage. It includes its WEBP excerpt, editorial summary, attribution, textual cautions when recorded, and related research. Verse text and citation links work without JavaScript.
- `/compare/?left=<id>&right=<id>` reads any two indexed passages side by side. The default excerpts are present in the static HTML. JavaScript handles selection, swapping, and browser history. The reader fetches only the excerpts requested, using static JSON from the same deployment. If an excerpt fails to load, its chapter link remains available.

The comparison displays the WEBP main text with chapter and verse labels. Editorial summaries and textual cautions are separate. The publisher's chapter pages provide footnotes and layout. For a cross-chapter selection, search opens at the first verse and the excerpt links to each chapter. The Romans 16:17–27 record keeps its existing reference and displays the closing doxology at Romans 14:24–26 with its printed WEBP verse numbers. If a range begins at a verse number omitted from the WEBP main text, the link opens the chapter.

## WEBP snapshot

eBible.org's [WEBP edition notice](https://ebible.org/details.php?id=engwebp) identifies the text as public domain and “World English Bible” as a trademark. The checked-in data contains the 260 New Testament chapters from the publisher's 2026-11-24 verse-per-line export. Verse wording and punctuation are preserved. Blank verse positions are retained as null so later verses keep their published numbering. The reader renders the verses covered by an indexed passage.

The [VPL archive](https://ebible.org/Scriptures/engwebp_vpl.zip) had SHA-256 `8970a1482027f9417305ed3a4ff5166548fb36ad2dcdad29c041de294c3ac506`. Its `engwebp_vpl.txt` had SHA-256 `a6df38da0fa7f92b7a5d249b14799dcfd583986db3fca0a3ab4c26857ca7d3f8`. The matching [HTML archive](https://ebible.org/Scriptures/engwebp_html.zip), used to check the `#V<n>` anchors, had SHA-256 `65f5f54371a349b1d6f5e66ed97fb1b5f098619124a262522f46f5a41dda8a77`. Those publisher URLs can change in place. To reproduce the committed data with those inputs, extract both archives and run:

```sh
node scripts/import-webp.mjs /path/to/engwebp_vpl.txt /path/to/extracted-html
```

## Deployment and checks

The GitHub Pages workflow builds and audits under the actual Pages base path, then verifies sample live routes, their canonical URLs, the stylesheet, and the deployed revision. The production root and canonical were checked at revision `28b699d8a1f8f2fcce9c5464047b4cab0f68ddee` on November 30, 2026. [Published site](https://benjaminarthurt.github.io/Jesus-paul-study/)

`npm run test:validator` checks coverage of indexed WEBP ranges, cross-chapter boundaries, omitted verses, and citation URLs. `npm run build && npm run test:site` checks built links and fragments. Research citations and historical claims still require independent review, and screen-reader and real-device verification remain separate from the build audit.
