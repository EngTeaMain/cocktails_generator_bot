import type { Cocktail, VisualLayer, VisualSpec } from '../../src/core/types.js';

type Role = 'sweet' | 'sour' | 'liqueur' | 'wine' | 'bitter' | 'base' | 'mixer' | 'cream';

interface Rule {
  test: RegExp;
  color: string;
  role: Role;
  ml: number;
  bubbles?: boolean;
  cream?: boolean;
}

const ROLE_ORDER: Record<Role, number> = {
  sweet: 0,
  sour: 1,
  liqueur: 2,
  wine: 3,
  bitter: 4,
  base: 5,
  mixer: 6,
  cream: 7,
};

// Твёрдые гарниры и специи: в бокал не наливаются (учитываются только как украшение).
const NON_LIQUID =
  /^(лёд|лед)(\s|$)|^(лайм|лимон|апельсин|вишня|клубника|голубика|ежевика|яблоко)(\s|$)|цедр|дольк|веточк|ягод|коктейльн[а-яё]*\s+вишн|^сахар$|оливк|^соль|перец|мускатн|кориц|гвоздик|ванильный экстракт|^мята|зелень|укроп|огурец|сельдерей|розмарин|базилик|соус|табаско|вустер|каперс|кофейн[а-яё]* зёрн|пищевой краситель/i;

const RULES: Rule[] = [
  { test: /томат/, color: '#c0392b', role: 'sour', ml: 80 },
  { test: /клюкв|морс/, color: '#9e1b34', role: 'sour', ml: 80 },
  { test: /гренадин/, color: '#b3122e', role: 'sweet', ml: 10 },
  { test: /тернов/, color: '#8c2d3e', role: 'base', ml: 40 },
  { test: /мараскин|вишн|черешн|малин|клубничн|ежевичн|кассис|гранат/, color: '#9c2440', role: 'liqueur', ml: 15 },
  { test: /кампари/, color: '#a8322d', role: 'bitter', ml: 25 },
  { test: /апероль/, color: '#e2622e', role: 'liqueur', ml: 25 },
  { test: /негрони/, color: '#a3302e', role: 'liqueur', ml: 20 },
  { test: /красн[а-яё]*\s+вермут/, color: '#8f3030', role: 'wine', ml: 40 },
  { test: /розов[а-яё]*\s+вино/, color: '#e69a8d', role: 'wine', ml: 80 },
  { test: /красн[а-яё]*\s+вино/, color: '#7d1f2b', role: 'wine', ml: 80 },
  { test: /шампанск|просекко|сидр/, color: '#ecd489', role: 'wine', ml: 80, bubbles: true },
  { test: /бел[а-яё]*\s+вино/, color: '#ecd489', role: 'wine', ml: 80 },
  { test: /гиннесс|тёмное пиво|темное пиво/, color: '#3a2418', role: 'wine', ml: 90 },
  { test: /имбирн[а-яё]*\s+(эль|пиво)/, color: '#e2b65a', role: 'mixer', ml: 80, bubbles: true },
  { test: /пиво|лагер|эль$/, color: '#d6a23c', role: 'wine', ml: 90, bubbles: true },
  { test: /блю кюрасао/, color: '#2f8fd8', role: 'liqueur', ml: 15 },
  { test: /шартрез|абсент|мент|мятн|полын|травян/, color: '#7dba5a', role: 'liqueur', ml: 15 },
  { test: /мидори|дынн/, color: '#8fcf5e', role: 'liqueur', ml: 15 },
  { test: /егермейстер/, color: '#4a2f1e', role: 'liqueur', ml: 15 },
  { test: /кофе|эспрессо|калуа/, color: '#4b2b1a', role: 'liqueur', ml: 20 },
  { test: /шоколад|какао/, color: '#5c3622', role: 'liqueur', ml: 15 },
  { test: /кола/, color: '#3a1e12', role: 'mixer', ml: 80, bubbles: true },
  { test: /яичн|белок/, color: '#f4ead6', role: 'cream', ml: 20, cream: true },
  { test: /кокосов[а-яё]*\s+молок/, color: '#ece4d2', role: 'cream', ml: 30, cream: true },
  { test: /сливк|молок|мороженое/, color: '#ecdcc0', role: 'cream', ml: 25, cream: true },
  { test: /бейлис|айриш/, color: '#d9bf98', role: 'liqueur', ml: 25 },
  { test: /банан|ванил/, color: '#f0d98a', role: 'liqueur', ml: 20 },
  { test: /кокосов/, color: '#ece4d2', role: 'liqueur', ml: 20 },
  { test: /апельсинов[а-яё]*\s+сок|сок[а-яё]*\s+апельсин/, color: '#f2a23a', role: 'sour', ml: 60 },
  { test: /апельсинов[а-яё]*\s+биттер/, color: '#d9862a', role: 'bitter', ml: 3 },
  { test: /трипл сек|куантро|гран марнье/, color: '#f0a53c', role: 'liqueur', ml: 15 },
  { test: /персик|абрикос|маракуй|манго|нектар/, color: '#f2ad5a', role: 'liqueur', ml: 20 },
  { test: /ананас/, color: '#f2d36a', role: 'sour', ml: 60 },
  { test: /грейпфрут/, color: '#e57f6e', role: 'sour', ml: 60 },
  { test: /лимончелло/, color: '#ecd35a', role: 'liqueur', ml: 15 },
  { test: /лимон[а-яё]*\s+сок|сок[а-яё]*\s+лимон|свеж[а-яё]*\s+сок[а-яё]*\s+лимон/, color: '#ecd878', role: 'sour', ml: 30 },
  { test: /лайм[а-яё]*\s+сок|сок[а-яё]*\s+лайм|свеж[а-яё]*\s+сок[а-яё]*\s+лайм/, color: '#b7d95f', role: 'sour', ml: 25 },
  { test: /лайм/, color: '#b7d95f', role: 'sour', ml: 25 },
  { test: /лимон/, color: '#ecd878', role: 'sour', ml: 30 },
  { test: /имбирн/, color: '#e2b65a', role: 'mixer', ml: 80, bubbles: true },
  { test: /тоник|содов|газированн|спрайт|7-up|лимонад|маунтин дью|surge|kool-aid|ред булл/, color: '#e7ddc2', role: 'mixer', ml: 100, bubbles: true },
  { test: /^вода|минеральн/, color: '#e5ddcf', role: 'mixer', ml: 60 },
  { test: /чай/, color: '#a85f2a', role: 'mixer', ml: 120 },
  { test: /мёд|медов/, color: '#d89a2e', role: 'sweet', ml: 15 },
  { test: /сироп|сахар/, color: '#e8d4a4', role: 'sweet', ml: 12 },
  { test: /вермут/, color: '#e3cf95', role: 'wine', ml: 40 },
  { test: /биттер|ангостур/, color: '#b5362f', role: 'bitter', ml: 4 },
  { test: /шнапс|ликёр|ликер|крем де|самбук|гальяно|бенедикт|франжелико|саузерн|комфорт|гольдшлягер/, color: '#c98a4a', role: 'liqueur', ml: 20 },
  { test: /яблочн/, color: '#dfc983', role: 'base', ml: 40 },
  { test: /водк|джин|текил|кашас|спирт|ракы|аквавит|саке/, color: '#e4d9c2', role: 'base', ml: 45 },
  { test: /тёмн[а-яё]*\s+ром|темн[а-яё]*\s+ром|выдержанн|бурбон|виски|скотч|коньяк|бренди|джек|джим|джонни/, color: '#b06a2c', role: 'base', ml: 45 },
  { test: /ром/, color: '#d9a15c', role: 'base', ml: 45 },
  { test: /сок|микс|морс|нектар/, color: '#e6b45a', role: 'sour', ml: 50 },
  { test: /крем|молок|сливк/, color: '#ecdcc0', role: 'cream', ml: 25, cream: true },
];

function parseMl(amount: string): number | null {
  const m = /(\d+(?:[.,]\d+)?)\s*(мл|ml)(?![а-яё])/i.exec(amount);
  if (!m) return null;
  const value = Number(m[1]!.replace(',', '.'));
  return Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * Визуал коктейля: у новинок готовая спека из генератора, у классики —
 * детерминированный разбор состава (цвет и плотность слоёв, лёд, пузырьки, сливки).
 */
export function visualForCocktail(cocktail: Cocktail): VisualSpec {
  if (cocktail.visual) return cocktail.visual;

  let bubbles = false;
  let cream = false;
  const items: Array<{ color: string; role: Role; weight: number }> = [];

  for (const ing of cocktail.ingredients) {
    const name = ing.name.toLowerCase();
    const ml = parseMl(ing.amount);
    if (ml === null && NON_LIQUID.test(name)) continue;
    const rule = RULES.find((r) => r.test.test(name));
    const color = rule?.color ?? ing.color ?? '#d9b37a';
    const role = rule?.role ?? 'base';
    const weight = ml !== null ? Math.min(120, Math.max(3, ml)) : (rule?.ml ?? 30);
    if (rule?.bubbles) bubbles = true;
    if (rule?.cream) cream = true;
    items.push({ color, role, weight });
  }

  let sorted = items.sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || b.weight - a.weight);
  if (sorted.length > 6) {
    const keep = new Set(
      [...sorted]
        .sort((a, b) => b.weight - a.weight)
        .slice(0, 6)
        .map((x) => x),
    );
    sorted = sorted.filter((x) => keep.has(x));
  }

  const total = sorted.reduce((sum, x) => sum + x.weight, 0) || 1;
  const layers: VisualLayer[] = [];
  for (const item of sorted) {
    const ratio = Math.round((item.weight / total) * 1000) / 1000;
    const last = layers[layers.length - 1];
    if (last && last.color === item.color) last.ratio = Math.round((last.ratio + ratio) * 1000) / 1000;
    else layers.push({ color: item.color, ratio });
  }

  const glass = cocktail.glass;
  const ice: VisualSpec['ice'] =
    cocktail.method === 'blend'
      ? 'crushed'
      : cocktail.method === 'build' && glass !== 'martini' && glass !== 'coupe' && glass !== 'shot'
        ? 'cubes'
        : 'none';

  return {
    glass,
    layers: layers.length > 0 ? layers : [{ color: '#d6a25a', ratio: 1 }],
    ice,
    garnish: cocktail.garnish ? [cocktail.garnish] : [],
    bubbles,
    cream,
  };
}
