import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { VisualSpec } from '../src/core/types.js';
import { CocktailArt } from '../web/src/components/CocktailArt.js';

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
