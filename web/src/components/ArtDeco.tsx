import type { ReactNode } from 'react';

export type IconName =
  | 'dice'
  | 'share'
  | 'copy'
  | 'link'
  | 'users'
  | 'check'
  | 'crown'
  | 'trophy'
  | 'plus'
  | 'flag'
  | 'clock'
  | 'lock'
  | 'ballot'
  | 'diamond';

const PATHS: Record<IconName, ReactNode> = {
  dice: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="1" />
      <circle cx="8.2" cy="8.2" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="15.8" cy="8.2" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="8.2" cy="15.8" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="15.8" cy="15.8" r="1.15" fill="currentColor" stroke="none" />
    </>
  ),
  share: (
    <>
      <circle cx="18" cy="5.5" r="2.2" />
      <circle cx="6" cy="12" r="2.2" />
      <circle cx="18" cy="18.5" r="2.2" />
      <path d="M8 11 L16 6.5 M8 13 L16 17.5" />
    </>
  ),
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="1" />
      <path d="M16 8 V4 H4 V16 H8" />
    </>
  ),
  link: (
    <>
      <path d="M10.5 13.5 L13.5 10.5" />
      <path d="M9 15 L7 17 A3.5 3.5 0 0 1 2 12 L5 9 A3.5 3.5 0 0 1 9 9" />
      <path d="M15 9 L17 7 A3.5 3.5 0 0 1 22 12 L19 15 A3.5 3.5 0 0 1 15 15" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20 C3 16.2 5.5 14 9 14 C12.5 14 15 16.2 15 20" />
      <circle cx="17" cy="9" r="2.3" />
      <path d="M16 14 C19.5 14 21.5 16 21.5 19" />
    </>
  ),
  check: <path d="M4 12.5 L9.5 18 L20 6.5" />,
  crown: (
    <>
      <path d="M3 18 L5 8 L10 12 L12 5 L14 12 L19 8 L21 18 Z" />
      <path d="M4 20.5 H20" />
    </>
  ),
  trophy: (
    <>
      <path d="M7 4 H17 V9 C17 12.6 15 15 12 15 C9 15 7 12.6 7 9 Z" />
      <path d="M7 6 H4 V9 C4 11 5.5 12 7 12 M17 6 H20 V9 C20 11 18.5 12 17 12" />
      <path d="M12 15 V20 M8 20 H16" />
    </>
  ),
  plus: <path d="M12 5 V19 M5 12 H19" />,
  flag: (
    <>
      <path d="M6 21 V4" />
      <path d="M6 4 H18 L15 8 L18 12 H6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7 V12 L15.5 14" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="1" />
      <path d="M8 11 V8 C8 5 10 3.5 12 3.5 C14 3.5 16 5 16 8 V11" />
      <path d="M12 14.5 V17" />
    </>
  ),
  ballot: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="1" />
      <path d="M8 12.5 L11 15.5 L16.5 9" />
    </>
  ),
  diamond: (
    <>
      <path d="M12 2.5 L21.5 12 L12 21.5 L2.5 12 Z" />
      <path d="M12 7 L17 12 L12 17 L7 12 Z" />
    </>
  ),
};

export function Icon({ name, className, size = 18 }: { name: IconName; className?: string; size?: number }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}

/** Маленькая марка для топбара: ромб с веером. */
export function DecoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
      <path d="M20 2.5 L37.5 20 L20 37.5 L2.5 20 Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M20 7.5 L32.5 20 L20 32.5 L7.5 20 Z" stroke="currentColor" strokeWidth="0.8" opacity="0.55" />
      <path d="M20 20 L20 11 M20 20 L27.5 14.2 M20 20 L27.5 25.8 M20 20 L20 29 M20 20 L12.5 25.8 M20 20 L12.5 14.2" stroke="currentColor" strokeWidth="1.1" />
      <path d="M20 14.5 L25.5 20 L20 25.5 L14.5 20 Z" fill="currentColor" />
    </svg>
  );
}

/** Крупная эмблема: мартини на фоне веера. */
export function DecoEmblem({ className }: { className?: string }) {
  const rays = Array.from({ length: 9 }, (_, i) => {
    const angle = (-80 + i * 20) * (Math.PI / 180);
    const r1 = 48;
    const r2 = 66;
    return {
      x1: 110 + Math.sin(angle) * r1,
      y1: 132 - Math.cos(angle) * r1,
      x2: 110 + Math.sin(angle) * r2,
      y2: 132 - Math.cos(angle) * r2,
    };
  });
  return (
    <svg className={className} viewBox="0 0 220 160" fill="none" aria-hidden="true" focusable="false">
      {rays.map((r, i) => (
        <line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke="currentColor" strokeWidth="1.1" opacity={i % 2 === 0 ? 0.8 : 0.45} />
      ))}
      <path d="M48 132 A62 62 0 0 1 172 132" stroke="currentColor" strokeWidth="1.2" />
      <path d="M58 132 A52 52 0 0 1 162 132" stroke="currentColor" strokeWidth="0.8" opacity="0.55" />
      <path d="M40 132 H80 M140 132 H180" stroke="currentColor" strokeWidth="1" opacity="0.7" />
      <path d="M40 132 L46 127 L52 132 L46 137 Z M180 132 L174 127 L168 132 L174 137 Z" fill="currentColor" opacity="0.8" />
      <path d="M76 48 H144 L110 98 Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" />
      <path d="M82 56 H138 L110 96 Z" fill="currentColor" opacity="0.1" />
      <path d="M88 63 H132" stroke="currentColor" strokeWidth="1" opacity="0.65" />
      <path d="M110 98 V136" stroke="currentColor" strokeWidth="2" />
      <path d="M92 140 H128 M98 136 H122" stroke="currentColor" strokeWidth="1.8" />
      <path d="M110 34 L115 40 L110 46 L105 40 Z" fill="currentColor" />
      <path d="M62 46 L66 50 L62 54 L58 50 Z M158 46 L162 50 L158 54 L154 50 Z" fill="currentColor" opacity="0.7" />
    </svg>
  );
}

/** Линия с ромбом — разделитель в стиле ар-деко. */
export function Ornament({ className }: { className?: string }) {
  return (
    <div className={`ornament ${className ?? ''}`} aria-hidden="true">
      <span />
      <i />
      <span />
    </div>
  );
}

/** Крупная рамка с ромбом для иконок на экранах итогов/ошибок. */
export function IconFrame({ children }: { children: ReactNode }) {
  return (
    <div className="icon-frame" aria-hidden="true">
      <span className="icon-frame-corner tl" />
      <span className="icon-frame-corner tr" />
      <span className="icon-frame-corner bl" />
      <span className="icon-frame-corner br" />
      {children}
    </div>
  );
}
