import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Cocktail, VisualSpec } from '../src/core/types.js';
import { CocktailArt } from '../web/src/components/CocktailArt.js';
import { visualForCocktail } from '../web/src/visual.js';

const MARTINI: VisualSpec = {
  glass: 'martini',
  layers: [{ color: '#3B2314', ratio: 0.5 }, { color: '#C9A27A', ratio: 0.5 }],
  ice: 'none',
  garnish: ['cherry'],
  bubbles: false,
  cream: false,
};

function idsOf(html: string): string[] {
  return [...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]!);
}

describe('CocktailArt', () => {
  it('renders unique SVG ids across separate SSR renders', () => {
    const first = renderToStaticMarkup(React.createElement(CocktailArt, { spec: MARTINI }));
    const second = renderToStaticMarkup(React.createElement(CocktailArt, { spec: { ...MARTINI, glass: 'coupe' } }));
    const firstIds = idsOf(first);
    const secondIds = idsOf(second);
    expect(firstIds.length).toBeGreaterThan(0);
    expect(new Set(firstIds).size).toBe(firstIds.length);
    expect(new Set(secondIds).size).toBe(secondIds.length);
    expect(firstIds.some((id) => secondIds.includes(id))).toBe(false);
    // clip-path ссылается на clipPath, объявленный в этом же SVG
    for (const html of [first, second]) {
      const clipId = /<clipPath id="([^"]+)"/.exec(html)?.[1];
      expect(clipId).toBeTruthy();
      expect(html).toContain(`clip-path="url(#${clipId})"`);
    }
  });
});

const CLASSIC: Cocktail = {
  id: 'classic-test',
  source: 'classic',
  name: 'Тестовый хайбол',
  ingredients: [
    { name: 'Водка', amount: '60 мл' },
    { name: 'Лимонный сок', amount: '30 мл' },
    { name: 'Содовая', amount: '90 мл' },
    { name: 'Лёд', amount: '150 г' },
  ],
  method: 'build',
  glass: 'highball',
  glassLabel: 'Хайбол',
  garnish: 'Долька лайма',
};

describe('visualForCocktail', () => {
  it('использует готовую спеку новинки от генератора', () => {
    const visual: VisualSpec = {
      glass: 'coupe',
      layers: [{ color: '#123456', ratio: 1 }],
      ice: 'none',
      garnish: ['mint'],
      bubbles: true,
      cream: true,
    };
    const spec = visualForCocktail({ ...CLASSIC, source: 'generated', visual });
    expect(spec).toBe(visual);
  });

  it('собирает спеку классики из состава, метода и украшения', () => {
    const spec = visualForCocktail(CLASSIC);
    expect(spec.glass).toBe('highball');
    expect(spec.layers.map((l) => l.color)).toEqual(['#ecd878', '#e4d9c2', '#e7ddc2']);
    expect(spec.layers.reduce((sum, l) => sum + l.ratio, 0)).toBeCloseTo(1, 2);
    expect(spec.bubbles).toBe(true);
    expect(spec.ice).toBe('cubes');
    expect(spec.garnish).toEqual(['Долька лайма']);
    expect(spec.cream).toBe(false);
  });

  it('учитывает сливки и блендер', () => {
    const spec = visualForCocktail({
      ...CLASSIC,
      ingredients: [
        { name: 'Кофейный ликёр', amount: '15 мл' },
        { name: 'Сливки 10%', amount: '60 мл' },
        { name: 'Водка', amount: '15 мл' },
      ],
      method: 'blend',
      glass: 'hurricane',
      glassLabel: 'Харрикейн',
      garnish: undefined,
    });
    expect(spec.ice).toBe('crushed');
    expect(spec.cream).toBe(true);
    expect(spec.garnish).toEqual([]);
    expect(spec.layers.at(-1)?.color).toBe('#ecdcc0');
    expect(spec.layers.reduce((sum, l) => sum + l.ratio, 0)).toBeCloseTo(1, 2);
  });
});
