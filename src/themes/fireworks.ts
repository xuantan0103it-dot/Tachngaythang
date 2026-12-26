// Pháo hoa vẽ bằng canvas: quả pháo bay lên, nổ thành chùm tia rồi rơi và tắt dần.
const COLORS = ['#ffd23f', '#ff5a4f', '#ff8fb1', '#ffffff', '#ff9f1c', '#58d68d'];
const COLORS_ON_PAPER = ['#d99a00', '#d81e1e', '#e0447a', '#f07800', '#1f9d55'];

interface Spark { x: number; y: number; vx: number; vy: number; life: number; fade: number; size: number; color: string }
interface Rocket { x: number; y: number; vy: number; top: number }

export class Fireworks {
  private sparks: Spark[] = [];
  private rockets: Rocket[] = [];
  private frame = 0;
  private last = 0;
  private timers: number[] = [];
  private ctx: CanvasRenderingContext2D;

  constructor(private canvas: HTMLCanvasElement, private scale: number, private onPaper: boolean) {
    this.ctx = canvas.getContext('2d')!;
  }

  launch(atX?: number) {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || document.hidden) return;
    const top = h * (0.12 + Math.random() * 0.35);
    // Vận tốc vừa đủ để lên tới độ cao nổ.
    this.rockets.push({ x: atX ?? w * (0.06 + Math.random() * 0.88), y: h, vy: -Math.sqrt(2 * 0.12 * this.scale * (h - top)), top });
    if (!this.frame) { this.last = 0; this.frame = requestAnimationFrame(this.draw); }
  }

  /** Bắn liên tiếp nhiều quả trong khoảng thời gian cho trước. */
  volley(count: number, duration: number) {
    for (let i = 0; i < count; i++) this.timers.push(window.setTimeout(() => this.launch(), (duration * i) / count));
  }

  stop() {
    this.timers.forEach(clearTimeout);
    cancelAnimationFrame(this.frame);
    this.timers = []; this.sparks = []; this.rockets = []; this.frame = 0;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private burst(x: number, y: number) {
    const palette = this.onPaper ? COLORS_ON_PAPER : COLORS;
    const pick = () => palette[Math.floor(Math.random() * palette.length)];
    const [outer, inner] = [pick(), pick()];
    const count = this.onPaper ? 120 : 48;
    for (let i = 0; i < count; i++) {
      const ring = i % 3 === 0;
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.25;
      const speed = (ring ? 0.4 + Math.random() * 1.3 : 1.7 + Math.random() * 1.7) * this.scale;
      this.sparks.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1,
        fade: 0.011 + Math.random() * 0.008, size: (ring ? 1.4 : 1.9) * Math.sqrt(this.scale), color: ring ? inner : outer,
      });
    }
  }

  private draw = (now: number) => {
    const { canvas, ctx } = this;
    const step = this.last ? Math.min((now - this.last) / 16.7, 3) : 1;
    this.last = now;
    const ratio = window.devicePixelRatio || 1;
    const [w, h] = [Math.round(canvas.clientWidth * ratio), Math.round(canvas.clientHeight * ratio)];
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    ctx.lineCap = 'round';
    const line = (x: number, y: number, dx: number, dy: number, width: number, color: string) => {
      ctx.strokeStyle = color; ctx.lineWidth = width;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dx, y - dy); ctx.stroke();
    };
    this.rockets = this.rockets.filter((r) => {
      r.vy += 0.12 * this.scale * step;
      r.y += r.vy * step;
      if (r.y <= r.top || r.vy >= -0.3) { this.burst(r.x, r.y); return false; }
      ctx.globalAlpha = 1;
      line(r.x, r.y, 0, r.vy * 3, 2 * Math.sqrt(this.scale), this.onPaper ? '#d99a00' : '#ffe9a8');
      return true;
    });
    this.sparks = this.sparks.filter((s) => {
      const drag = 0.965 ** step;
      s.vx *= drag; s.vy = s.vy * drag + 0.03 * this.scale * step;
      s.x += s.vx * step; s.y += s.vy * step;
      s.life -= s.fade * step;
      if (s.life <= 0) return false;
      ctx.globalAlpha = Math.min(1, s.life * 1.6);
      line(s.x, s.y, s.vx * 7, s.vy * 7, s.size, s.color);
      return true;
    });
    ctx.globalAlpha = 1;
    this.frame = this.rockets.length || this.sparks.length ? requestAnimationFrame(this.draw) : 0;
    if (!this.frame) ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  };
}

/** Các công cụ gọi khi chạy xong để chạy hiệu ứng mừng; giao diện Đơn giản thì không có gì. */
export const celebrate = () => window.dispatchEvent(new Event('theme:celebrate'));
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
