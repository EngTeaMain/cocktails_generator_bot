export type IngredientRole = 'base' | 'liqueur' | 'sour' | 'sweet' | 'bitter' | 'mixer' | 'dairy';

export interface Ingredient {
  id: string;
  name: string;
  role: IngredientRole;
  /** Крепость, % об. */
  abv: number;
  /** Цвет для будущего SVG-визуала */
  color: string;
  /** Категория иконки для будущего SVG-визуала */
  icon: 'bottle' | 'liqueur' | 'citrus' | 'juice' | 'syrup' | 'bitter' | 'soda' | 'dairy';
  carbonated?: boolean;
  /** Совместимость: id ингредиентов, с которыми не сочетается */
  conflicts?: string[];
}

export const BASES: Ingredient[] = [
  { id: 'vodka', name: 'Водка', role: 'base', abv: 40, color: '#E8F1F8', icon: 'bottle' },
  { id: 'gin', name: 'Джин', role: 'base', abv: 43, color: '#DCEBE4', icon: 'bottle' },
  { id: 'white_rum', name: 'Белый ром', role: 'base', abv: 40, color: '#F2EFE4', icon: 'bottle' },
  { id: 'dark_rum', name: 'Тёмный ром', role: 'base', abv: 40, color: '#8B4A2B', icon: 'bottle' },
  { id: 'tequila', name: 'Текила', role: 'base', abv: 40, color: '#EFE7D4', icon: 'bottle' },
  { id: 'whiskey', name: 'Бурбон', role: 'base', abv: 43, color: '#C4843B', icon: 'bottle' },
  { id: 'brandy', name: 'Коньяк', role: 'base', abv: 40, color: '#B5651D', icon: 'bottle' },
];

export const LIQUEURS: Ingredient[] = [
  { id: 'coffee_liqueur', name: 'Кофейный ликёр', role: 'liqueur', abv: 20, color: '#3B2314', icon: 'liqueur', conflicts: ['blue_curacao', 'grenadine'] },
  { id: 'orange_liqueur', name: 'Апельсиновый ликёр', role: 'liqueur', abv: 38, color: '#F5A623', icon: 'liqueur', conflicts: ['blue_curacao'] },
  { id: 'blue_curacao', name: 'Блю кюрасао', role: 'liqueur', abv: 20, color: '#1E88E5', icon: 'liqueur', conflicts: ['coffee_liqueur', 'cream', 'cola', 'grenadine', 'blackcurrant_liqueur'] },
  { id: 'peach_liqueur', name: 'Персиковый ликёр', role: 'liqueur', abv: 18, color: '#FFB07C', icon: 'liqueur', conflicts: ['coffee_liqueur'] },
  { id: 'amaretto', name: 'Амаретто', role: 'liqueur', abv: 28, color: '#A65E2E', icon: 'liqueur', conflicts: ['blue_curacao'] },
  { id: 'blackcurrant_liqueur', name: 'Чёрносмородиновый ликёр', role: 'liqueur', abv: 15, color: '#4B1559', icon: 'liqueur', conflicts: ['blue_curacao'] },
  { id: 'elderflower_liqueur', name: 'Ликёр бузины', role: 'liqueur', abv: 20, color: '#E9E3B0', icon: 'liqueur' },
  { id: 'coconut_liqueur', name: 'Кокосовый ликёр', role: 'liqueur', abv: 20, color: '#F4F1EA', icon: 'liqueur', conflicts: ['cola'] },
  { id: 'cherry_liqueur', name: 'Вишнёвый ликёр', role: 'liqueur', abv: 20, color: '#B01E3C', icon: 'liqueur', conflicts: ['blue_curacao'] },
  { id: 'dry_vermouth', name: 'Сухой вермут', role: 'liqueur', abv: 15, color: '#D9D2A8', icon: 'liqueur' },
  { id: 'red_vermouth', name: 'Красный вермут', role: 'liqueur', abv: 15, color: '#7A2E1D', icon: 'liqueur' },
];

export const SOURS: Ingredient[] = [
  { id: 'lemon_juice', name: 'Лимонный сок', role: 'sour', abv: 0, color: '#F6E27A', icon: 'citrus', conflicts: ['cream'] },
  { id: 'lime_juice', name: 'Сок лайма', role: 'sour', abv: 0, color: '#C7E36A', icon: 'citrus', conflicts: ['cream'] },
  { id: 'orange_juice', name: 'Апельсиновый сок', role: 'sour', abv: 0, color: '#F7A531', icon: 'juice', conflicts: ['cream'] },
  { id: 'grapefruit_juice', name: 'Грейпфрутовый сок', role: 'sour', abv: 0, color: '#F47C7C', icon: 'juice', conflicts: ['cream'] },
  { id: 'pineapple_juice', name: 'Ананасовый сок', role: 'sour', abv: 0, color: '#F4D96B', icon: 'juice', conflicts: ['cream'] },
];

export const SWEETS: Ingredient[] = [
  { id: 'sugar_syrup', name: 'Сахарный сироп', role: 'sweet', abv: 0, color: '#EFEFEF', icon: 'syrup' },
  { id: 'grenadine', name: 'Гренадин', role: 'sweet', abv: 0, color: '#C2183A', icon: 'syrup', conflicts: ['blue_curacao', 'coffee_liqueur'] },
  { id: 'vanilla_syrup', name: 'Ванильный сироп', role: 'sweet', abv: 0, color: '#F3E5C0', icon: 'syrup' },
  { id: 'honey_syrup', name: 'Медовый сироп', role: 'sweet', abv: 0, color: '#E2A63C', icon: 'syrup' },
  { id: 'caramel_syrup', name: 'Карамельный сироп', role: 'sweet', abv: 0, color: '#B9773B', icon: 'syrup' },
];

export const BITTERS: Ingredient[] = [
  { id: 'angostura', name: 'Ангостура', role: 'bitter', abv: 44, color: '#5A2A1A', icon: 'bitter' },
  { id: 'orange_bitters', name: 'Апельсиновый биттер', role: 'bitter', abv: 40, color: '#D9722B', icon: 'bitter' },
];

export const MIXERS: Ingredient[] = [
  { id: 'soda', name: 'Содовая', role: 'mixer', abv: 0, color: '#E6F4FA', icon: 'soda', carbonated: true, conflicts: ['cream'] },
  { id: 'tonic', name: 'Тоник', role: 'mixer', abv: 0, color: '#D8EFEF', icon: 'soda', carbonated: true, conflicts: ['cream'] },
  { id: 'ginger_beer', name: 'Имбирное пиво', role: 'mixer', abv: 0, color: '#E0B24A', icon: 'soda', carbonated: true, conflicts: ['cream'] },
  { id: 'cola', name: 'Кола', role: 'mixer', abv: 0, color: '#3B1F12', icon: 'soda', carbonated: true, conflicts: ['cream', 'blue_curacao', 'coconut_liqueur'] },
  { id: 'lemonade', name: 'Лимонад', role: 'mixer', abv: 0, color: '#EAF2C8', icon: 'soda', carbonated: true, conflicts: ['cream'] },
  { id: 'cranberry_juice', name: 'Клюквенный морс', role: 'mixer', abv: 0, color: '#B01E3C', icon: 'juice', conflicts: ['cream'] },
];

export const DAIRY: Ingredient[] = [
  { id: 'cream', name: 'Сливки', role: 'dairy', abv: 0, color: '#F7F3EA', icon: 'dairy', conflicts: ['lemon_juice', 'lime_juice', 'orange_juice', 'grapefruit_juice', 'pineapple_juice', 'soda', 'tonic', 'ginger_beer', 'cola', 'lemonade', 'blue_curacao'] },
];

export const ALL_INGREDIENTS: Ingredient[] = [
  ...BASES,
  ...LIQUEURS,
  ...SOURS,
  ...SWEETS,
  ...BITTERS,
  ...MIXERS,
  ...DAIRY,
];

export const INGREDIENT_BY_ID: Record<string, Ingredient> = Object.fromEntries(
  ALL_INGREDIENTS.map((i) => [i.id, i]),
);
