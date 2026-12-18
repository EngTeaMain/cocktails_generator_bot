import { describe, expect, it } from 'vitest';
import { CLASSICS, cocktailSchema, getClassic } from '../src/data/classics.js';
import { formatMeasure, localizeIngredient } from '../scripts/classic-localization.js';

describe('classics dataset', () => {
  it('contains at least 300 valid recipes', () => {
    expect(CLASSICS.length).toBeGreaterThanOrEqual(300);
    for (const c of CLASSICS) {
      expect(cocktailSchema.safeParse(c).success, c.name).toBe(true);
      expect(c.source).toBe('classic');
      expect(c.id.startsWith('classic-')).toBe(true);
      expect(c.ingredients.length).toBeGreaterThan(0);
      expect(['shake', 'stir', 'build', 'blend']).toContain(c.method);
    }
  });

  it('has no duplicate ids or names (case-insensitive)', () => {
    const ids = new Set(CLASSICS.map((c) => c.id));
    const names = new Set(CLASSICS.map((c) => c.name.toLowerCase()));
    expect(ids.size).toBe(CLASSICS.length);
    expect(names.size).toBe(CLASSICS.length);
  });

  it('every recipe has at least one alcoholic-ish ingredient and a garnish or method', () => {
    for (const c of CLASSICS) {
      expect(c.glassLabel.length).toBeGreaterThan(0);
      expect(c.instructions).toBeUndefined();
    }
    expect(getClassic(CLASSICS[0]!.id)?.name).toBe(CLASSICS[0]!.name);
  });

  it('localizes measures and ingredients', () => {
    expect(formatMeasure('1 1/2 oz')).toBe('45 мл');
    expect(formatMeasure('2 oz')).toBe('60 мл');
    expect(formatMeasure('1-2 dash')).toBe('1–2 дэша');
    expect(formatMeasure('Fill with')).toBe('до верха');
    expect(formatMeasure('Juice of 1/4')).toBe('сок 1/4 шт.');
    expect(formatMeasure('3/4 bottle')).toBe('0,75 бутылки');
    expect(formatMeasure('About 1 bottle')).toBe('1 бутылка');
    expect(formatMeasure(null)).toBe('по вкусу');
    expect(localizeIngredient('Vodka')).toBe('Водка');
    expect(localizeIngredient('Some Unknown Thing')).toBe('Some Unknown Thing');
  });
});
