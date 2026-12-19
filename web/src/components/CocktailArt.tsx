import { useRef } from 'react';
import type { GlassId, VisualSpec } from '../../../src/core/types.js';

// Счётчик, а не useId: id должны быть уникальны и при отдельных renderToStaticMarkup (превью, экспорт).
let artSequence = 0;

export interface CocktailArtProps {
  spec: VisualSpec;
  className?: string;
  /** Подпись для скринридеров; если не задана — SVG декоративный. */
  title?: string;
}

interface GlassGeometry {
  outer: string;
  inner: string;
  rim: { cx: number; cy: number; rx: number; ry: number };
  fillTop: number;
  fillBottom: number;
  surfaceRx: number;
  highlight: string;
  shadowRx: number;
  garnish: { x: number; y: number; rotate: number };
  stem?: { top: number; bottom: number; baseRx: number };
}

const GLASS: Record<GlassId, GlassGeometry> = {
  rocks: {
    outer: 'M 54 92 L 66 194 Q 68 204 80 204 L 120 204 Q 132 204 134 194 L 146 92',
    inner: 'M 58 96 L 69 192 Q 71 199 80 199 L 120 199 Q 129 199 131 192 L 142 96 Z',
    rim: { cx: 100, cy: 92, rx: 46, ry: 7 },
    fillTop: 104,
    fillBottom: 198,
    surfaceRx: 42,
    highlight: 'M 73 108 L 80 188',
    shadowRx: 48,
    garnish: { x: 145, y: 90, rotate: 18 },
  },
  highball: {
    outer: 'M 66 40 L 74 198 Q 75 205 83 205 L 117 205 Q 125 205 126 198 L 134 40',
    inner: 'M 70 44 L 77 196 Q 78 200 84 200 L 116 200 Q 122 200 123 196 L 130 44 Z',
    rim: { cx: 100, cy: 40, rx: 34, ry: 6 },
    fillTop: 56,
    fillBottom: 199,
    surfaceRx: 30,
    highlight: 'M 81 66 L 86 186',
    shadowRx: 36,
    garnish: { x: 132, y: 38, rotate: 22 },
  },
  martini: {
    outer: 'M 40 52 L 100 146 L 160 52',
    inner: 'M 46 56 L 100 140 L 154 56 Z',
    rim: { cx: 100, cy: 52, rx: 60, ry: 6 },
    fillTop: 60,
    fillBottom: 139,
    surfaceRx: 44,
    highlight: 'M 68 64 L 96 126',
    shadowRx: 36,
    garnish: { x: 158, y: 50, rotate: -18 },
    stem: { top: 146, bottom: 194, baseRx: 30 },
  },
  coupe: {
    outer: 'M 42 58 Q 48 114 100 118 Q 152 114 158 58',
    inner: 'M 47 62 Q 54 109 100 113 Q 146 109 153 62 Z',
    rim: { cx: 100, cy: 58, rx: 58, ry: 6.5 },
    fillTop: 66,
    fillBottom: 113,
    surfaceRx: 48,
    highlight: 'M 64 70 Q 68 98 92 108',
    shadowRx: 38,
    garnish: { x: 156, y: 56, rotate: 20 },
    stem: { top: 118, bottom: 194, baseRx: 30 },
  },
  hurricane: {
    outer:
      'M 54 44 C 62 70 74 78 76 94 C 78 110 60 118 60 140 C 60 166 78 178 80 198 Q 82 205 90 205 L 110 205 Q 118 205 120 198 C 122 178 140 166 140 140 C 140 118 122 110 124 94 C 126 78 138 70 146 44',
    inner:
      'M 58 48 C 66 71 77 80 79 95 C 81 109 64 118 64 140 C 64 163 81 176 83 196 Q 84 200 90 200 L 110 200 Q 116 200 117 196 C 119 176 136 163 136 140 C 136 118 119 109 121 95 C 123 80 134 71 142 48 Z',
    rim: { cx: 100, cy: 44, rx: 46, ry: 7 },
    fillTop: 57,
    fillBottom: 199,
    surfaceRx: 40,
    highlight: 'M 65 62 C 72 80 83 87 85 97 C 87 109 71 120 70 140 C 70 161 86 174 88 188',
    shadowRx: 40,
    garnish: { x: 145, y: 42, rotate: 16 },
  },
  shot: {
    outer: 'M 64 132 L 74 198 Q 75 204 82 204 L 118 204 Q 125 204 126 198 L 136 132',
    inner: 'M 68 135 L 77 196 Q 78 200 84 200 L 116 200 Q 122 200 123 196 L 132 135 Z',
    rim: { cx: 100, cy: 132, rx: 36, ry: 6 },
    fillTop: 140,
    fillBottom: 199,
    surfaceRx: 32,
    highlight: 'M 80 146 L 86 190',
    shadowRx: 34,
    garnish: { x: 136, y: 130, rotate: 15 },
  },
};

const CITRUS: Record<string, { rind: string; flesh: string; light: string }> = {
  lime: { rind: '#5f8f22', flesh: '#b9dd63', light: '#e2f39d' },
  lemon: { rind: '#d9b21f', flesh: '#f3e37c', light: '#fff5b8' },
  orange: { rind: '#d96b16', flesh: '#f7a531', light: '#ffd27a' },
  grapefruit: { rind: '#c95252', flesh: '#f47c7c', light: '#ffc2b8' },
  pineapple: { rind: '#c99b1f', flesh: '#f4d96b', light: '#fff0a8' },
};

function normalizeGarnish(value: string): string {
  const v = value.toLowerCase();
  if (v.includes('lime') || v.includes('лайм')) return 'lime';
  if (v.includes('lemon') || v.includes('лимон')) return 'lemon';
  if (v.includes('orange') || v.includes('апельсин') || v.includes('грейпфрут') || v.includes('grapefruit')) return 'orange';
  if (v.includes('cherry') || v.includes('вишн')) return 'cherry';
  if (v.includes('mint') || v.includes('мят')) return 'mint';
  if (v.includes('pineapple') || v.includes('ананас')) return 'pineapple';
  if (v.includes('umbrella') || v.includes('зонтик')) return 'umbrella';
  if (v.includes('straw') || v.includes('трубоч')) return 'straw';
  return v;
}

function CitrusWheel({ kind, id }: { kind: string; id: string }) {
  const c = CITRUS[kind] ?? CITRUS.lemon!;
  const segments = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return {
      x1: 100 + Math.cos(a) * 4,
      y1: 100 + Math.sin(a) * 4,
      x2: 100 + Math.cos(a) * 13.5,
      y2: 100 + Math.sin(a) * 13.5,
    };
  });
  return (
    <g>
      <circle cx="0" cy="0" r="17" fill={c.rind} />
      <circle cx="0" cy="0" r="14.5" fill={c.flesh} stroke={c.light} strokeWidth="1.4" />
      <g transform="translate(0 0)">
        {segments.map((s, i) => (
          <line
            key={i}
            x1={s.x1 - 100}
            y1={s.y1 - 100}
            x2={s.x2 - 100}
            y2={s.y2 - 100}
            stroke={c.rind}
            strokeOpacity="0.55"
            strokeWidth="1.1"
          />
        ))}
      </g>
      <circle cx="0" cy="0" r="3" fill={c.light} />
      <path d="M -11 -7 A 14 14 0 0 1 2 -14" fill="none" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="1.6" strokeLinecap="round" />
      {/* уникальный id используется в градиенте позже */}
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.18" />
        </radialGradient>
      </defs>
      <circle cx="0" cy="0" r="17" fill={`url(#${id})`} />
    </g>
  );
}

function Garnish({ kind, id }: { kind: string; id: string }) {
  switch (kind) {
    case 'lime':
    case 'lemon':
    case 'orange':
    case 'pineapple':
      return <CitrusWheel kind={kind} id={id} />;
    case 'cherry':
      return (
        <g>
          <path d="M 1 -8 C 3 -16 9 -21 15 -23" fill="none" stroke="#7a9a3a" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="0" cy="0" r="8.5" fill="#a5142c" />
          <circle cx="-2" cy="-2" r="6.5" fill="#d92b3d" />
          <circle cx="-4" cy="-4.5" r="2" fill="#ffffff" fillOpacity="0.55" />
        </g>
      );
    case 'mint':
      return (
        <g>
          <path d="M 0 14 C -1 5 1 -6 3 -17" fill="none" stroke="#4f7a2a" strokeWidth="1.8" strokeLinecap="round" />
          {[
            { x: -8, y: 5, r: -52, s: 0.95 },
            { x: 9, y: 2, r: 45, s: 0.9 },
            { x: -7, y: -6, r: -35, s: 0.82 },
            { x: 8, y: -9, r: 38, s: 0.78 },
            { x: 2, y: -17, r: 0, s: 0.75 },
          ].map((leaf, i) => (
            <g key={i} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.r}) scale(${leaf.s})`}>
              <path d="M 0 0 C 6 -9 16 -9 20 0 C 16 9 6 9 0 0 Z" fill={i % 2 ? '#4d8f3a' : '#67ad4a'} />
              <path d="M 2 0 L 16 0" stroke="#a9d784" strokeOpacity="0.6" strokeWidth="1" strokeLinecap="round" />
            </g>
          ))}
        </g>
      );
    case 'umbrella':
      return (
        <g>
          <path d="M 0 0 L 14 22" stroke="#d8b27a" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M -18 -6 Q 0 -28 18 -6 Q 9 -10 0 -6 Q -9 -10 -18 -6 Z" fill="#e2574c" />
          <path d="M -9 -14 Q 0 -21 9 -14" fill="none" stroke="#ffe0b2" strokeWidth="1.2" />
        </g>
      );
    case 'straw':
      return (
        <g>
          <rect x="-3" y="-20" width="6" height="82" rx="3" fill="#ef6a5a" transform="rotate(12)" />
          <path d="M -4 -12 L 4 -8 M -4 2 L 4 6 M -4 16 L 4 20 M -4 30 L 4 34" stroke="#ffd9cf" strokeOpacity="0.75" strokeWidth="1.6" transform="rotate(12)" />
        </g>
      );
    default:
      return null;
  }
}

export function CocktailArt({ spec, className, title }: CocktailArtProps) {
  const idRef = useRef<string | null>(null);
  if (!idRef.current) {
    artSequence += 1;
    idRef.current = `ca${artSequence}`;
  }
  const uid = idRef.current;
  const g = GLASS[spec.glass];
  const layers = spec.layers.length > 0 ? spec.layers : [{ color: '#d6b06c', ratio: 1 }];
  const totalRatio = layers.reduce((s, l) => s + Math.max(0, l.ratio), 0) || 1;
  const liquidHeight = g.fillBottom - g.fillTop;

  let offset = 0;
  const layerRects = layers.map((layer, i) => {
    const h = (Math.max(0, layer.ratio) / totalRatio) * liquidHeight;
    const y = g.fillBottom - offset - h;
    offset += h;
    return { key: i, y, h: h + 0.4, color: layer.color };
  });

  const garnish = spec.garnish.map(normalizeGarnish).filter(Boolean);
  const cube = Math.min(16, Math.max(10, g.surfaceRx * 0.3));
  const cubePositions = [
    { dx: -g.surfaceRx * 0.42, dy: 0.16, rot: -16 },
    { dx: g.surfaceRx * 0.2, dy: 0.2, rot: 22 },
    { dx: -g.surfaceRx * 0.08, dy: 0.36, rot: 8 },
  ];
  const bubbles = [
    { dx: -10, ty: 0.18, r: 2.1 },
    { dx: 12, ty: 0.3, r: 1.5 },
    { dx: -4, ty: 0.46, r: 2.7 },
    { dx: 8, ty: 0.62, r: 1.8 },
    { dx: -9, ty: 0.76, r: 1.4 },
    { dx: 4, ty: 0.87, r: 2.2 },
  ];

  return (
    <svg
      viewBox="0 0 200 240"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <clipPath id={`${uid}-glass`}>
          <path d={g.inner} />
        </clipPath>
        <linearGradient id={`${uid}-shade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.3" />
          <stop offset="16%" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="45%" stopColor="#000000" stopOpacity="0" />
          <stop offset="82%" stopColor="#000000" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.32" />
        </linearGradient>
        <linearGradient id={`${uid}-bottom`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.26" />
        </linearGradient>
        <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-cream`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffaf0" />
          <stop offset="100%" stopColor="#e8d8bd" />
        </linearGradient>
      </defs>

      {/* тень на стойке */}
      <ellipse cx="100" cy={g.stem ? 202 : 209} rx={g.shadowRx} ry="6" fill={`url(#${uid}-shadow)`} />

      {/* ножка и подставка */}
      {g.stem ? (
        <g>
          <ellipse cx="100" cy={g.stem.bottom + 4} rx={g.stem.baseRx} ry="5.5" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.55)" strokeWidth="1.6" />
          <line x1="100" y1={g.stem.top} x2="100" y2={g.stem.bottom} stroke="rgba(255,255,255,0.62)" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      ) : null}

      {/* жидкость и лёд внутри бокала */}
      <g clipPath={`url(#${uid}-glass)`}>
        {layerRects.map((r) => (
          <rect key={r.key} x="20" y={r.y} width="160" height={r.h} fill={r.color} />
        ))}
        {/* лёгкая растушёвка границ слоёв */}
        <rect x="20" y={g.fillTop} width="160" height={liquidHeight} fill={`url(#${uid}-bottom)`} opacity="0.55" />

        {spec.cream ? (
          <g>
            <ellipse cx="100" cy={g.fillTop + 2} rx={g.surfaceRx * 0.88} ry="6.5" fill={`url(#${uid}-cream)`} />
            <circle cx={100 - g.surfaceRx * 0.55} cy={g.fillTop - 1} r="6" fill="#fbf4e6" />
            <circle cx={100 + g.surfaceRx * 0.48} cy={g.fillTop - 0.5} r="5" fill="#f6ecda" />
            <ellipse cx="100" cy={g.fillTop - 3} rx={g.surfaceRx * 0.58} ry="4" fill="#fffaf0" />
          </g>
        ) : (
          <rect x="20" y={g.fillTop} width="160" height="1.6" fill="#ffffff" fillOpacity="0.28" />
        )}

        {spec.bubbles
          ? bubbles.map((b, i) => (
              <circle
                key={i}
                cx={100 + b.dx}
                cy={g.fillTop + b.ty * liquidHeight}
                r={b.r}
                fill="#ffffff"
                fillOpacity="0.42"
                stroke="#ffffff"
                strokeOpacity="0.55"
                strokeWidth="0.7"
              />
            ))
          : null}

        {spec.ice === 'cubes'
          ? cubePositions.map((c, i) => (
              <rect
                key={i}
                x={100 + c.dx - cube / 2}
                y={g.fillTop + c.dy * liquidHeight}
                width={cube}
                height={cube}
                rx="3"
                fill="#ffffff"
                fillOpacity="0.16"
                stroke="#ffffff"
                strokeOpacity="0.6"
                strokeWidth="1.2"
                transform={`rotate(${c.rot} ${100 + c.dx} ${g.fillTop + c.dy * liquidHeight + cube / 2})`}
              />
            ))
          : null}

        {spec.ice === 'crushed'
          ? Array.from({ length: 16 }, (_, i) => {
              const angle = i * 2.4;
              const dx = Math.cos(angle) * g.surfaceRx * (0.15 + (i % 4) * 0.16);
              const dy = ((i * 37) % 100) / 100;
              return (
                <g key={i} transform={`translate(${100 + dx} ${g.fillTop + 2 + dy * Math.min(34, liquidHeight * 0.34)}) rotate(${(i * 47) % 90})`}>
                  <rect x="-3.2" y="-2.6" width="6.4" height="5.2" rx="1.4" fill="#ffffff" fillOpacity="0.42" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="0.8" />
                </g>
              );
            })
          : null}

        {/* блик и тень по форме жидкости */}
        <rect x="20" y={g.fillTop} width="160" height={liquidHeight} fill={`url(#${uid}-shade)`} />
      </g>

      {/* контур бокала */}
      <path d={g.outer} fill="none" stroke="rgba(255,255,255,0.72)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      <ellipse cx={g.rim.cx} cy={g.rim.cy} rx={g.rim.rx} ry={g.rim.ry} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.8" />
      <path d={g.highlight} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2.6" strokeLinecap="round" />

      {/* украшения на кромке */}
      {garnish.slice(0, 2).map((kind, i) => {
        const anchor = i === 0 ? g.garnish : { x: 200 - g.garnish.x, y: g.garnish.y - 3, rotate: -g.garnish.rotate * 0.8 };
        return (
          <g key={`${kind}-${i}`} transform={`translate(${anchor.x} ${anchor.y}) rotate(${anchor.rotate})`}>
            <Garnish kind={kind} id={`${uid}-garnish-${i}`} />
          </g>
        );
      })}
    </svg>
  );
}
