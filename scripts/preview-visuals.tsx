import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CocktailArt } from '../web/src/components/CocktailArt.js';
import { GLASS_LABELS, METHOD_LABELS, type Cocktail, type VisualSpec } from '../src/core/types.js';

interface Sample {
  name: string;
  method: Cocktail['method'];
  glass: Cocktail['glass'];
  abv: number;
  note: string;
  spec: VisualSpec;
  ingredients: Array<{ name: string; color: string }>;
}

const SAMPLES: Sample[] = [
  {
    name: 'Розовый закат',
    method: 'build',
    glass: 'hurricane',
    abv: 12,
    note: 'Харрикейн, слои, лёд, апельсин',
    ingredients: [
      { name: 'Гренадин', color: '#C2183A' },
      { name: 'Апельсиновый сок', color: '#F7A531' },
      { name: 'Белый ром', color: '#F2EFE4' },
    ],
    spec: {
      glass: 'hurricane',
      layers: [
        { color: '#C2183A', ratio: 0.24 },
        { color: '#F47C42', ratio: 0.38 },
        { color: '#F2D9B0', ratio: 0.38 },
      ],
      ice: 'cubes',
      garnish: ['orange'],
      bubbles: false,
      cream: false,
    },
  },
  {
    name: 'Мятный бриз',
    method: 'build',
    glass: 'highball',
    abv: 9,
    note: 'Хайбол, пузырьки, лайм и мята',
    ingredients: [
      { name: 'Блю кюрасао', color: '#1E88E5' },
      { name: 'Сок лайма', color: '#C7E36A' },
      { name: 'Содовая', color: '#E6F4FA' },
    ],
    spec: {
      glass: 'highball',
      layers: [
        { color: '#1E88E5', ratio: 0.18 },
        { color: '#8FCB5A', ratio: 0.32 },
        { color: '#DDF1F5', ratio: 0.5 },
      ],
      ice: 'cubes',
      garnish: ['lime', 'mint'],
      bubbles: true,
      cream: false,
    },
  },
  {
    name: 'Эспрессо-мартини',
    method: 'shake',
    glass: 'martini',
    abv: 16,
    note: 'Мартини, кофейные слои, вишня',
    ingredients: [
      { name: 'Кофейный ликёр', color: '#3B2314' },
      { name: 'Водка', color: '#E8F1F8' },
    ],
    spec: {
      glass: 'martini',
      layers: [
        { color: '#2B170D', ratio: 0.42 },
        { color: '#6B4229', ratio: 0.2 },
        { color: '#C9A27A', ratio: 0.38 },
      ],
      ice: 'none',
      garnish: ['cherry'],
      bubbles: false,
      cream: false,
    },
  },
  {
    name: 'Тропический купе',
    method: 'shake',
    glass: 'coupe',
    abv: 14,
    note: 'Купе, три слоя, лайм',
    ingredients: [
      { name: 'Ананасовый сок', color: '#F4D96B' },
      { name: 'Белый ром', color: '#F2EFE4' },
      { name: 'Блю кюрасао', color: '#1E88E5' },
    ],
    spec: {
      glass: 'coupe',
      layers: [
        { color: '#E8B93A', ratio: 0.42 },
        { color: '#F0E2B8', ratio: 0.3 },
        { color: '#2E8FD8', ratio: 0.28 },
      ],
      ice: 'none',
      garnish: ['lime'],
      bubbles: false,
      cream: false,
    },
  },
  {
    name: 'Вишнёвый рокс',
    method: 'stir',
    glass: 'rocks',
    abv: 18,
    note: 'Рокс, сливочная пенка, вишня',
    ingredients: [
      { name: 'Вишнёвый ликёр', color: '#B01E3C' },
      { name: 'Бурбон', color: '#B5651D' },
      { name: 'Сливки', color: '#F7F3EA' },
    ],
    spec: {
      glass: 'rocks',
      layers: [
        { color: '#8E1730', ratio: 0.36 },
        { color: '#B5651D', ratio: 0.34 },
        { color: '#DCC09B', ratio: 0.3 },
      ],
      ice: 'cubes',
      garnish: ['cherry'],
      bubbles: false,
      cream: true,
    },
  },
  {
    name: 'Б-52',
    method: 'build',
    glass: 'shot',
    abv: 20,
    note: 'Шот, три ликёра без льда',
    ingredients: [
      { name: 'Кофейный ликёр', color: '#3B2314' },
      { name: 'Сливки', color: '#F7F3EA' },
      { name: 'Апельсиновый ликёр', color: '#F5A623' },
    ],
    spec: {
      glass: 'shot',
      layers: [
        { color: '#2B170D', ratio: 0.34 },
        { color: '#F3E7CF', ratio: 0.33 },
        { color: '#E89A1C', ratio: 0.33 },
      ],
      ice: 'none',
      garnish: [],
      bubbles: false,
      cream: false,
    },
  },
];

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function card(s: Sample): string {
  const art = renderToStaticMarkup(
    React.createElement(CocktailArt, { spec: s.spec, title: s.name, className: 'art-svg' }),
  );
  return `
    <article class="cocktail-card">
      <div class="art-stage">
        <div class="art-glow"></div>
        ${art}
      </div>
      <div class="card-body">
        <div class="card-kicker">${esc(GLASS_LABELS[s.glass])} · ${esc(METHOD_LABELS[s.method])} · ≈ ${s.abv}%</div>
        <h2>${esc(s.name)}</h2>
        <p class="note">${esc(s.note)}</p>
        <ul class="ingredients">
          ${s.ingredients.map((i) => `<li><span class="dot" style="background:${i.color}"></span>${esc(i.name)}</li>`).join('')}
        </ul>
      </div>
    </article>`;
}

function exportMock(s: Sample): string {
  const art = renderToStaticMarkup(React.createElement(CocktailArt, { spec: s.spec, title: s.name, className: 'export-art' }));
  const left = s.ingredients.slice(0, Math.ceil(s.ingredients.length / 2));
  const right = s.ingredients.slice(Math.ceil(s.ingredients.length / 2));
  const row = (i: { name: string; color: string }) =>
    `<div class="export-ing"><span class="export-dot" style="background:${i.color}"></span><span>${esc(i.name)}</span><span class="export-ml">40 мл</span></div>`;
  return `
    <div class="export-frame">
      <div class="export-top"><span class="export-brand">🍸 Коктейльная рулетка</span><span class="export-tag">Новинка</span></div>
      <div class="export-mid">
        <div class="export-col left">${left.map(row).join('')}</div>
        <div class="export-art-wrap">${art}</div>
        <div class="export-col right">${right.map(row).join('')}</div>
      </div>
      <div class="export-bottom">
        <div class="export-title">${esc(s.name)}</div>
        <div class="export-meta">${esc(GLASS_LABELS[s.glass])} · ${esc(METHOD_LABELS[s.method])} · ≈ ${s.abv}% об. · Украшение: апельсин</div>
      </div>
    </div>`;
}

const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Коктейльная рулетка — визуал, прототип A</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 36px 28px 56px;
    background: radial-gradient(1200px 600px at 50% -10%, #2a2018 0%, #120f0d 60%, #0b0908 100%);
    color: #f6efe6;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  }
  .wrap { max-width: 1180px; margin: 0 auto; }
  header.page { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; margin-bottom: 26px; }
  .page h1 { font-size: 30px; margin: 0 0 6px; letter-spacing: -0.02em; }
  .page p { margin: 0; color: #a69a8c; font-size: 14px; max-width: 720px; line-height: 1.45; }
  .badge { flex-shrink: 0; font-size: 12px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: #f6a94a; background: rgba(246,169,74,.13); border: 1px solid rgba(246,169,74,.32); padding: 7px 11px; border-radius: 999px; }
  .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
  .cocktail-card {
    background: linear-gradient(180deg, #1c1815 0%, #161311 100%);
    border: 1px solid rgba(255,255,255,.075);
    border-radius: 22px; overflow: hidden;
    box-shadow: 0 18px 40px rgba(0,0,0,.35);
  }
  .art-stage {
    position: relative; height: 292px; display: flex; align-items: center; justify-content: center;
    background: radial-gradient(260px 220px at 50% 42%, rgba(246,169,74,.14), transparent 70%), linear-gradient(180deg, #241e19 0%, #1a1613 100%);
    border-bottom: 1px solid rgba(255,255,255,.06);
  }
  .art-glow {
    position: absolute; width: 190px; height: 190px; border-radius: 50%;
    background: radial-gradient(circle, rgba(246,169,74,.2) 0%, rgba(246,169,74,0) 68%);
    filter: blur(2px);
  }
  .art-svg { position: relative; width: 232px; height: 278px; filter: drop-shadow(0 16px 22px rgba(0,0,0,.45)); }
  .card-body { padding: 16px 17px 17px; }
  .card-kicker { font-size: 11px; font-weight: 800; letter-spacing: .07em; text-transform: uppercase; color: #c58b4a; margin-bottom: 6px; }
  .card-body h2 { margin: 0 0 4px; font-size: 20px; letter-spacing: -0.015em; }
  .note { margin: 0 0 12px; font-size: 13px; color: #9d9184; }
  .ingredients { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
  .ingredients li { display: inline-flex; align-items: center; gap: 6px; padding: 4px 9px; border-radius: 999px; background: rgba(255,255,255,.055); font-size: 12px; color: #d9cfc2; }
  .dot { width: 8px; height: 8px; border-radius: 50%; box-shadow: 0 0 0 1px rgba(255,255,255,.25); flex-shrink: 0; }
  .export-section { margin-top: 34px; }
  .export-section h3 { margin: 0 0 6px; font-size: 20px; }
  .export-section > p { margin: 0 0 16px; color: #9d9184; font-size: 14px; }
  .export-frame {
    width: 100%; max-width: 920px; aspect-ratio: 4 / 3; border-radius: 22px; overflow: hidden;
    background: radial-gradient(600px 400px at 50% 36%, #33261c 0%, #1a1411 62%, #120e0c 100%);
    border: 1px solid rgba(255,255,255,.09);
    box-shadow: 0 24px 60px rgba(0,0,0,.45);
    display: flex; flex-direction: column; padding: 26px 30px 24px;
  }
  .export-top { display: flex; align-items: center; justify-content: space-between; }
  .export-brand { font-size: 13px; font-weight: 700; color: #d9c9b5; letter-spacing: .02em; }
  .export-tag { font-size: 11px; font-weight: 800; letter-spacing: .07em; text-transform: uppercase; color: #f6a94a; border: 1px solid rgba(246,169,74,.4); border-radius: 999px; padding: 4px 10px; }
  .export-mid { flex: 1; display: grid; grid-template-columns: 1fr 1.1fr 1fr; align-items: center; gap: 14px; min-height: 0; }
  .export-col { display: flex; flex-direction: column; gap: 16px; }
  .export-col.left { text-align: left; }
  .export-col.right { text-align: right; }
  .export-ing { display: flex; flex-direction: column; gap: 3px; font-size: 14px; font-weight: 650; color: #f1e7da; }
  .export-dot { display: none; }
  .export-ml { font-size: 12px; font-weight: 500; color: #a39686; }
  .export-col.right .export-ing { align-items: flex-end; }
  .export-art-wrap { height: 100%; display: flex; align-items: center; justify-content: center; }
  .export-art { width: 100%; max-width: 250px; height: auto; filter: drop-shadow(0 20px 24px rgba(0,0,0,.45)); }
  .export-bottom { text-align: center; padding-top: 8px; }
  .export-title { font-size: clamp(22px, 3.4vw, 34px); font-weight: 800; letter-spacing: -0.02em; }
  .export-meta { margin-top: 5px; font-size: clamp(11px, 1.4vw, 14px); color: #b7a794; }
  @media (max-width: 920px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 620px) { body { padding: 22px 14px 40px; } .grid { grid-template-columns: 1fr; } header.page { flex-direction: column; align-items: flex-start; } }
</style>
</head>
<body>
<div class="wrap">
  <header class="page">
    <div>
      <h1>Коктейльная рулетка — визуал</h1>
      <p>Прототип A: плоский «барный» SVG без ИИ. Шесть бокалов, слои по плотности, лёд, пузырьки, сливочная пенка и гарниры. Внизу — пример экспортной карточки 4:3.</p>
    </div>
    <span class="badge">ветка visuals · прототип</span>
  </header>
  <section class="grid">
    ${SAMPLES.map(card).join('')}
  </section>
  <section class="export-section">
    <h3>Экспортная карточка 4:3 (макет)</h3>
    <p>Тёмный фон, бокал в центре, ингредиенты по бокам, название и параметры снизу.</p>
    ${exportMock({ ...SAMPLES[0]!, ingredients: SAMPLES[0]!.ingredients })}
  </section>
</div>
</body>
</html>`;

const out = path.resolve(import.meta.dirname, '..', 'docs', 'visuals', 'preview.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html, 'utf8');
console.log('written', out);
