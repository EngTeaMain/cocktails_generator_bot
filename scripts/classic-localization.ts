import type { GlassId } from '../src/core/types.js';

/** Перевод ингредиентов TheCocktailDB: ключ — lower-case название из источника. */
export const INGREDIENT_RU: Record<string, string> = {
  'vodka': 'Водка', 'gin': 'Джин', 'sugar': 'Сахар', 'orange juice': 'Апельсиновый сок',
  'lemon juice': 'Лимонный сок', 'amaretto': 'Амаретто', 'lime': 'Лайм', 'triple sec': 'Трипл сек',
  'ice': 'Лёд', 'coffee': 'Кофе', 'lemon': 'Лимон', 'light rum': 'Светлый ром',
  'grenadine': 'Гренадин', 'water': 'Вода', 'kahlua': 'Калуа', 'baileys irish cream': 'Бейлис',
  'lemon peel': 'Лимонная цедра', 'cranberry juice': 'Клюквенный морс',
  'sweet vermouth': 'Красный вермут', 'brandy': 'Бренди', 'rum': 'Ром', 'dry vermouth': 'Сухой вермут',
  'tequila': 'Текила', 'lime juice': 'Сок лайма', 'pineapple juice': 'Ананасовый сок',
  'soda water': 'Содовая', 'bitters': 'Биттер', 'blue curacao': 'Блю кюрасао', 'orange': 'Апельсин',
  'peach schnapps': 'Персиковый шнапс', '151 proof rum': 'Ром 151 (75,5%)',
  'maraschino cherry': 'Коктейльная вишня', 'midori melon liqueur': 'Дынный ликёр Мидори',
  'sambuca': 'Самбука', 'sweet and sour': 'Кисло-сладкий микс', 'grand marnier': 'Гран Марнье',
  'ginger ale': 'Имбирный эль', 'orange bitters': 'Апельсиновый биттер', 'cherry': 'Вишня',
  'dark rum': 'Тёмный ром', 'egg white': 'Яичный белок', 'lemonade': 'Лимонад',
  'angostura bitters': 'Ангостура', 'sugar syrup': 'Сахарный сироп', 'red wine': 'Красное вино',
  'mint': 'Мята', 'club soda': 'Содовая', 'southern comfort': 'Саузерн Комфорт',
  'light cream': 'Сливки 10%', 'bourbon': 'Бурбон', 'campari': 'Кампари', 'champagne': 'Шампанское',
  'cognac': 'Коньяк', 'orange peel': 'Апельсиновая цедра', 'lager': 'Лагер',
  'food coloring': 'Пищевой краситель', 'coca-cola': 'Кола', 'scotch': 'Шотландский виски',
  'apricot brandy': 'Абрикосовый бренди', 'cider': 'Сидр', 'whipped cream': 'Взбитые сливки',
  'tabasco sauce': 'Соус табаско', 'maraschino liqueur': 'Ликёр мараскино',
  'goldschlager': 'Гольдшлягер', 'chambord raspberry liqueur': 'Малиновый ликёр Шамбор',
  '7-up': 'Лимонад 7-Up', 'strawberries': 'Клубника', 'absolut vodka': 'Водка Абсолют',
  'sloe gin': 'Терновый джин', 'creme de cacao': 'Крем де какао', 'nutmeg': 'Мускатный орех',
  'white creme de menthe': 'Белый крем де мент', 'tea': 'Чай', 'powdered sugar': 'Сахарная пудра',
  'sprite': 'Спрайт', 'absolut citron': 'Водка Абсолют Цитрон', 'milk': 'Молоко',
  'jack daniels': 'Джек Дэниелс', 'cointreau': 'Куантро', 'honey': 'Мёд', 'cinnamon': 'Корица',
  'cloves': 'Гвоздика', 'jagermeister': 'Егермейстер', 'wild turkey': 'Вайлд Тёрки',
  'everclear': 'Эверклер (спирт)', 'sour mix': 'Кислый микс', 'añejo rum': 'Выдержанный ром',
  'blended whiskey': 'Купажированный виски', 'blackberry brandy': 'Ежевичный бренди',
  'wine': 'Вино', 'benedictine': 'Бенедиктин', 'galliano': 'Гальяно', 'prosecco': 'Просекко',
  'carbonated water': 'Газированная вода', 'salt': 'Соль', 'cachaca': 'Кашаса',
  'ginger': 'Имбирь', 'malibu rum': 'Ром Малибу', 'lemon-lime soda': 'Лимонад',
  'absinthe': 'Абсент', 'olive': 'Оливка', 'beer': 'Пиво', 'frangelico': 'Франжелико',
  'kool-aid': 'Напиток Kool-Aid', 'crown royal': 'Кроун Роял', 'apple': 'Яблоко',
  'guinness stout': 'Гиннесс', 'corona': 'Корона', 'vanilla extract': 'Ванильный экстракт',
  'peach vodka': 'Персиковая водка', 'ginger beer': 'Имбирное пиво',
  'strawberry liqueur': 'Клубничный ликёр', 'applejack': 'Эпплджек', 'peach nectar': 'Персиковый нектар',
  'creme de banane': 'Крем де банан', 'chocolate ice-cream': 'Шоколадное мороженое',
  'coffee liqueur': 'Кофейный ликёр', 'tomato juice': 'Томатный сок', 'white rum': 'Белый ром',
  'cherry brandy': 'Вишнёвый бренди', 'creme de cassis': 'Крем де кассис',
  'fresh lemon juice': 'Свежий лимонный сок', 'vermouth': 'Вермут', 'fresh lime juice': 'Свежий сок лайма',
  'white wine': 'Белое вино', 'aperol': 'Апероль', 'banana liqueur': 'Банановый ликёр',
  'green chartreuse': 'Зелёный Шартрез', 'rye whiskey': 'Ржаной виски',
  'coconut liqueur': 'Кокосовый ликёр', 'wormwood': 'Полынь', 'elderflower cordial': 'Сироп бузины',
  'chocolate liqueur': 'Шоколадный ликёр', 'tonic water': 'Тоник', 'grapefruit juice': 'Грейпфрутовый сок',
  'whiskey': 'Виски', 'blackberries': 'Ежевика', 'kiwi': 'Киви', 'mango': 'Манго', 'cream': 'Сливки',
  'johnnie walker': 'Джонни Уокер', 'jim beam': 'Джим Бим', 'absolut kurant': 'Водка Абсолют Курант',
  'irish cream': 'Айриш крим', 'hot damn': 'Хот Дамн (коричный ликёр)', 'mountain dew': 'Маунтин Дью',
  'fruit punch': 'Фруктовый пунш', 'pepsi cola': 'Пепси', 'irish whiskey': 'Ирландский виски',
  'bacardi limon': 'Бакарди Лимон', 'anise': 'Анис', 'grain alcohol': 'Зерновой спирт',
  'angelica root': 'Корень дягиля', 'vanilla vodka': 'Ванильная водка',
  'blueberry schnapps': 'Черничный шнапс', 'coconut rum': 'Кокосовый ром', 'kirschwasser': 'Киршвассер',
  'schweppes russchian': 'Швепс', 'sherry': 'Херес', 'strawberry schnapps': 'Клубничный шнапс',
  'yellow chartreuse': 'Жёлтый Шартрез', 'lemon vodka': 'Лимонная водка', 'kummel': 'Кюммель',
  'dark creme de cacao': 'Тёмный крем де какао', 'apple brandy': 'Яблочный бренди',
  'green creme de menthe': 'Зелёный крем де мент', 'passion fruit syrup': 'Сироп маракуйи',
  'pisang ambon': 'Пизанг Амбон', 'apple juice': 'Яблочный сок', 'banana': 'Банан',
  'celery salt': 'Сельдерейная соль', 'worcestershire sauce': 'Вустерский соус', 'tia maria': 'Тиа Мария',
  'creme de mure': 'Крем де мюр', 'egg': 'Яйцо', 'egg yolk': 'Яичный желток', 'port': 'Портвейн',
  'roses sweetened lime juice': 'Сладкий сок лайма', 'orange curacao': 'Апельсиновый кюрасао',
  'hot chocolate': 'Горячий шоколад', 'heavy cream': 'Жирные сливки', 'apple schnapps': 'Яблочный шнапс',
  'hpnotiq': 'Ипнотик', 'iced tea': 'Холодный чай', 'gold tequila': 'Золотая текила',
  'cream of coconut': 'Кокосовые сливки', 'pineapple': 'Ананас', 'lime juice cordial': 'Кордиал из лайма',
  'gold rum': 'Золотой ром', 'passoa': 'Пассоа', 'cherry heering': 'Хиринг',
  'raspberry vodka': 'Малиновая водка', 'cherry grenadine': 'Вишнёвый гренадин',
  'falernum': 'Фалернум', 'blackstrap rum': 'Блэкстрэп ром', 'lillet blanc': 'Лилле Блан',
  'spiced rum': 'Пряный ром', 'demerara sugar': 'Тростниковый сахар', 'olive brine': 'Рассол от оливок',
  'pisco': 'Писко', 'pineapple syrup': 'Ананасовый сироп', 'st. germain': 'Сен-Жермен',
  'pepper': 'Перец', 'lavender': 'Лаванда', 'mezcal': 'Мескаль', 'vanilla syrup': 'Ванильный сироп',
  'espresso': 'Эспрессо', 'figs': 'Инжир', 'thyme': 'Тимьян', 'raspberry liqueur': 'Малиновый ликёр',
  'lillet': 'Лилле', 'rose': 'Роза', 'apricot nectar': 'Абрикосовый нектар',
  'pomegranate juice': 'Гранатовый сок', 'sirup of roses': 'Розовый сироп', 'basil': 'Базилик',
  'tropicana': 'Сок Tropicana', 'ricard': 'Рикар', 'orgeat syrup': 'Миндальный сироп оршад',
  'pina colada mix': 'Микс для пина-колады', 'daiquiri mix': 'Микс для дайкири',
  'hot sauce': 'Острый соус', 'soy sauce': 'Соевый соус', 'rumple minze': 'Румпл Минц',
  'peppermint schnapps': 'Мятный шнапс', 'erin cream': 'Айриш крим', 'advocaat': 'Адвокат',
  'peachtree schnapps': 'Персиковый шнапс', 'firewater': 'Файрвотер',
  'absolut peppar': 'Водка Абсолют Пепар', 'dr. pepper': 'Доктор Пеппер', 'jello': 'Желе',
  'butterscotch schnapps': 'Ирисовый шнапс', 'yukon jack': 'Юкон Джек', 'fruit': 'Фрукты',
  'fruit juice': 'Фруктовый сок', 'apple cider': 'Яблочный сидр', 'grape soda': 'Виноградная газировка',
  'candy': 'Конфеты', 'maui': 'Мауи', 'raisins': 'Изюм', 'surge': 'Напиток Surge',
  'cherry juice': 'Вишнёвый сок', 'red chili flakes': 'Хлопья чили', 'fresca': 'Фреска',
  'zima': 'Зима', 'whisky': 'Виски', 'cocoa powder': 'Какао-порошок', 'aquavit': 'Аквавит',
  'ale': 'Эль', 'root beer': 'Рутбир', 'blackcurrant cordial': 'Сироп чёрной смородины',
  'blackcurrant squash': 'Морс из чёрной смородины', 'rosemary syrup': 'Розмариновый сироп',
  'licorice root': 'Корень солодки', 'apricot': 'Абрикос', 'almond flavoring': 'Миндальная эссенция',
  'glycerine': 'Глицерин', 'almond': 'Миндаль', 'allspice': 'Душистый перец',
  'coriander': 'Кориандр', 'marjoram leaves': 'Листья майорана', 'vanilla': 'Ваниль',
  'caramel coloring': 'Карамельный краситель', 'cranberries': 'Клюква',
  'peppermint extract': 'Мятный экстракт', 'corn syrup': 'Кукурузный сироп',
  'half-and-half': 'Смесь молока и сливок', 'condensed milk': 'Сгущённое молоко',
  'coconut syrup': 'Кокосовый сироп', 'chocolate syrup': 'Шоколадный сироп',
  'fennel seeds': 'Семена фенхеля', 'brown sugar': 'Коричневый сахар',
  'blueberries': 'Голубика', 'anis': 'Анис', 'jägermeister': 'Егермейстер',
};

export function normalizeIngredientName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

export function localizeIngredient(raw: string): string {
  const clean = normalizeIngredientName(raw);
  return INGREDIENT_RU[clean.toLowerCase()] ?? clean;
}

export function classifyGlass(raw: string | null | undefined) {
  return localizeGlass(raw);
}

export function localizeGlass(raw: string | null | undefined): { glass: GlassId; glassLabel: string } {
  const s = (raw ?? '').trim();
  const l = s.toLowerCase();
  if (!s) return { glass: 'rocks', glassLabel: 'Рокс' };
  let glass: GlassId = 'rocks';
  if (l.includes('shot')) glass = 'shot';
  else if (l.includes('hurricane') || l.includes('punch bowl')) glass = 'hurricane';
  else if (l.includes('margarita') || l.includes('coupe') || l.includes('champagne flute')) glass = 'coupe';
  else if (l.includes('martini') || (l.includes('cocktail') && l.includes('glass'))) glass = 'martini';
  else if (l.includes('highball') || l.includes('collins') || l.includes('pint') || l.includes('beer') || l.includes('pilsner') || l.includes('pitcher') || l.includes('mug') || l.includes('jar')) glass = 'highball';
  else glass = 'rocks';

  const ru: Record<string, string> = {
    'cocktail glass': 'Коктейльный бокал', 'highball glass': 'Хайбол', 'shot glass': 'Шот',
    'old-fashioned glass': 'Рокс', 'collins glass': 'Хайбол', 'martini glass': 'Мартини',
    'whiskey sour glass': 'Бокал для виски сауэр', 'punch bowl': 'Пуншевая чаша',
    'champagne flute': 'Шампанский флюте', 'irish coffee cup': 'Бокал для айриш-кофе',
    'coffee mug': 'Кружка', 'hurricane glass': 'Харрикейн', 'margarita glass': 'Бокал для маргариты',
    'margarita/coupette glass': 'Бокал купе', 'pint glass': 'Пинта', 'beer pilsner': 'Пильзнер',
    'pilsner glass': 'Пильзнер', 'pitcher': 'Кувшин', 'wine glass': 'Винный бокал',
    'white wine glass': 'Винный бокал', 'red wine glass': 'Винный бокал', 'cordial glass': 'Кордиал',
    'balloon glass': 'Снифтер', 'brandy snifter': 'Снифтер', 'jar': 'Банка', 'mason jar': 'Банка Мейсона',
    'pousse cafe glass': 'Бокал пуссе-кафе', 'copper mug': 'Медная кружка', 'beer glass': 'Пивной бокал',
    'beer mug': 'Пивная кружка', 'coupe glass': 'Бокал купе', 'whiskey glass': 'Рокс', 'whisky glass': 'Рокс',
  };
  return { glass, glassLabel: ru[l] ?? (s || 'Бокал') };
}

const NUM_WORDS_FRAC: Array<[RegExp, string]> = [[/½/g, ' 1/2'], [/¼/g, ' 1/4'], [/¾/g, ' 3/4']];

function parseNumber(raw: string): number | null {
  let s = raw.trim();
  for (const [re, rep] of NUM_WORDS_FRAC) s = s.replace(re, rep);
  const mixed = /^(\d+)\s+(\d+)\s*\/\s*(\d+)/.exec(s);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const frac = /^(\d+)\s*\/\s*(\d+)/.exec(s);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const dec = /^(\d+(?:[.,]\d+)?)/.exec(s);
  if (dec?.[1]) return Number(dec[1].replace(',', '.'));
  return null;
}

function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

function roundMl(v: number): number {
  return Math.round(v / 5) * 5;
}

/**
 * Приводит меру TheCocktailDB к русской строке: унции/кл/мл → мл,
 * дэши/дольки/щепотки — словами. Неизвестные форматы оставляет как есть.
 */
export function formatMeasure(raw: string | null | undefined): string {
  const original = (raw ?? '').trim();
  if (!original) return 'по вкусу';
  let s = original.toLowerCase().replace(/\s+/g, ' ').replace(/^about\s+/, '');

  if (/^(garnish|garnish with|garnish with)\b/.test(s)) return 'для украшения';
  if (/^(fill|top up|fill to top|top up with|top|full glass|fill to top with)\b/.test(s)) {
    const rest = s.replace(/^(fill to top with|fill with|fill to top|top up with|top up|top|full glass)\b/, '').trim();
    if (rest && parseNumber(rest) !== null) {
      // "Fill with 2 oz" — обрабатываем как обычную меру ниже
      s = rest;
    } else {
      return 'до верха';
    }
  }
  s = s.replace(/^(add|chilled|crushed|frozen|coarse|chopped|ground|squeeze)\s+/, (m) => {
    return /^(chopped|crushed|ground|coarse)\s+$/.test(m) ? '' : '';
  });

  // "Juice of 1/4" / "Juice of 1" / "Juice of 1 wedge"
  const juiceOf = /^juice of\s+(.+)$/.exec(s);
  if (juiceOf) {
    const rawRest = juiceOf[1]!;
    const part = /^(\d+\s*\/\s*\d+|\d+(?:[.,]\d+)?)\s*(.*)$/.exec(rawRest);
    if (!part) return `сок (${rawRest})`;
    const qty = part[1]!.replace(/\s+/g, ' ');
    const tail = (part[2] ?? '').trim();
    let unit = 'шт.';
    if (/^wedge/.test(tail)) unit = 'дольки';
    else if (/^slice/.test(tail)) unit = 'ломтика';
    else if (/^piece/.test(tail)) unit = 'кусочка';
    return `сок ${qty} ${unit}`;
  }

  // "70ml/2fl oz" — берём первое значение
  s = s.replace(/^(\d+(?:\.\d+)?)\s*ml\s*\/.*$/, '$1 ml');

  // Диапазон "1-2 dash", "2-3 oz"
  const range = /^(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)\s*(.*)$/.exec(s);
  if (range) {
    const a = Number(range[1]);
    const b = Number(range[2]);
    const unit = (range[3] ?? '').trim();
    const ml = convertUnit((a + b) / 2, unit);
    if (ml !== null) return `${roundMl(ml)} мл`;
    if (/^dash/.test(unit)) return `${a}–${b} ${plural(b, 'дэш', 'дэша', 'дэшей')}`;
    if (/^shot|^jigger/.test(unit)) return `${roundMl(((a + b) / 2) * 45)} мл`;
  }

  // Основной парсер: число + единица
  const m = /^(\d+\s+\d+\s*\/\s*\d+|\d+\s*\/\s*\d+|\d+(?:[.,]\d+)?)\s*(.*)$/.exec(s);
  if (m) {
    const value = parseNumber(m[1]!);
    const unit = (m[2] ?? '').trim().replace(/^(of)\s+/, '');
    if (value !== null) {
      const ml = convertUnit(value, unit);
      if (ml !== null) return `${roundMl(ml)} мл`;

      if (/^dash/.test(unit)) {
        const n = Math.max(1, Math.round(value));
        return `${n} ${plural(n, 'дэш', 'дэша', 'дэшей')}`;
      }
      if (/^drop/.test(unit)) {
        const n = Math.max(1, Math.round(value));
        return `${n} ${plural(n, 'капля', 'капли', 'капель')}`;
      }
      if (/^splash/.test(unit)) return 'сплэш';
      if (/^pinch/.test(unit)) {
        return `${formatQty(value)} ${plural(qtyForm(value), 'щепотка', 'щепотки', 'щепоток')}`;
      }
      if (/^slice/.test(unit)) {
        return `${formatQty(value)} ${plural(qtyForm(value), 'ломтик', 'ломтика', 'ломтиков')}`;
      }
      if (/^wedge/.test(unit)) {
        return `${formatQty(value)} ${plural(qtyForm(value), 'долька', 'дольки', 'долек')}`;
      }
      if (/^sprig/.test(unit)) {
        return `${formatQty(value)} ${plural(qtyForm(value), 'веточка', 'веточки', 'веточек')}`;
      }
      if (/^cube/.test(unit)) {
        return `${formatQty(value)} ${plural(qtyForm(value), 'кубик льда', 'кубика льда', 'кубиков льда')}`;
      }
      if (/^part/.test(unit)) return `${formatQty(value)} ${plural(qtyForm(value), 'часть', 'части', 'частей')}`;
      if (/^twist/.test(unit)) return `${formatQty(value)} ${plural(qtyForm(value), 'цепочка цедры', 'цепочки цедры', 'цепочек цедры')}`;
      if (/^peel/.test(unit)) return `${formatQty(value)} ${plural(qtyForm(value), 'кусочек цедры', 'кусочка цедры', 'кусочков цедры')}`;
      if (/^can/.test(unit)) return `${formatQty(value)} ${plural(qtyForm(value), 'банка', 'банки', 'банок')}`;
      if (/^bottle/.test(unit)) return `${formatQty(value)} ${plural(qtyForm(value), 'бутылка', 'бутылки', 'бутылок')}`;
      if (/^whole/.test(unit)) return 'целый';
      if (/^piece/.test(unit)) return `${formatQty(value)} ${plural(qtyForm(value), 'кусочек', 'кусочка', 'кусочков')}`;
      if (/^scoop/.test(unit)) return `${formatQty(value)} ${plural(qtyForm(value), 'шарик', 'шарика', 'шариков')}`;
      if (/^glass/.test(unit)) return `${formatQty(value)} ${plural(qtyForm(value), 'стакан', 'стакана', 'стаканов')}`;
      if (/^package/.test(unit)) return `${formatQty(value)} ${plural(qtyForm(value), 'упаковка', 'упаковки', 'упаковок')}`;
      if (/^handful/.test(unit)) return `${formatQty(value)} ${plural(qtyForm(value), 'горсть', 'горсти', 'горстей')}`;
      if (/^long strip/.test(unit)) return 'длинная полоска цедры';
      if (/^strip/.test(unit)) return `${formatQty(value)} ${plural(qtyForm(value), 'полоска', 'полоски', 'полосок')}`;
      if (/^bar spoon/.test(unit)) return `${formatQty(value)} ${plural(Math.round(value * 5), 'барная ложка', 'барные ложки', 'барных ложек')}`;
      if (/^shot|^jigger/.test(unit)) return `${roundMl(value * 45)} мл`;
      if (/^tablespoon|^tblsp|^tbsp/.test(unit)) return `${roundMl(value * 15)} мл`;
      if (/^teaspoon|^tsp/.test(unit)) return `${roundMl(value * 5)} мл`;
    }
  }
  const dropRange = /^(\d+)\s*[-–]\s*(\d+)\s+drops?$/.exec(s);
  if (dropRange) return `${dropRange[1]}–${dropRange[2]} ${plural(Number(dropRange[2]), 'капля', 'капли', 'капель')}`;
  const grams = /^(\d+(?:[.,]\d+)?|\d+\s*\/\s*\d+)\s*(gr|g|kg|г|кг)\b/.exec(s);
  if (grams) {
    const num = parseNumber(grams[1]!) ?? 0;
    const isKg = /^(kg|кг)$/i.test(grams[2]!);
    return `${Math.round(isKg ? num * 1000 : num)} г${/chop|crush/i.test(s) ? ' измельчённых' : ''}`;
  }
  const adj = /^(\d+)\s+(fresh|cracked|large|small)$/i.exec(s);
  if (adj) {
    const n = Number(adj[1]);
    const kind = adj[2]!.toLowerCase();
    if (kind === 'fresh') return `${n} ${plural(n, 'свежий', 'свежих', 'свежих')}`;
    if (kind === 'cracked') return `${n} ${plural(n, 'дроблёный', 'дроблёных', 'дроблёных')}`;
    return `${n} ${plural(n, kind === 'large' ? 'большой' : 'маленький', 'больших', 'больших')}`;
  }
  for (const [re, word] of MEASURE_WORDS) {
    if (re.test(s)) return word;
  }
  // Fallback — оригинал, если формат не распознан.
  return original;
}

/** Для дробных количеств русский требует форму родительного падежа ед. ч. («0,75 бутылки»). */
function qtyForm(value: number): number {
  return Number.isInteger(value) ? value : 2;
}

function formatQty(v: number): string {
  if (Number.isInteger(v)) return String(v);
  return v.toFixed(2).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',');
}

function convertUnit(value: number, unit: string): number | null {
  if (/^(oz|fl oz|ounce|ounces|fluid ounce)/.test(unit)) return value * 30;
  if (/^(cl|centilit)/.test(unit)) return value * 10;
  if (/^(ml|millilit)/.test(unit)) return value;
  if (/^(l|liter|litre)$/.test(unit)) return value * 1000;
  if (/^(tsp|teaspoon)/.test(unit)) return value * 5;
  if (/^(tbsp|tblsp|tablespoon)/.test(unit)) return value * 15;
  if (/^(shot|jigger)/.test(unit)) return value * 45;
  if (/^(cup)/.test(unit)) return value * 240;
  if (/^(pint)/.test(unit)) return value * 473;
  if (/^(qt|quart)/.test(unit)) return value * 946;
  if (/^(gal|gallon)/.test(unit)) return value * 3785;
  if (/^(fifth)/.test(unit)) return value * 750;
  return null;
}

const MEASURE_WORDS: Array<[RegExp, string]> = [
  [/^(dash)$/i, 'дэш'],
  [/^(pinch)$/i, 'щепотка'],
  [/^(cubes?)$/i, 'кубики льда'],
  [/^(crushed)$/i, 'дроблёный лёд'],
  [/^(chilled)$/i, 'охлаждённый'],
  [/^(twist of)$/i, 'цепочка цедры'],
  [/^(sprig)$/i, 'веточка'],
  [/^(whole)$/i, 'целый'],
  [/^(ground)$/i, 'молотый'],
  [/^(frozen)$/i, 'замороженный'],
  [/^(chopped|coarse)$/i, 'измельчённый'],
  [/^(wedges?)$/i, 'дольки'],
  [/^(fresh)$/i, 'свежий'],
  [/^(by taste)$/i, 'по вкусу'],
];

export function localizeAmount(raw: string | null | undefined): string {
  return formatMeasure(raw);
}
