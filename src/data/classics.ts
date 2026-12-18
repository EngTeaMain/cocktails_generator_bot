import { z } from 'zod';
import rawClassics from './classics.json' with { type: 'json' };
import type { Cocktail } from '../core/types.js';

const ingredientSchema = z.object({
  name: z.string().min(1),
  amount: z.string().min(1),
  ml: z.number().optional(),
  abv: z.number().optional(),
  color: z.string().optional(),
});

export const cocktailSchema = z.object({
  id: z.string().min(1),
  source: z.enum(['classic', 'generated']),
  name: z.string().min(1),
  ingredients: z.array(ingredientSchema).min(1),
  method: z.enum(['shake', 'stir', 'build', 'blend']),
  glass: z.enum(['rocks', 'highball', 'martini', 'coupe', 'hurricane', 'shot']),
  glassLabel: z.string().min(1),
  garnish: z.string().optional(),
  instructions: z.string().optional(),
  abv: z.number().optional(),
  visual: z
    .object({
      glass: z.enum(['rocks', 'highball', 'martini', 'coupe', 'hurricane', 'shot']),
      layers: z.array(z.object({ color: z.string(), ratio: z.number() })),
      ice: z.enum(['none', 'cubes', 'crushed']),
      garnish: z.array(z.string()),
      bubbles: z.boolean().optional(),
      cream: z.boolean().optional(),
    })
    .optional(),
});

const parsed = z.array(cocktailSchema).parse(rawClassics) as Cocktail[];
const byId = new Map(parsed.map((c) => [c.id, c]));

export const CLASSICS: readonly Cocktail[] = parsed;

export function getClassic(id: string): Cocktail | undefined {
  return byId.get(id);
}
