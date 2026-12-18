import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Cocktail, GlassId, Method } from '../src/core/types.js';
import { classifyGlass, formatMeasure, localizeIngredient } from './classic-localization.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE_DIR = path.join(ROOT, 'scripts', '.cache');
const RAW_CACHE = path.join(CACHE_DIR, 'raw.json');
const OUT_JSON = path.join(ROOT, 'src', 'data', 'classics.json');
const OUT_ATTRIBUTION = path.join(ROOT, 'src', 'data', 'ATTRIBUTION.md');

const BASE = 'https://www.thecocktaildb.com/api/json/v1/1';
const CATEGORIES = [
  'Ordinary Drink',
  'Cocktail',
  'Shot',
  'Punch / Party Drink',
  'Coffee / Tea',
  'Beer',
  'Homemade Liqueur',
];

interface RawDrink {
  idDrink: string;
  strDrink: string;
  strCategory: string | null;
  strAlcoholic: string | null;
  strGlass: string | null;
  strInstructions: string | null;
  strIBA: string | null;
  [key: string]: string | null;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function getJson(url: string): Promise<Record<string, unknown>> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(url);
    const text = await res.text();
    if (res.ok) {
      try {
        return JSON.parse(text) as Record<string, unknown>;
      } catch {
        /* retry */
      }
    }
    await sleep(4000 * (attempt + 1));
  }
  throw new Error(`Failed to fetch ${url}`);
}

async function fetchRaw(): Promise<RawDrink[]> {
  if (fs.existsSync(RAW_CACHE)) {
    return JSON.parse(fs.readFileSync(RAW_CACHE, 'utf8')) as RawDrink[];
  }
  const ids = new Set<string>();
  for (const c of CATEGORIES) {
    const r = await getJson(`${BASE}/filter.php?c=${encodeURIComponent(c)}`);
    for (const d of (r.drinks as Array<{ idDrink: string }> | undefined) ?? []) ids.add(d.idDrink);
    await sleep(350);
  }
  const list = [...ids];
  const details: RawDrink[] = [];
  let i = 0;
  async function worker() {
    while (i < list.length) {
      const id = list[i++]!;
      const r = await getJson(`${BASE}/lookup.php?i=${id}`);
      const d = (r.drinks as RawDrink[] | undefined)?.[0];
      if (d) details.push(d);
      await sleep(300);
    }
  }
  await Promise.all([worker(), worker()]);
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  fs.writeFileSync(RAW_CACHE, JSON.stringify(details), 'utf8');
  return details;
}

const HIGHBALL_GLASSES: ReadonlySet<GlassId> = new Set(['highball', 'hurricane']);

function inferMethod(instructions: string, glass: GlassId, hasCitrus: boolean): Method {
  const s = instructions.toLowerCase();
  if (/\bblend/.test(s)) return 'blend';
  if (/\bshak/.test(s)) return 'shake';
  if (/\bstir\b/.test(s)) return 'stir';
  if (HIGHBALL_GLASSES.has(glass)) return 'build';
  return hasCitrus ? 'shake' : 'stir';
}

function deriveGarnish(names: string[]): string | undefined {
  const has = (re: RegExp) => names.some((n) => re.test(n));
  if (has(/^коктейльная вишня$/i)) return 'Коктейльная вишня';
  if (has(/^веточка мяты$|^мята$/i)) return 'Веточка мяты';
  if (has(/^апельсиновая цедра$/i)) return 'Апельсиновая цедра';
  if (has(/^лимонная цедра$/i)) return 'Лимонная цедра';
  if (has(/^лайм$|^сок лайма$/i)) return 'Долька лайма';
  if (has(/^лимон$|^лимонный сок$/i)) return 'Лимонная долька';
  if (has(/^апельсин$|^апельсиновый сок$/i)) return 'Апельсиновая долька';
  return undefined;
}

function toCocktail(d: RawDrink): Cocktail | null {
  const name = (d.strDrink ?? '').trim().replace(/\s+/g, ' ');
  if (!name) return null;
  const seen = new Set<string>();
  const ingredients: Cocktail['ingredients'] = [];
  for (let n = 1; n <= 15; n++) {
    const rawIng = (d[`strIngredient${n}`] ?? '').trim();
    if (!rawIng) continue;
    const ingName = localizeIngredient(rawIng);
    if (seen.has(ingName.toLowerCase())) continue;
    seen.add(ingName.toLowerCase());
    ingredients.push({ name: ingName, amount: formatMeasure(d[`strMeasure${n}`]) });
  }
  if (ingredients.length === 0) return null;

  const instructions = d.strInstructions ?? '';
  const glassRaw = d.strGlass ?? '';
  const classification = classifyGlass(glassRaw);
  const lower = instructions.toLowerCase();
  const citrusRe = /juice|sour|lemon|lime|citrus/;
  const hasCitrus =
    ingredients.some((i) => /сок|лимон|лайм/i.test(i.name)) && /\bshak|juice of|squeeze/.test(lower);
  const method = inferMethod(instructions, classification.glass, hasCitrus || citrusRe.test(lower));
  const garnish = deriveGarnish(ingredients.map((i) => i.name));

  return {
    id: `classic-${d.idDrink}`,
    source: 'classic',
    name,
    ingredients,
    method,
    glass: classification.glass,
    glassLabel: classification.glassLabel,
    ...(garnish ? { garnish } : {}),
  };
}

async function main() {
  const raw = await fetchRaw();
  const alcoholic = raw.filter((d) => d.strAlcoholic === 'Alcoholic');
  const byName = new Map<string, RawDrink>();
  for (const d of alcoholic) {
    const key = (d.strDrink ?? '').trim().toLowerCase();
    if (!key) continue;
    const prev = byName.get(key);
    if (!prev || (!prev.strIBA && d.strIBA)) byName.set(key, d);
  }
  const cocktails: Cocktail[] = [];
  for (const d of byName.values()) {
    const c = toCocktail(d);
    if (c) cocktails.push(c);
  }
  // IBA-рецепты первыми, дальше по алфавиту (ru).
  const ibaIds = new Set(alcoholic.filter((d) => d.strIBA).map((d) => d.idDrink));
  cocktails.sort((a, b) => {
    const ai = ibaIds.has(a.id.replace('classic-', '')) ? 0 : 1;
    const bi = ibaIds.has(b.id.replace('classic-', '')) ? 0 : 1;
    if (ai !== bi) return ai - bi;
    return a.name.localeCompare(b.name, 'ru');
  });
  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify(cocktails, null, 1) + '\n', 'utf8');
  fs.writeFileSync(
    OUT_ATTRIBUTION,
    `# Атрибуция классических рецептов\n\n` +
      `Данные получены из публичного API [TheCocktailDB](https://www.thecocktaildb.com/) ` +
      `(snapshot: ${raw.length} записей, отобрано алкогольных: ${cocktails.length}).\n\n` +
      `TheCocktailDB — открытая краудсорсинговая база рецептов; данные предоставляются «как есть» ` +
      `для некоммерческого использования. Названия ингредиентов и меры локализованы на русский, ` +
      `инструкции заменены обобщёнными шагами по методу приготовления.\n\n` +
      `Скрипт воспроизведения: \`npm run import:classics\`. Кэш исходных данных в репозиторий не входит.\n`,
    'utf8',
  );
  console.log(`classics: ${cocktails.length} (raw alcoholic ${alcoholic.length})`);
  const byMethod: Record<string, number> = {};
  const byGlass: Record<string, number> = {};
  for (const c of cocktails) {
    byMethod[c.method] = (byMethod[c.method] ?? 0) + 1;
    byGlass[c.glass] = (byGlass[c.glass] ?? 0) + 1;
  }
  console.log('methods', byMethod);
  console.log('glasses', byGlass);
  const named = cocktails.filter((c) => c.name.toLowerCase().includes('mojito') || c.name.toLowerCase().includes('margarita') || c.name.toLowerCase().includes('negroni') || c.name.toLowerCase().includes('martini'));
  for (const c of named.slice(0, 4)) console.log(JSON.stringify(c));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
