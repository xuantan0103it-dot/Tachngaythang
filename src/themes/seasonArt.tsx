import React from 'react';

type P = { className?: string };
const Svg: React.FC<P & { box: string; children: React.ReactNode }> = ({ box, className, children }) => <svg viewBox={box} className={className} aria-hidden="true">{children}</svg>;

/** Dải đồi, biển hoặc tuyết kéo giãn hết chiều ngang; màu đi từ xa tới gần. */
export const Land: React.FC<{ layers: [string, string][] }> = ({ layers }) => (
  <svg viewBox="0 0 1200 108" preserveAspectRatio="none" className="sc-land" aria-hidden="true">{layers.map(([color, d]) => <path key={color + d} d={d} fill={color} />)}</svg>
);
export const HILLS = ['M0 74C180 40 320 58 470 66S760 38 900 54 1100 70 1200 50V108H0Z', 'M0 88C160 70 300 92 480 84S820 66 960 80 1120 92 1200 76V108H0Z', 'M0 98C220 88 420 104 640 96S1020 90 1200 98V108H0Z'];

const round = (list: number[][], fill: string) => list.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={fill} />);
/** Cây tán tròn, dùng cho hoa mùa xuân và lá mùa thu. */
export const Tree: React.FC<P & { dark: string; mid: string; light: string; trunk?: string }> = ({ className, dark, mid, light, trunk = '#5b3320' }) => (
  <Svg box="0 0 130 108" className={className}>
    <path d="M58 108C62 84 60 72 52 54L58 51 65 66 76 46 82 49 71 74C70 86 71 98 76 108Z" fill={trunk} />
    <path d="M66 66l10-20 6 3-11 25c-1 12 0 24 5 34h-8c-3-14-3-28-2-42Z" fill="#000" opacity=".18" />
    {round([[34, 48, 22], [62, 30, 27], [94, 46, 23], [58, 52, 20], [80, 56, 17]], dark)}
    {round([[31, 43, 19], [60, 25, 23], [91, 41, 19], [60, 45, 15]], mid)}
    {round([[25, 37, 8], [52, 17, 10], [84, 34, 8], [66, 33, 6], [42, 45, 5], [101, 40, 4]], light)}
  </Svg>
);

export const Swallow: React.FC<P> = ({ className }) => (
  <Svg box="0 0 60 34" className={className}><path d="M2 6C16 4 24 10 29 16 34 8 44 2 58 3 48 7 42 13 38 19L46 32 35 24 26 31 29 22C20 20 12 12 2 6Z" fill="#1f3350" /><path d="M29 16c3 0 6 1 9 3l-9 3Z" fill="#fff" /></Svg>
);
export const Butterfly: React.FC<P> = ({ className }) => (
  <Svg box="0 0 40 34" className={className}><g className="sc-flap"><path d="M20 16C14 0 0 2 2 12c1 7 10 8 18 6C12 19 5 24 9 30c5 5 11-4 11-12ZM20 16C26 0 40 2 38 12c-1 7-10 8-18 6 8 1 15 6 11 12-5 5-11-4-11-12Z" fill="#ff9f1c" /><path d="M9 9l5 4M31 9l-5 4" stroke="#fff3cf" strokeWidth="2.500" strokeLinecap="round" /></g><path d="M20 10V26M20 10l-4-6M20 10l4-6" stroke="#3b2314" strokeWidth="2" strokeLinecap="round" /></Svg>
);
export const Tulips: React.FC<P> = ({ className }) => (
  <Svg box="0 0 190 70" className={className}>
    {[[16, 30, '#ef476f'], [44, 18, '#ffd23f'], [72, 28, '#ff7aa2'], [100, 14, '#ef476f'], [128, 26, '#ffffff'], [156, 18, '#ffd23f'], [178, 32, '#ff7aa2']].map(([x, y, c]) => (
      <g key={x as number}>
        <path d={`M${x} ${y}V70`} stroke="#2f7d3b" strokeWidth="3" /><path d={`M${x} 68c-10-4-13-14-13-22 8 4 12 12 13 22Zm0 0c10-4 13-12 13-20-8 4-12 10-13 20Z`} fill="#3f9a4b" />
        <g transform={`translate(${x} ${y})`}><path d="M-10-9C-6-6-3-8 0-13 3-8 6-6 10-9 12 4 7 11 0 11S-12 4-10-9Z" fill={c as string} /><path d="M0-13C3-8 6-6 10-9 12 4 7 11 0 11 5 4 4-5 0-13Z" fill="#000" opacity=".12" /></g>
      </g>
    ))}
  </Svg>
);

export const Sun: React.FC<P> = ({ className }) => (
  <Svg box="0 0 100 100" className={className}><g className="sc-rays">{Array.from({ length: 12 }, (_, i) => <path key={i} d="M46 18L50 2 54 18Z" fill="#ffd84d" transform={`rotate(${i * 30} 50 50)`} />)}</g><circle cx="50" cy="50" r="28" fill="#ffc928" /><circle cx="46" cy="46" r="22" fill="#ffe27a" /></Svg>
);
export const Palm: React.FC<P> = ({ className }) => (
  <Svg box="0 0 150 108" className={className}>
    <path d="M56 108C62 84 72 60 84 38L91 41C82 62 76 86 76 108Z" fill="#9a6233" /><path d="M67 108C71 84 79 60 88 40L91 41C82 62 76 86 76 108Z" fill="#74451f" />
    <path d="M60 92l16 3M65 77l14 4M71 62l13 4" stroke="#5d3617" strokeWidth="1.600" />
    <g fill="#2b8f47"><path d="M87 38C66 18 40 20 22 38 44 32 64 34 87 38Z" /><path d="M87 38C76 12 54 2 34 6 56 12 72 22 87 38Z" /><path d="M87 38C98 14 122 8 142 16 120 18 102 26 87 38Z" /><path d="M87 38C108 28 132 36 146 56 126 44 106 40 87 38Z" /></g>
    <g fill="#1d6d34"><path d="M87 38C66 40 48 54 44 76 58 58 70 46 87 38Z" /><path d="M87 38C106 44 118 58 120 78 108 62 98 48 87 38Z" /><path d="M87 38C86 18 92 6 104 0 100 14 96 26 87 38Z" /></g>
    <circle cx="82" cy="44" r="6" fill="#7a4a22" /><circle cx="93" cy="45" r="6" fill="#5d3617" />
  </Svg>
);
export const Boat: React.FC<P> = ({ className }) => (
  <Svg box="0 0 80 70" className={className}><path d="M42 4V54H74C70 34 58 16 42 4Z" fill="#fff" /><path d="M37 12V54H12C16 38 26 24 37 12Z" fill="#ff6a3d" /><path d="M39.500 2V58" stroke="#5d3617" strokeWidth="2.500" /><path d="M4 56H76C72 66 64 70 54 70H24C14 70 8 66 4 56Z" fill="#c8202b" /><path d="M4 56H76l-2 4H6Z" fill="#fff" /></Svg>
);
export const Beach: React.FC<P> = ({ className }) => (
  <Svg box="0 0 220 104" className={className}>
    <ellipse cx="72" cy="98" rx="60" ry="5" fill="#c79a4e" />
    <path d="M66 24L80 98" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    <path d="M6 54C10 14 46-2 84 10S134 38 130 40C110 30 92 32 86 38 72 30 56 34 48 44 34 38 16 42 6 54Z" fill="#ff4f42" /><path d="M64 7C48 16 44 32 48 44 56 34 72 30 86 38 86 24 78 10 64 7Z" fill="#fff" /><path d="M96 14C108 22 112 30 112 34 118 35 126 37 130 40 128 28 114 18 96 14ZM30 18C18 28 14 40 16 47 11 49 8 51 6 54 8 38 16 26 30 18Z" fill="#fff" />
    <path d="M130 66H214C212 90 194 102 172 102S132 90 130 66Z" fill="#2f9a46" /><path d="M136 66H208C206 86 190 96 172 96S138 86 136 66Z" fill="#f4fbe6" /><path d="M140 66H204C202 83 188 91 172 91S142 83 140 66Z" fill="#f0402f" />
    {[[154, 74], [170, 72], [188, 74], [162, 83], [180, 83]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="1.700" ry="2.800" fill="#2b100c" />)}
  </Svg>
);

export const Moon: React.FC<P & { color?: string }> = ({ className, color = '#fff2bd' }) => <Svg box="0 0 80 80" className={className}><circle cx="40" cy="40" r="38" fill={color} opacity=".28" /><circle cx="40" cy="40" r="29" fill={color} /><g fill="#000" opacity=".07"><circle cx="32" cy="32" r="6" /><circle cx="50" cy="44" r="8" /><circle cx="34" cy="53" r="4" /></g></Svg>;
/** Đèn ông sao. */
export const StarLantern: React.FC<P> = ({ className }) => {
  const star = (r: number, k: number) => Array.from({ length: 10 }, (_, i) => { const q = i % 2 ? r * k : r; const a = (i * Math.PI) / 5; return `${(40 + Math.sin(a) * q).toFixed(1)} ${(46 - Math.cos(a) * q).toFixed(1)}`; }).join(' ');
  return (
    <Svg box="0 0 80 106" className={className}>
      <path d="M40 0V12" stroke="#5a2a10" strokeWidth="2" /><circle cx="40" cy="46" r="34" fill="none" stroke="#f7c531" strokeWidth="3.500" />
      <polygon points={star(33, .4)} fill="#e5271f" /><polygon points={star(22, .4)} fill="#ffd23f" /><circle cx="40" cy="46" r="5" fill="#fff3c4" />
      <path d="M34 80V98M40 80V104M46 80V98" stroke="#e5271f" strokeWidth="2.500" strokeLinecap="round" />
    </Svg>
  );
};
/** Bánh trung thu trên đĩa, một miếng cắt lộ trứng muối. */
export const Mooncake: React.FC<P> = ({ className }) => (
  <Svg box="0 0 190 78" className={className}>
    <ellipse cx="95" cy="68" rx="92" ry="9" fill="#7f3a10" /><ellipse cx="95" cy="64" rx="90" ry="9" fill="#fff6e4" /><ellipse cx="95" cy="62" rx="74" ry="6" fill="#ead9b8" />
    <path d="M18 28V52C18 64 104 64 104 52V28Z" fill="#a85a17" />{[24, 36, 49, 62, 75, 88].map((x) => <path key={x} d={`M${x} 34V59`} stroke="#8a4510" strokeWidth="3" />)}
    <ellipse cx="61" cy="27" rx="43" ry="15" fill="#dd8f35" /><ellipse cx="61" cy="26" rx="34" ry="10.500" fill="none" stroke="#a85a17" strokeWidth="2.500" />
    {[0, 60, 120].map((a) => <ellipse key={a} cx="61" cy="26" rx="20" ry="3" fill="#a85a17" transform={`translate(0 11) scale(1 .58) rotate(${a} 61 26)`} />)}<circle cx="61" cy="26" r="3.500" fill="#dd8f35" />
    <path d="M112 34L160 26 176 38V58L122 62 112 52Z" fill="#a85a17" /><path d="M112 34L160 26 176 38 122 44Z" fill="#dd8f35" /><path d="M122 44L176 38V58L122 62Z" fill="#5e2f12" /><circle cx="149" cy="50.500" r="8" fill="#ff9a1f" /><circle cx="147" cy="48.500" r="4" fill="#ffc262" />
  </Svg>
);

export const Pine: React.FC<P> = ({ className }) => (
  <Svg box="0 0 80 108" className={className}><path d="M35 92H45V108H35Z" fill="#4d2f1d" />
    {[[60, 38, 36], [36, 31, 34], [10, 23, 34]].map(([y, w, h]) => <g key={y}><path d={`M40 ${y}L${40 + w} ${y + h}H${40 - w}Z`} fill="#1f5a4a" /><path d={`M40 ${y}L${40 + w} ${y + h}H44Z`} fill="#154337" /><path d={`M40 ${y}L${40 + w / 2} ${y + h / 2}Q${40 + w * .38} ${y + h * .8} ${40 + w * .22} ${y + h / 2}Q${40 + w * .1} ${y + h * .78} 40 ${y + h / 2}Q${40 - w * .14} ${y + h * .72} ${40 - w * .24} ${y + h / 2}Q${40 - w * .38} ${y + h * .75} ${40 - w / 2} ${y + h / 2}Z`} fill="#fff" /></g>)}
  </Svg>
);
export const Snowman: React.FC<P> = ({ className }) => (
  <Svg box="0 0 100 108" className={className}>
    <ellipse cx="50" cy="104" rx="40" ry="4" fill="#9dbfd8" /><path d="M22 64L4 48M6 56l-5-1M78 64L96 46M93 54l6-1" stroke="#5a3822" strokeWidth="3" strokeLinecap="round" />
    <circle cx="50" cy="78" r="27" fill="#fff" /><path d="M58 52a27 27 0 0 1-6 53 27 27 0 0 0 6-53Z" fill="#cfe1ee" /><circle cx="50" cy="38" r="19" fill="#fff" /><path d="M58 21a19 19 0 0 1-8 36 24 24 0 0 0 8-36Z" fill="#cfe1ee" />
    <path d="M32 50C42 58 58 58 68 50L70 57C58 65 42 65 30 57Z" fill="#d5303a" /><path d="M60 58L72 80 63 83 54 61Z" fill="#b01f29" />
    <path d="M30 24H70V20H63L61 2H39L37 20H30Z" fill="#22303d" /><path d="M37.500 16H62.500L63 20H37Z" fill="#d5303a" />
    <circle cx="43" cy="35" r="2.600" fill="#22303d" /><circle cx="57" cy="35" r="2.600" fill="#22303d" /><path d="M49 39L74 43 49 45Z" fill="#ff8a1f" /><circle cx="50" cy="73" r="2.600" fill="#22303d" /><circle cx="50" cy="85" r="2.600" fill="#22303d" />
  </Svg>
);
export const Cabin: React.FC<P> = ({ className }) => (
  <Svg box="0 0 130 92" className={className}>
    <path d="M88 8H102V36H88Z" fill="#6e3b2a" /><path d="M85 4H105V11H85Z" fill="#fff" /><path d="M20 46H110V90H20Z" fill="#8a4f33" /><path d="M20 56H110M20 67H110M20 78H110" stroke="#6b3a24" strokeWidth="2" />
    <path d="M65 10L124 50H6Z" fill="#5a2f1f" /><path d="M65 6L128 48C120 54 112 46 104 51S88 44 80 48 60 42 50 48 34 44 26 50 10 54 2 48Z" fill="#fff" />
    <path d="M32 58H52V76H32ZM78 58H98V76H78Z" fill="#ffd768" /><path d="M42 58V76M32 67H52M88 58V76M78 67H98" stroke="#6b3a24" strokeWidth="2" /><path d="M58 62H72V90H58Z" fill="#40210f" /><path d="M12 88C40 84 90 84 120 88V92H12Z" fill="#fff" />
  </Svg>
);

export const XmasTree: React.FC<P> = ({ className }) => (
  <Svg box="0 0 180 108" className={className}>
    <path d="M56 92H68V106H56Z" fill="#5d3617" />{[[56, 44, 38], [34, 35, 34], [12, 25, 32]].map(([y, w, h]) => <g key={y}><path d={`M62 ${y}L${62 + w} ${y + h}Q62 ${y + h + 7} ${62 - w} ${y + h}Z`} fill="#2a9152" /><path d={`M62 ${y}L${62 + w} ${y + h}Q${62 + w / 2} ${y + h + 5} 66 ${y + h + 3}Z`} fill="#1c6e3c" /></g>)}
    <path d="M46 36C56 42 70 40 80 33M38 60C54 68 74 66 90 56M30 86C52 94 78 92 98 80" fill="none" stroke="#ffe08a" strokeWidth="2.200" />
    {[[54, 30, '#e5271f'], [70, 42, '#ffd23f'], [48, 54, '#5bc0eb'], [76, 63, '#e5271f'], [40, 78, '#ffd23f'], [62, 74, '#e5271f'], [86, 84, '#5bc0eb'], [60, 54, '#fff']].map(([x, y, c]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.700" fill={c as string} className="sc-light" />)}
    <path d="M62 1l3.500 7.500 8 .8-6 5.400 1.800 8L62 18.500l-7.300 4.200 1.800-8-6-5.400 8-.8Z" fill="#ffd23f" />
    <path d="M112 74H146V104H112Z" fill="#d5303a" /><path d="M125 74H133V104H125Z" fill="#ffe08a" /><path d="M108 68H150V76H108Z" fill="#b01f29" /><path d="M125 68H133V76H125Z" fill="#ffd23f" /><path d="M129 68C118 66 114 56 121 55S129 62 129 68C129 62 130 54 137 55S140 66 129 68Z" fill="none" stroke="#ffd23f" strokeWidth="3" />
    <path d="M150 84H176V104H150Z" fill="#f4f1e6" /><path d="M160 84H166V104H160ZM150 91H176V96H150Z" fill="#1d8a4e" />
  </Svg>
);
/** Xe trượt tuyết của ông già Noel và hai con tuần lộc. */
export const Sleigh: React.FC<P> = ({ className }) => (
  <Svg box="0 0 250 84" className={className}>
    <path d="M96 40C130 34 160 34 226 34" fill="none" stroke="#ffd23f" strokeWidth="1.800" />
    {[132, 188].map((x) => <g key={x} transform={`translate(${x} 0)`}><path d="M6 50L-2 70M12 50L10 70M32 48L42 64M28 49L30 70" stroke="#7a4a22" strokeWidth="4" strokeLinecap="round" /><path d="M2 40C8 30 26 32 34 32L42 18 53 21C56 25 54 30 48 30L44 32C42 46 36 52 24 52H10C2 52-2 46 2 40Z" fill="#a0683a" /><path d="M44 18C40 10 42 4 46 0M42 9l-6-4M47 18C48 10 52 6 57 4M50 9l0-6" fill="none" stroke="#5d3617" strokeWidth="2.400" strokeLinecap="round" /><circle cx="54" cy="24" r="3" fill={x === 188 ? '#ff2d2d' : '#3b2314'} /><circle cx="47" cy="22" r="1.500" fill="#22120a" /><path d="M31 32L42 38" stroke="#d5303a" strokeWidth="4" /></g>)}
    <path d="M4 34C2 14 30 4 40 20 48 36 30 44 18 44Z" fill="#b8863b" /><path d="M20 12l6-6 4 6Z" fill="#b8863b" />
    <path d="M44 42C42 26 50 20 60 20S80 28 78 44Z" fill="#e5271f" /><path d="M66 30L88 36" stroke="#e5271f" strokeWidth="8" strokeLinecap="round" /><circle cx="91" cy="37" r="4" fill="#fff" /><circle cx="62" cy="15" r="9" fill="#ffd9b8" /><path d="M54 16C54 30 70 32 72 16 66 20 60 20 54 16Z" fill="#fff" /><path d="M52 12C54 0 66-2 74 6L70 12Z" fill="#c8161c" /><path d="M51 9H73V14H51Z" fill="#fff" /><circle cx="45" cy="9" r="4" fill="#fff" /><path d="M56 3C50 2 46 5 45 8" stroke="#c8161c" strokeWidth="5" /><circle cx="66" cy="15" r="1.300" fill="#22120a" />
    <path d="M4 38C16 46 70 46 82 42 90 40 96 32 94 26 104 32 102 60 84 62H26C12 62 4 52 4 38Z" fill="#8e151e" /><path d="M4 38C16 46 70 46 82 42 90 40 96 32 94 26" fill="none" stroke="#ffd23f" strokeWidth="3" />
    <path d="M6 74H94C104 74 108 66 104 60M28 62V74M76 62V74" fill="none" stroke="#ffd23f" strokeWidth="3.500" strokeLinecap="round" />
  </Svg>
);
export const LightString: React.FC<P> = ({ className }) => (
  <svg className={className} aria-hidden="true"><defs><pattern id="den-noel" width="120" height="30" patternUnits="userSpaceOnUse"><path d="M0 2Q30 16 60 2T120 2" fill="none" stroke="#0a2a1d" strokeWidth="2" /><path d="M0 2Q30 16 60 2Q90 16 120 2" fill="none" stroke="#0a2a1d" strokeWidth="2" />{[[15, 7, '#ffd23f'], [30, 9, '#ff4f42'], [45, 7, '#5bc0eb'], [75, 7, '#6ee787'], [90, 9, '#ffd23f'], [105, 7, '#ff4f42']].map(([x, y, c]) => <ellipse key={x} cx={x} cy={(y as number) + 6} rx="3.600" ry="5.500" fill={c as string} />)}</pattern></defs><rect width="100%" height="30" fill="url(#den-noel)" /></svg>
);
