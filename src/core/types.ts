export type CocktailSource = 'classic' | 'generated';

export type Method = 'shake' | 'stir' | 'build' | 'blend';

export type GlassId = 'rocks' | 'highball' | 'martini' | 'coupe' | 'hurricane' | 'shot';

export interface CocktailIngredient {
  name: string;
  amount: string;
  ml?: number;
  abv?: number;
  color?: string;
}

export interface VisualLayer {
  color: string;
  ratio: number;
}

export interface VisualSpec {
  glass: GlassId;
  layers: VisualLayer[];
  ice: 'none' | 'cubes' | 'crushed';
  garnish: string[];
  bubbles?: boolean;
  cream?: boolean;
}

export interface Cocktail {
  id: string;
  source: CocktailSource;
  name: string;
  ingredients: CocktailIngredient[];
  method: Method;
  glass: GlassId;
  glassLabel: string;
  garnish?: string;
  instructions?: string;
  abv?: number;
  visual?: VisualSpec;
}

export interface GeneratedRecipe extends Cocktail {
  source: 'generated';
  abv: number;
}

export const MAX_VOTES = 3;

export const METHOD_LABELS: Record<Method, string> = {
  shake: 'Шейк',
  stir: 'Стир',
  build: 'Билд',
  blend: 'Бленд',
};

export const GLASS_LABELS: Record<GlassId, string> = {
  rocks: 'Рокс',
  highball: 'Хайбол',
  martini: 'Мартини',
  coupe: 'Купе',
  hurricane: 'Харрикейн',
  shot: 'Шот',
};

export const METHOD_STEPS: Record<Method, string> = {
  shake: 'Встряхнуть всё со льдом в шейкере и процедить в бокал.',
  stir: 'Размешать ингредиенты со льдом в стакане для смешивания и процедить в бокал.',
  build: 'Сложить всё прямо в бокал со льдом и аккуратно перемешать.',
  blend: 'Взбить всё в блендере со льдом и перелить в бокал.',
};
