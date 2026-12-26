import React from 'react';

const Flower: React.FC<{ x: number; y: number; s?: number; color: string; heart: string }> = ({ x, y, s = 1, color, heart }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-5.6" rx="4.3" ry="5.4" fill={color} transform={`rotate(${a})`} />)}
    <circle r="2.6" fill={heart} />
  </g>
);

const BLOOMS: [number, number, number][] = [
  [32, 22, 1.15], [58, 40, 1.35], [84, 24, 1], [104, 50, 1.3], [128, 34, 1.05], [146, 62, 1.2], [172, 50, .95], [70, 66, 1], [20, 52, .95], [122, 78, .9], [190, 70, .8],
];
/** Cành hoa: mai vàng, đào hồng hoặc phượng đỏ. */
export const Branch: React.FC<{ kind: 'mai' | 'dao' | 'phuong'; className?: string }> = ({ kind, className }) => {
  const [color, heart] = { mai: ['#ffd23f', '#c2410c'], dao: ['#ff9dbb', '#c0264f'], phuong: ['#f0321e', '#ffd23f'] }[kind];
  return (
    <svg viewBox="0 0 210 112" className={className} aria-hidden="true">
      <g fill="none" stroke="#4a2114" strokeLinecap="round">
        <path d="M-4 30 C30 30 52 48 88 44 S150 56 198 72" strokeWidth="5" />
        <path d="M40 36 C48 24 66 20 86 22 M92 45 C108 34 118 32 132 32 M60 44 C62 56 66 62 72 68 M112 50 C114 64 118 72 124 80 M10 30 C12 40 16 46 20 52 M150 58 C160 50 166 48 176 48" strokeWidth="2.6" />
      </g>
      {[[48, 26], [98, 36], [160, 62], [66, 56], [118, 66], [182, 60]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="7" ry="2.8" fill="#5fae54" transform={`rotate(${i % 2 ? 35 : -35} ${x} ${y})`} />)}
      {BLOOMS.map(([x, y, s], i) => <Flower key={i} x={x} y={y} s={s} color={color} heart={heart} />)}
    </svg>
  );
};

export const Lantern: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 44 100" className={className} aria-hidden="true">
    <path d="M22 0V20M22 66V74" stroke="#f0b429" strokeWidth="1.6" />
    <ellipse cx="22" cy="43" rx="20" ry="21" fill="#e5271f" />
    <path d="M22 22C36 24 42 34 42 43S36 62 22 64C31 58 33 50 33 43S31 28 22 22Z" fill="#b3130f" />
    <path d="M22 22C10 28 10 58 22 64M22 22C34 28 34 58 22 64" fill="none" stroke="#ffcf4a" strokeWidth="1.2" />
    <rect x="13" y="18" width="18" height="5.5" rx="1.5" fill="#f5b82e" /><rect x="13" y="62.500" width="18" height="5.5" rx="1.5" fill="#f5b82e" />
    <path d="M16 70V88M20 70V94M24 70V94M28 70V88" stroke="#ffcf4a" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** Bánh chưng, bánh tét, miếng bánh cắt và dưa hấu trên mâm. */
export const Cakes: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 290 104" className={className} aria-hidden="true">
    <ellipse cx="146" cy="94" rx="142" ry="9" fill="#5e0b0d" />
    <path d="M6 86H286C280 97 262 101 240 101H52C30 101 12 97 6 86Z" fill="#c98a1b" /><path d="M6 86H286L284 89H8Z" fill="#ffd977" />
    {/* bánh chưng */}
    <path d="M10 34L66 14L122 32L64 54Z" fill="#5da544" /><path d="M10 34L64 54V90L10 68Z" fill="#3f8231" /><path d="M64 54L122 32V67L64 90Z" fill="#2c6525" />
    <path d="M66 14L64 54M38 24L94 43" stroke="#4a9036" strokeWidth="1" />
    <g fill="none" stroke="#fbe9b7" strokeWidth="2.600">
      <path d="M28 41L85 20M46 47.500L103 26M28 41V75.500M46 47.500V83M85 47V82M103 39V74" />
      <path d="M29 27L83 47M47 21L102 39.500M10 51L64 72L122 50" />
    </g>
    <path d="M66 24L82 33L64 43L48 33Z" fill="#e5271f" /><path d="M66 27.500L76 33L64.500 39.500L54 33Z" fill="none" stroke="#ffd23f" strokeWidth="1.4" />
    {/* bánh tét */}
    <path d="M146 46H244A20 21 0 0 1 244 88H146Z" fill="#4a9038" /><path d="M146 70H262A20 21 0 0 1 244 88H146Z" fill="#2f6b27" />
    <path d="M168 46C174 58 174 76 168 88M188 46C194 58 194 76 188 88M208 46C214 58 214 76 208 88M228 46C234 58 234 76 228 88" fill="none" stroke="#fbe9b7" strokeWidth="2.600" />
    <ellipse cx="146" cy="67" rx="17" ry="21" fill="#3b7a2e" /><ellipse cx="146" cy="67" rx="14.500" ry="18.500" fill="#fdf6dc" /><ellipse cx="146" cy="67" rx="8.500" ry="11.500" fill="#f4c63d" /><ellipse cx="146" cy="67" rx="3.800" ry="5.500" fill="#e58a7b" />
    {/* bánh tét dựng chồng phía trên */}
    <path d="M178 14H252A15 16 0 0 1 252 46H178Z" fill="#5da544" /><path d="M178 32H267A15 16 0 0 1 252 46H178Z" fill="#3f8231" />
    <path d="M198 14C203 23 203 37 198 46M216 14C221 23 221 37 216 46M234 14C239 23 239 37 234 46" fill="none" stroke="#fbe9b7" strokeWidth="2.400" />
    <ellipse cx="178" cy="30" rx="13" ry="16" fill="#3b7a2e" /><ellipse cx="178" cy="30" rx="11" ry="14" fill="#fdf6dc" /><ellipse cx="178" cy="30" rx="6.400" ry="8.600" fill="#f4c63d" /><ellipse cx="178" cy="30" rx="2.800" ry="4" fill="#e58a7b" />
  </svg>
);

/** Lân múa: đầu lân bên phải, thân vải phủ, hai người múa. */
export const Lion: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 190 112" className={className} aria-hidden="true">
    <ellipse cx="96" cy="107" rx="84" ry="4" fill="#5e0b0d" />
    {/* đuôi */}
    <path className="tet-tail" d="M22 46C8 42 4 26 12 14C16 22 22 24 28 22C24 30 28 36 34 40Z" fill="#ffd23f" />
    {/* chân */}
    {[[38, 0], [58, 1], [104, 1], [124, 0]].map(([x, odd]) => (
      <g key={x} className={odd ? 'tet-leg tet-leg-odd' : 'tet-leg'} style={{ transformOrigin: `${x + 7}px 76px` }}>
        <path d={`M${x} 72H${x + 15}L${x + 13} 98H${x + 2}Z`} fill="#ffb81f" />
        <path d={`M${x} 82l3.700 5 3.700-5 3.700 5 3.700-5v6l-3.700 5-3.700-5-3.700 5-3.700-5Z`} fill="#fff6dd" />
        <path d={`M${x + 1} 98H${x + 13}L${x + 19} 105H${x + 1}Z`} fill="#c4161c" />
      </g>
    ))}
    {/* thân */}
    <path d="M24 78C16 50 34 32 62 34C84 36 98 26 120 34L136 78Z" fill="#e5271f" />
    <path d="M40 40C48 52 48 66 44 78M66 34C74 50 74 64 70 78M92 33C100 48 100 64 96 78" fill="none" stroke="#ffd23f" strokeWidth="4" />
    <path d="M22 74H136V80l-6 7-6-7-6 7-6-7-6 7-6-7-6 7-6-7-6 7-6-7-6 7-6-7-6 7-6-7-6 7-6-7-6 7-6-7-6 7-6-7-6 7Z" fill="#fff6dd" />
    {/* đầu */}
    <g className="tet-head">
      <path d="M104 52C96 20 118 4 142 6C170 8 184 26 180 50C178 70 164 82 142 82C120 82 108 70 104 52Z" fill="#fff6dd" />
      <path d="M109 50C104 24 122 10 142 11C166 12 177 28 174 48C172 60 160 66 142 66C124 66 112 62 109 50Z" fill="#e5271f" />
      <path d="M142 18C138 10 140 4 146 -1C150 5 152 11 149 18Z" fill="#ffd23f" />
      <path d="M112 22C104 18 102 10 106 4C114 8 119 12 121 17ZM170 22C178 18 182 11 179 5C171 8 165 12 162 17Z" fill="#ffb81f" />
      <path d="M116 33C120 21 134 21 139 31ZM146 31C151 21 164 22 168 33Z" fill="#fff6dd" />
      <circle cx="128" cy="36" r="9" fill="#fff" /><circle cx="156" cy="36" r="9" fill="#fff" />
      <circle cx="130" cy="37" r="4.800" fill="#1f130d" /><circle cx="158" cy="37" r="4.800" fill="#1f130d" /><circle cx="131.500" cy="35" r="1.500" fill="#fff" /><circle cx="159.500" cy="35" r="1.500" fill="#fff" />
      <path d="M134 48C134 42 150 42 150 48C150 53 134 53 134 48Z" fill="#ffd23f" /><circle cx="117" cy="51" r="4" fill="#ffd23f" /><circle cx="167" cy="51" r="4" fill="#ffd23f" />
      <path d="M116 57C130 62 154 62 168 57C166 74 156 80 142 80S118 74 116 57Z" fill="#6d0c10" />
      <path d="M120 59l4 6 4-5 4 6 5-5.500 5 5.500 5-5.500 4 5 4-6 4 5 4-6Z" fill="#fff" />
      <path d="M133 74C137 69 148 69 152 74C149 79 136 79 133 74Z" fill="#ff8fa3" />
      <path d="M118 74C122 90 130 88 134 82C137 94 147 94 150 82C154 88 162 90 166 74C158 82 126 82 118 74Z" fill="#ffd23f" />
    </g>
  </svg>
);
