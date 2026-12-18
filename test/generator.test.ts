import { describe, expect, it } from 'vitest';
import {
  ABV_MAX,
  ABV_MIN,
  INGREDIENTS_MAX,
  INGREDIENTS_MIN,
  VOLUME_MAX_ML,
  VOLUME_MIN_ML,
  generateCocktail,
  generateName,
  validateRecipe,
} from '../src/core/generator.js';
import { ALL_INGREDIENTS } from '../src/data/ingredients.js';
import { GLASS_LABELS, METHOD_LABELS } from '../src/core/types.js';

function seededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe('cocktail generator', () => {
  it('generates 1000 valid recipes within limits', () => {
    const rng = seededRng(42);
    for (let i = 0; i < 1000; i++) {
      const c = generateCocktail({ rng });
      expect(validateRecipe(c), `recipe ${i}: ${c.name}`).toEqual([]);
      const total = c.ingredients.reduce((s, x) => s + (x.ml ?? 0), 0);
      expect(total).toBeGreaterThanOrEqual(VOLUME_MIN_ML);
      expect(total).toBeLessThanOrEqual(VOLUME_MAX_ML);
      expect(c.abv).toBeGreaterThanOrEqual(ABV_MIN);
      expect(c.abv).toBeLessThanOrEqual(ABV_MAX);
      expect(c.ingredients.length).toBeGreaterThanOrEqual(INGREDIENTS_MIN);
      expect(c.ingredients.length).toBeLessThanOrEqual(INGREDIENTS_MAX);
      expect(c.source).toBe('generated');
      expect(METHOD_LABELS[c.method]).toBeTruthy();
      expect(GLASS_LABELS[c.glass]).toBeTruthy();
      expect(c.garnish).toBeTruthy();
      expect(c.visual?.layers.length).toBe(c.ingredients.length);
      expect(c.visual?.glass).toBe(c.glass);
    }
  });

  it('never combines conflicting ingredients', () => {
    const rng = seededRng(7);
    const byName = new Map(ALL_INGREDIENTS.map((i) => [i.name, i]));
    for (let i = 0; i < 500; i++) {
      const c = generateCocktail({ rng });
      const ings = c.ingredients.map((x) => byName.get(x.name)!);
      for (const a of ings) {
        for (const b of ings) {
          if (a.id === b.id) continue;
          expect(a.conflicts?.includes(b.id) ?? false, `${a.name} + ${b.name}`).toBe(false);
        }
      }
    }
  });

  it('names are unique against excluded set', () => {
    const rng = seededRng(1);
    const used = new Set<string>();
    for (let i = 0; i < 50; i++) {
      const name = generateName(rng, used);
      expect(used.has(name)).toBe(false);
      used.add(name);
    }
  });

  it('generateCocktail avoids excluded names', () => {
    const rng = seededRng(99);
    const excluded = new Set<string>();
    for (let i = 0; i < 20; i++) {
      const c = generateCocktail({ rng, excludeNames: excluded });
      expect(excluded.has(c.name)).toBe(false);
      excluded.add(c.name);
    }
  });
});
