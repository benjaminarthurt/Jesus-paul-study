// A reference may cross several passage records. The composite Mark 7 overview
// is a reading aid; its constituent passages carry the verse-level audits.
const names = { Matthew: "mt", Mark: "mk", Luke: "lk", John: "jn" };

export function buildCandidateIndex(sayings, passages) {
  const verses = new Map();
  for (const passage of passages) {
    if (!passage.sourceLayer.startsWith("jesus-") || passage.unitType === "composite") continue;
    const [book, chapter, start, end] = passage.id.split("-");
    for (let verse = Number(start); verse <= Number(end); verse++) {
      const key = [book, Number(chapter), verse].join("/");
      if (verses.has(key)) throw new Error("Ambiguous Gospel passage for " + key);
      verses.set(key, passage);
    }
  }

  const outgoing = new Map();
  const incoming = new Map();
  for (const saying of sayings) {
    const entries = [];
    for (const candidate of saying.parallels) {
      const match = /^(Matthew|Mark|Luke|John) (\d+):(\d+)(?:[–-](\d+))?$/.exec(candidate.reference);
      if (!match || names[match[1]] !== candidate.bookId) throw new Error("Invalid parallel reference on " + saying.id);
      const start = Number(match[3]);
      const end = Number(match[4] ?? match[3]);
      if (end < start) throw new Error("Reversed parallel range on " + saying.id);
      const targets = new Set();
      for (let verse = start; verse <= end; verse++) {
        const key = [candidate.bookId, Number(match[2]), verse].join("/");
        const passage = verses.get(key);
        if (!passage) throw new Error("Missing parallel target " + key + " on " + saying.id);
        targets.add(passage);
      }
      const entry = { saying, candidate, targets: [...targets] };
      entries.push(entry);
      for (const target of targets) {
        if (!incoming.has(target.id)) incoming.set(target.id, []);
        incoming.get(target.id).push(entry);
      }
    }
    outgoing.set(saying.id, entries);
  }
  return { outgoing, incoming };
}
