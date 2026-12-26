import React, { useEffect, useRef, useState } from 'react';
import { Check, Palette, Sparkles } from 'lucide-react';
import { Drift, type DriftKind } from './drift';
import { celebrate, Fireworks, reducedMotion } from './fireworks';
import { Autumn, Christmas, Spring, Summer, Winter } from './Scenes';
import { Tet } from './TetScene';

interface Theme { id: string; label: string; swatch: [string, string]; Scene?: React.FC; effect?: DriftKind | 'fireworks'; action?: string }

export const THEMES: Theme[] = [
  { id: 'tet', label: 'Tết', swatch: ['#b0181d', '#ffd23f'], Scene: Tet, effect: 'fireworks', action: 'Bắn pháo hoa' },
  { id: 'xuan', label: 'Mùa xuân', swatch: ['#ff8fb1', '#8cc870'], Scene: Spring, effect: 'petal', action: 'Rải hoa' },
  { id: 'ha', label: 'Mùa hạ', swatch: ['#1c9fd8', '#ffc928'], Scene: Summer, effect: 'phuong', action: 'Rải hoa' },
  { id: 'thu', label: 'Mùa thu', swatch: ['#d9601a', '#f6c343'], Scene: Autumn, effect: 'leaf', action: 'Rải lá' },
  { id: 'dong', label: 'Mùa đông', swatch: ['#24507a', '#cfe1ee'], Scene: Winter, effect: 'snow', action: 'Thả tuyết' },
  { id: 'giangsinh', label: 'Giáng sinh', swatch: ['#14573c', '#d5303a'], Scene: Christmas, effect: 'noel', action: 'Thả tuyết' },
  { id: 'dongian', label: 'Đơn giản', swatch: ['#e2e8f0', '#2563eb'] },
];

export const loadTheme = (): Theme => {
  // Bản 1.6.0 chỉ lưu bật hoặc tắt Tết.
  const id = localStorage.getItem('theme') ?? (localStorage.getItem('tet') === 'off' ? 'dongian' : 'tet');
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
};

/** Dải trang trí phía trên các tab và hiệu ứng khắp cửa sổ khi mở, khi chạy xong, khi bấm nút. */
export const ThemeBanner: React.FC<{ theme: Theme }> = ({ theme: { Scene, effect, action } }) => {
  const sky = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!effect || reducedMotion()) return;
    const make = (canvas: HTMLCanvasElement, onPaper: boolean) =>
      effect === 'fireworks' ? new Fireworks(canvas, onPaper ? 1.5 : 0.42, onPaper) : new Drift(canvas, effect, onPaper);
    const small = make(sky.current!, false);
    const big = make(overlay.current!, true);
    if (small instanceof Drift) small.launch(28, true); else small.launch();
    const timer = window.setInterval(() => small.launch(), effect === 'fireworks' ? 1100 : 180);
    const fire = () => (big instanceof Drift ? big.volley(20, 3000) : big.volley(12, 3600));
    fire();
    window.addEventListener('theme:celebrate', fire);
    return () => { clearInterval(timer); window.removeEventListener('theme:celebrate', fire); small.stop(); big.stop(); };
  }, [effect]);
  if (!Scene) return null;
  return (
    <>
      <div className="th-banner">
        <Scene />
        <canvas ref={sky} className="th-sky" aria-hidden="true" />
        <button onClick={celebrate} className="th-action"><Sparkles size={15} /> {action}</button>
      </div>
      <canvas ref={overlay} className="th-overlay" aria-hidden="true" />
    </>
  );
};

export const ThemePicker: React.FC<{ value: Theme; onChange: (t: Theme) => void }> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    // Bấm vào khung xem PDF không gửi sự kiện chuột ra ngoài, chỉ làm cửa sổ mất tiêu điểm.
    const blur = () => setOpen(false);
    window.addEventListener('pointerdown', outside);
    window.addEventListener('keydown', escape);
    window.addEventListener('blur', blur);
    return () => { window.removeEventListener('pointerdown', outside); window.removeEventListener('keydown', escape); window.removeEventListener('blur', blur); };
  }, [open]);
  return (
    <div ref={box} className="relative mb-1 ml-auto shrink-0">
      <button onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open} aria-label="Chọn giao diện" title="Chọn giao diện" className="rounded p-1.5 text-blue-700 hover:bg-slate-100"><Palette size={18} /></button>
      {open && (
        <div role="menu" aria-label="Giao diện" className="absolute right-0 top-full z-40 mt-1 w-48 rounded-md border border-slate-300 bg-white py-1 shadow-lg">
          {THEMES.map((t) => (
            <button key={t.id} role="menuitemradio" aria-checked={t.id === value.id} onClick={() => { onChange(t); setOpen(false); }} className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-slate-100">
              <span className="h-5 w-5 shrink-0 rounded-full border border-slate-300" style={{ background: `linear-gradient(135deg, ${t.swatch[0]} 50%, ${t.swatch[1]} 50%)` }} />
              <span className="flex-1">{t.label}</span>{t.id === value.id && <Check size={16} className="text-blue-700" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
