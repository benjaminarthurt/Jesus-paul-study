import { primaryUrlIsTrusted } from "./passage-search.mjs";

export const webpEdition = "World English Bible, Protestant edition (WEBP)";

function readRange(passage, chapters) {
  if (!primaryUrlIsTrusted(passage.sourceUrl)) return [];
  const parts = / (\d+):(\d+)(?:[–-](?:(\d+):)?(\d+))?$/.exec(passage.reference);
  const source = /\/([A-Z0-9]{3})(\d{2})\.htm$/.exec(passage.sourceUrl);
  if (!parts || !source) return [];
  const startChapter = Number(parts[1]);
  const startVerse = Number(parts[2]);
  const endChapter = Number(parts[3] ?? parts[1]);
  const endVerse = Number(parts[4] ?? parts[2]);
  if (startChapter !== Number(source[2]) || endChapter < startChapter || startVerse < 1) return [];

  const verses = [];
  for (let chapter = startChapter; chapter <= endChapter; chapter++) {
    const text = chapters[source[1] + String(chapter).padStart(2, "0")];
    const first = chapter === startChapter ? startVerse : 1;
    const last = chapter === endChapter ? endVerse : text?.length;
    if (!text || last < first || last > text.length) return [];
    for (let verse = first; verse <= last; verse++) {
      verses.push({ chapter, verse, text: text[verse - 1] });
    }
  }
  return verses;
}

export function webpExcerpt(passage, chapters) {
  if (passage.id === "ro-16-17-27" && passage.reference === "Romans 16:17–27") {
    // WEBP prints the closing doxology at the end of Romans 14.
    const closing = readRange({ ...passage, reference: "Romans 16:17–24" }, chapters);
    const doxology = readRange({
      reference: "Romans 14:24–26",
      sourceUrl: "https://ebible.org/engwebp/ROM14.htm"
    }, chapters);
    return closing.length && doxology.length ? [...closing, ...doxology] : [];
  }
  return readRange(passage, chapters);
}

export function webpVerseHref(chapterUrl, excerpt) {
  if (!primaryUrlIsTrusted(chapterUrl)) return null;
  const first = excerpt[0];
  if (!first) return chapterUrl;
  const url = chapterUrl.replace(/\d{2}\.htm$/, String(first.chapter).padStart(2, "0") + ".htm");
  return first.text ? url + "#V" + first.verse : url;
}

export function webpChapterLinks(chapterUrl, excerpt) {
  return excerpt.flatMap((verse, index) => {
    if (verse.chapter === excerpt[index - 1]?.chapter) return [];
    const href = webpVerseHref(chapterUrl, [verse]);
    return href ? [{ chapter: verse.chapter, href }] : [];
  });
}
