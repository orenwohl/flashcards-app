import { describe, expect, it } from 'vitest';
import { VOCABULARY } from '../data.ts';
import { TAXONOMY } from '../taxonomy.ts';

const HEBREW = /\p{Script=Hebrew}/u;
// Niqqud combining marks: vowel points (U+05B0-U+05BC), shin/sin dots (U+05C1, U+05C2), and
// qamats qatan (U+05C7). \p{Script=Hebrew} alone passes bare consonants, so pointing is
// checked separately to require every word to actually carry niqqud.
const NIQQUD = /[ְ-ׇּׁׂ]/;

/** Every leaf the taxonomy implies: level name + 1-based type (null when single pack). */
function expectedLeaves(): Array<{ level: string; type: number | null }> {
  return TAXONOMY.flatMap((tier) =>
    tier.levels.flatMap((level): Array<{ level: string; type: number | null }> =>
      level.packCount === 1
        ? [{ level: level.name, type: null }]
        : Array.from({ length: level.packCount }, (_, i) => ({
            level: level.name,
            type: i + 1,
          })),
    ),
  );
}

describe('vocabulary seed data', () => {
  it('covers every taxonomy leaf exactly once (23 leaves)', () => {
    const leaves = expectedLeaves();
    expect(leaves).toHaveLength(23);
    const keys = VOCABULARY.map((e) => `${e.level}|${e.type ?? ''}`);
    expect(new Set(keys).size).toBe(keys.length); // no duplicate entries
    expect(keys.sort()).toEqual(
      leaves.map((l) => `${l.level}|${l.type ?? ''}`).sort(),
    );
  });

  it('has 8-12 pairs per leaf, Hebrew script prompts, non-empty English', () => {
    for (const entry of VOCABULARY) {
      expect(entry.pairs.length, `${entry.level}/${entry.type}`).toBeGreaterThanOrEqual(8);
      expect(entry.pairs.length, `${entry.level}/${entry.type}`).toBeLessThanOrEqual(12);
      for (const pair of entry.pairs) {
        expect(pair.hebrew, `${entry.level}/${entry.type}`).toMatch(HEBREW);
        expect(pair.english.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('has niqqud on every Hebrew word (pointed text, not bare consonants)', () => {
    for (const entry of VOCABULARY) {
      for (const pair of entry.pairs) {
        expect(pair.hebrew, `${entry.level}/${entry.type}: ${pair.hebrew}`).toMatch(NIQQUD);
      }
    }
  });

  it('has no duplicate Hebrew words within a pack', () => {
    for (const entry of VOCABULARY) {
      const words = entry.pairs.map((p) => p.hebrew);
      expect(new Set(words).size, `${entry.level}/${entry.type}`).toBe(words.length);
    }
  });
});
