import { randomUUID } from 'node:crypto';
import {
  BASES,
  BITTERS,
  DAIRY,
  LIQUEURS,
  MIXERS,
  SOURS,
  SWEETS,
  type Ingredient,
} from '../data/ingredients.js';
import { NAME_ADJECTIVES, NAME_NOUNS } from '../data/names.js';
import {
  GLASS_LABELS,
  METHOD_STEPS,
  type CocktailIngredient,
  type GeneratedRecipe,
  type GlassId,
  type Method,
  type VisualSpec,
} from './types.js';

export type Rng = () => number;

export const VOLUME_MIN_ML = 80;
export const VOLUME_MAX_ML = 180;
export const ABV_MIN = 8;
export const ABV_MAX = 20;
export const INGREDIENTS_MIN = 3;
export const INGREDIENTS_MAX = 6;

const SHAKE_DILUTION = 1.2;
const STIR_DILUTION = 1.15;

function pick<T>(rng: Rng, arr: readonly T[]): T {
  const item = arr[Math.floor(rng() * arr.length)];
  if (item === undefined) throw new Error('Cannot pick from empty array');
  return item;
}

function randInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function chance(rng: Rng, p: number): boolean {
  return rng() < p;
}

function conflicts(a: Ingredient, b: Ingredient): boolean {
  return Boolean(a.conflicts?.includes(b.id) || b.conflicts?.includes(a.id));
}

function canUse(ing: Ingredient, chosen: Ingredient[]): boolean {
  return chosen.every((c) => c.id !== ing.id && !conflicts(ing, c));
}

function dashWord(n: number): string {
  if (n === 1) return 'дэш';
  if (n >= 2 && n <= 4) return 'дэша';
  return 'дэшей';
}

function addMl(
  chosen: Ingredient[],
  ing: Ingredient,
  ml: number,
): CocktailIngredient {
  chosen.push(ing);
  return {
    name: ing.name,
    amount: `${ml} мл`,
    ml,
    abv: ing.abv,
    color: ing.color,
  };
}

function addDashes(
  chosen: Ingredient[],
  ing: Ingredient,
  dashes: number,
): CocktailIngredient {
  chosen.push(ing);
  return {
    name: ing.name,
    amount: `${dashes} ${dashWord(dashes)}`,
    ml: dashes,
    abv: ing.abv,
    color: ing.color,
  };
}

function compatibleList(pool: Ingredient[], chosen: Ingredient[]): Ingredient[] {
  return pool.filter((i) => canUse(i, chosen));
}

export function computeAbv(parts: CocktailIngredient[], method: Method): number {
  let alcoholMl = 0;
  let totalMl = 0;
  for (const p of parts) {
    const ml = p.ml ?? 0;
    totalMl += ml;
    alcoholMl += (ml * (p.abv ?? 0)) / 100;
  }
  if (totalMl === 0) return 0;
  const dilution = method === 'shake' ? SHAKE_DILUTION : method === 'stir' ? STIR_DILUTION : 1;
  return Math.round((alcoholMl / (totalMl * dilution)) * 1000) / 10;
}

export function validateRecipe(cocktail: GeneratedRecipe): string[] {
  const errors: string[] = [];
  const totalMl = cocktail.ingredients.reduce((s, i) => s + (i.ml ?? 0), 0);
  if (totalMl < VOLUME_MIN_ML || totalMl > VOLUME_MAX_ML) {
    errors.push(`volume ${totalMl}ml out of ${VOLUME_MIN_ML}-${VOLUME_MAX_ML}`);
  }
  if (cocktail.ingredients.length < INGREDIENTS_MIN || cocktail.ingredients.length > INGREDIENTS_MAX) {
    errors.push(`ingredients ${cocktail.ingredients.length} out of ${INGREDIENTS_MIN}-${INGREDIENTS_MAX}`);
  }
  const recomputed = computeAbv(cocktail.ingredients, cocktail.method);
  if (recomputed < ABV_MIN || recomputed > ABV_MAX) {
    errors.push(`abv ${recomputed}% out of ${ABV_MIN}-${ABV_MAX}`);
  }
  if (recomputed !== cocktail.abv) {
    errors.push(`abv mismatch: stored ${cocktail.abv}, computed ${recomputed}`);
  }
  const names = new Set(cocktail.ingredients.map((i) => i.name));
  if (names.size !== cocktail.ingredients.length) {
    errors.push('duplicate ingredients');
  }
  return errors;
}

export function generateName(rng: Rng, exclude: ReadonlySet<string> = new Set()): string {
  for (let attempt = 0; attempt < 100; attempt++) {
    const name = `${pick(rng, NAME_ADJECTIVES)} ${pick(rng, NAME_NOUNS)}`;
    if (!exclude.has(name)) return name;
  }
  return `${pick(rng, NAME_ADJECTIVES)} ${pick(rng, NAME_NOUNS)} ${exclude.size + 1}`;
}

interface Draft {
  chosen: Ingredient[];
  ingredients: CocktailIngredient[];
  method: Method;
  glass: GlassId;
  garnish: string;
}

function addBitters(
  rng: Rng,
  chosen: Ingredient[],
  ingredients: CocktailIngredient[],
  p = 0.3,
): void {
  if (!chance(rng, p)) return;
  const candidates = compatibleList(BITTERS, chosen);
  if (candidates.length === 0) return;
  const b = pick(rng, candidates);
  ingredients.push(addDashes(chosen, b, randInt(rng, 1, 3)));
}

function buildSour(rng: Rng): Draft {
  const chosen: Ingredient[] = [];
  const ingredients: CocktailIngredient[] = [];
  const base = pick(rng, BASES);
  ingredients.push(addMl(chosen, base, randInt(rng, 40, 45)));

  const liqueurPool = compatibleList(LIQUEURS, chosen);
  const liqueur = chance(rng, 0.6) ? pick(rng, liqueurPool) : null;
  if (liqueur) {
    const ml = randInt(rng, 10, 15);
    ingredients.push(addMl(chosen, liqueur, ml));
  }

  const sours = compatibleList(SOURS, chosen);
  const sour = pick(rng, sours);
  const sourMl = randInt(rng, 15, 25);
  ingredients.push(addMl(chosen, sour, sourMl));

  const sweets = compatibleList(SWEETS, chosen);
  const sweet = pick(rng, sweets);
  ingredients.push(addMl(chosen, sweet, randInt(rng, 15, 20)));

  addBitters(rng, chosen, ingredients, 0.25);

  const glass: GlassId = pick(rng, ['coupe', 'rocks', 'martini']);
  const garnishBySour: Record<string, string> = {
    lemon_juice: 'Спираль лимонной цедры',
    lime_juice: 'Лаймовая долька',
    orange_juice: 'Апельсиновая долька',
    grapefruit_juice: 'Грейпфрутовая долька',
    pineapple_juice: 'Долька ананаса',
  };
  return {
    chosen,
    ingredients,
    method: 'shake',
    glass,
    garnish: garnishBySour[sour.id] ?? 'Лимонная долька',
  };
}

function buildHighball(rng: Rng): Draft {
  const chosen: Ingredient[] = [];
  const ingredients: CocktailIngredient[] = [];
  const base = pick(rng, BASES);
  ingredients.push(addMl(chosen, base, randInt(rng, 40, 50)));

  if (chance(rng, 0.55)) {
    const pool = compatibleList(LIQUEURS, chosen);
    const liqueur = pick(rng, pool);
    ingredients.push(addMl(chosen, liqueur, randInt(rng, 10, 15)));
  }

  const mixers = compatibleList(MIXERS, chosen);
  const mixer = pick(rng, mixers);
  ingredients.push(addMl(chosen, mixer, randInt(rng, 70, 100)));

  if (chance(rng, 0.65)) {
    const sours = compatibleList(SOURS, chosen);
    if (sours.length > 0) {
      ingredients.push(addMl(chosen, pick(rng, sours), randInt(rng, 15, 20)));
    }
  }
  if (chance(rng, 0.5)) {
    const sweets = compatibleList(SWEETS, chosen);
    if (sweets.length > 0) {
      ingredients.push(addMl(chosen, pick(rng, sweets), randInt(rng, 10, 15)));
    }
  }
  addBitters(rng, chosen, ingredients, 0.25);

  return {
    chosen,
    ingredients,
    method: 'build',
    glass: 'highball',
    garnish: pick(rng, ['Долька лайма', 'Лимонная долька', 'Веточка мяты', 'Апельсиновая долька']),
  };
}

function buildFizz(rng: Rng): Draft {
  const chosen: Ingredient[] = [];
  const ingredients: CocktailIngredient[] = [];
  const base = pick(rng, BASES);
  ingredients.push(addMl(chosen, base, randInt(rng, 40, 45)));

  const sours = compatibleList(SOURS, chosen);
  const sour = pick(rng, sours);
  ingredients.push(addMl(chosen, sour, randInt(rng, 15, 20)));

  const sweets = compatibleList(SWEETS, chosen);
  const sweet = pick(rng, sweets);
  ingredients.push(addMl(chosen, sweet, randInt(rng, 10, 15)));

  const mixers = compatibleList(MIXERS, chosen).filter((m) => m.carbonated);
  const mixer = pick(rng, mixers);
  ingredients.push(addMl(chosen, mixer, randInt(rng, 60, 80)));

  return {
    chosen,
    ingredients,
    method: 'build',
    glass: 'highball',
    garnish: sour.id === 'lime_juice' ? 'Долька лайма' : 'Лимонная долька',
  };
}

function buildCreamy(rng: Rng): Draft {
  const chosen: Ingredient[] = [];
  const ingredients: CocktailIngredient[] = [];
  const base = pick(rng, BASES);
  ingredients.push(addMl(chosen, base, randInt(rng, 40, 45)));

  const cream = DAIRY[0]!;
  ingredients.push(addMl(chosen, cream, randInt(rng, 20, 30)));

  const liqueurPool = compatibleList(LIQUEURS, chosen);
  const liqueur = pick(rng, liqueurPool);
  ingredients.push(addMl(chosen, liqueur, randInt(rng, 15, 20)));

  if (chance(rng, 0.6)) {
    const sweets = compatibleList(SWEETS, chosen);
    if (sweets.length > 0) {
      ingredients.push(addMl(chosen, pick(rng, sweets), randInt(rng, 10, 15)));
    }
  }

  return {
    chosen,
    ingredients,
    method: 'shake',
    glass: pick(rng, ['rocks', 'coupe']),
    garnish: 'Коктейльная вишня',
  };
}

function buildVisual(chosen: Ingredient[], draft: Draft): VisualSpec {
  const roleOrder: Record<string, number> = { sweet: 0, sour: 1, dairy: 2, liqueur: 3, base: 4, bitter: 4.5, mixer: 5 };
  const items = draft.ingredients.map((it, idx) => ({
    it,
    role: roleOrder[chosen[idx]?.role ?? 'base'] ?? 3,
  }));
  const totalMl = items.reduce((s, x) => s + (x.it.ml ?? 0), 0) || 1;
  const sorted = items.sort((a, b) => a.role - b.role);
  const garnishMap: Record<string, string> = {
    'Долька лайма': 'lime',
    'Лимонная долька': 'lemon',
    'Апельсиновая долька': 'orange',
    'Веточка мяты': 'mint',
    'Коктейльная вишня': 'cherry',
    'Спираль лимонной цедры': 'lemon',
    'Грейпфрутовая долька': 'orange',
    'Долька ананаса': 'pineapple',
  };
  return {
    glass: draft.glass,
    layers: sorted.map((x) => ({ color: x.it.color ?? '#CCCCCC', ratio: Math.round(((x.it.ml ?? 0) / totalMl) * 1000) / 1000 })),
    ice: draft.method === 'build' ? 'cubes' : 'none',
    garnish: [garnishMap[draft.garnish] ?? 'lemon'],
    bubbles: chosen.some((i) => i.carbonated),
    cream: chosen.some((i) => i.role === 'dairy'),
  };
}

export interface GenerateOptions {
  rng?: Rng;
  excludeNames?: ReadonlySet<string>;
}

const TEMPLATES: Array<(rng: Rng) => Draft> = [buildSour, buildHighball, buildFizz, buildCreamy];

export function generateCocktail(options: GenerateOptions = {}): GeneratedRecipe {
  const rng = options.rng ?? Math.random;
  for (let i = 0; i < 100; i++) {
    const template = pick(rng, TEMPLATES);
    const draft = template(rng);
    const abv = computeAbv(draft.ingredients, draft.method);
    const candidate: GeneratedRecipe = {
      id: `gen-${randomUUID().slice(0, 8)}`,
      source: 'generated',
      name: generateName(rng, options.excludeNames),
      ingredients: draft.ingredients,
      method: draft.method,
      glass: draft.glass,
      glassLabel: GLASS_LABELS[draft.glass],
      garnish: draft.garnish,
      instructions: METHOD_STEPS[draft.method],
      abv,
      visual: buildVisual(draft.chosen, draft),
    };
    if (validateRecipe(candidate).length === 0) {
      if (!options.excludeNames?.has(candidate.name)) return candidate;
    }
  }
  throw new Error('Failed to generate a valid cocktail');
}
