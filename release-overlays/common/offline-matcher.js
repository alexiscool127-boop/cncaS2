// Local-only passage ranking. Never selects answers or contacts a server.
(function (global) {
  "use strict";
  const stop = new Set((
    "a an and are as at be been being by can could did do does for from had has have " +
    "how if in into is it its may more most must of on or our should so than that the " +
    "their them there these this those through to was were what when where which who " +
    "why will with would you your all any each one two three four five six seven " +
    "answer answers best choose correct false following given identify indicate mark " +
    "option options question questions select statement statements true type types " +
    "according notes lecture example examples explain describe below above"
  ).split(" "));

  function tokenize(value) {
    const raw = String(value || "").normalize("NFKD").toLowerCase()
      .replace(/[\u0300-\u036f]/g, "").match(/[a-z][a-z0-9]{1,}|[0-9]{2,}/g) || [];
    return raw.filter(word => word.length > 2 && !stop.has(word)).map(word => {
      if (word.endsWith("ies") && word.length > 5) return word.slice(0, -3) + "y";
      if (word.endsWith("ing") && word.length > 6) {
        const base = word.slice(0, -3);
        return /([bcdfghjklmnpqrstvwxz])\1$/.test(base) ? base.slice(0, -1) : base;
      }
      if (word.endsWith("ed") && word.length > 5) return word.slice(0, -2);
      if (word.endsWith("s") && word.length > 4 && !word.endsWith("ss")) return word.slice(0, -1);
      return word;
    });
  }

  function splitPassages(records) {
    const entries = [];
    for (const record of Array.isArray(records) ? records : []) {
      if (typeof record?.text !== "string") continue;
      const title = String(record.title || "Notes").slice(0, 85);
      const section = String(record.section || "").slice(0, 75);
      const text = record.text.replace(/\s+/g, " ").trim();
      if (text.length < 15) continue;
      const sentences = text.match(/[^.!?;]+[.!?;]+(?=\s|$)|[^.!?;]+$/g) || [text];
      let current = "", last = "";
      const flush = () => {
        if (current.length > 14) entries.push({ title, section, text: current });
        current = "";
      };
      for (const raw of sentences) {
        const sentence = raw.trim();
        if (!sentence) continue;
        if (current && current.length + sentence.length > 500) {
          flush();
          // Slight overlap preserves definitions split across a chunk boundary.
          if (last.length < 130) current = last;
        }
        if (sentence.length > 550) {
          for (const chunk of sentence.match(/.{1,450}(?:\s|$)|.{1,450}/g) || [sentence]) {
            if (current) flush();
            current = chunk.trim();
            flush();
          }
          last = "";
        } else {
          current += (current ? " " : "") + sentence;
          last = sentence;
        }
      }
      flush();
      if (entries.length >= 5500) break;
    }
    return entries;
  }

  function build(records) {
    const passages = splitPassages(records).map(item => {
      const words = tokenize(item.text);
      return { ...item, words, terms: new Set(words), metadata: new Set(tokenize(item.title + " " + item.section)) };
    });
    const frequencies = new Map();
    for (const item of passages) for (const term of item.terms) {
      frequencies.set(term, (frequencies.get(term) || 0) + 1);
    }
    return { passages, frequencies };
  }

  function search(index, question, choices = [], limit = 3) {
    const query = [...new Set(tokenize(question))];
    if (!query.length || !index?.passages?.length) return [];
    const auxiliary = new Set(tokenize((Array.isArray(choices) ? choices : []).join(" ")));
    const n = index.passages.length;
    const scored = [];
    const idf = term => Math.log(1 + (n - (index.frequencies.get(term) || 0) + 0.5) / ((index.frequencies.get(term) || 0) + 0.5));
    for (const passage of index.passages) {
      const matched = query.filter(term => passage.terms.has(term));
      if (!matched.length) continue;
      const strong = matched.some(term => term.length >= 5 && idf(term) > 1.2);
      if (matched.length < 2 && !(query.length <= 3 && strong)) continue;
      let score = matched.reduce((sum, term) => sum + idf(term), 0);
      score *= 1 + 0.8 * matched.length / query.length;
      score += matched.filter(term => passage.metadata.has(term)).length * 0.3;
      // Adjacent query terms are stronger evidence than scattered topic words.
      const queryPairs = query.slice(1).map((term, i) => [query[i], term]);
      for (const [first, second] of queryPairs) {
        if (passage.words.some((word, i) => word === first && passage.words.slice(i + 1, i + 5).includes(second))) score += 0.85;
      }
      score += [...auxiliary].filter(term => passage.terms.has(term)).slice(0, 4).length * 0.11;
      if (!strong && matched.length < 3) score *= 0.7;
      scored.push({ title: passage.title, section: passage.section, text: passage.text, score, matched: matched.length });
    }
    scored.sort((a, b) => b.score - a.score || b.matched - a.matched);
    const selected = [];
    for (const item of scored) {
      if (selected.some(previous => previous.text === item.text ||
        (previous.title === item.title && previous.text.slice(0, 90) === item.text.slice(0, 90)))) continue;
      selected.push(item);
      if (selected.length >= Math.max(1, Math.min(limit, 5))) break;
    }
    return selected;
  }
  global.MoodleNotesMatcher = { tokenize, splitPassages, build, search };
})(globalThis);
