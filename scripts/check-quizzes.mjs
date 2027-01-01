/**
 * Checks every quiz in src/data/quizzes.ts: run `node scripts/check-quizzes.mjs`.
 * The words of each right answer should be in the verse it points to. Ones that aren't are listed with the verse, to read by eye.
 */
import { DatabaseSync } from 'node:sqlite';

import { QUIZZES } from '../src/data/quizzes.ts';

const db = new DatabaseSync(new URL('../assets/bible/bible-v1.db', import.meta.url).pathname, { readOnly: true });
const find = db.prepare('SELECT text FROM verses WHERE version = ? AND book = ? AND chapter = ? AND verse BETWEEN ? AND ? ORDER BY verse');
const SMALL = new Set(['a', 'an', 'the', 'of', 'to', 'in', 'on', 'he', 'she', 'they', 'his', 'her', 'their', 'our', 'by', 'at', 'as', 'was', 'that', 'it', 'is', 'and', 'for', 'him', 'them']);
const words = (text) => text.toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter((word) => word && !SMALL.has(word));

let broken = 0;
let toRead = 0;
const seen = new Set();
const fail = (message) => {
  broken += 1;
  console.log(`WRONG  ${message}`);
};

for (const quiz of QUIZZES) {
  for (const [question, answers, [book, chapter, from, to = from]] of quiz.rows) {
    const where = `${quiz.title}: ${question}`;
    if (seen.has(question)) fail(`${where} (asked twice)`);
    seen.add(question);
    if (new Set(answers).size !== answers.length) fail(`${where} (two answers are the same)`);
    const misses = [];
    for (const version of ['KJV', 'WEB']) {
      const text = find.all(version, book, chapter, from, to).map((row) => row.text).join(' ');
      if (!text) fail(`${where} (no such verse in ${version})`);
      const verse = words(text);
      const missing = words(answers[0]).filter((word) => !verse.some((found) => found.startsWith(word.slice(0, 4))));
      if (missing.length) misses.push(`   ${version} ${book}:${chapter}:${from} ${text}`);
    }
    if (misses.length) {
      toRead += 1;
      console.log(`READ   ${where} -> ${answers[0]}\n${misses.join('\n')}`);
    }
  }
}
console.log(`\n${QUIZZES.length} quizzes, ${seen.size} questions. ${broken} wrong, ${toRead} to read by eye.`);
process.exitCode = broken ? 1 : 0;
