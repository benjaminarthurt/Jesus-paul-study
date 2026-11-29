import books from "../../research/index/books.json";
import queue from "../../research/index/teaching-extraction-queue.json";
import { gospelUnitAnchor } from "./gospel-unit.mjs";

export const gospels = books.filter(book => book.group === "gospels");
export const units = queue.flatMap(row => {
  const audit = row.gospelAudit;
  if (!audit) return [];
  const chapter = Number(row.passageId.split("-")[1]);
  return audit.units.map(unit => ({
    ...unit, bookId: row.bookId, chapter, disposition: audit.disposition,
    href: `/passages/${row.passageId}/#${gospelUnitAnchor(unit)}`
  }));
}).sort((a, b) => a.chapter - b.chapter || a.startVerse - b.startVerse || a.endVerse - b.endVerse);

export const forms = [...new Set(units.map(unit => unit.form))].sort();
