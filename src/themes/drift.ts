// Cánh hoa, lá và tuyết rơi, vẽ bằng canvas.
export type DriftKind = 'petal' | 'phuong' | 'leaf' | 'snow' | 'noel';
const LOOK: Record<DriftKind, { sky: string[]; paper: string[] }> = {
  petal: { sky: ['#ffb3cb', '#ff8fb1', '#ffffff'], paper: ['#f78fb3', '#ec6a98', '#f9b4cb'] },
  phuong: { sky: ['#f0321e', '#ff6a3d', '#ffd23f'], paper: ['#e5301d', '#f4632f', '#f2a81d'] },
  leaf: { sky: ['#c2410c', '#8f2d0c', '#f6c343'], paper: ['#d9641a', '#b23a12', '#e0a11b', '#8a5a1f'] },
  snow: { sky: ['#ffffff'], paper: ['#7fb4d8', '#a5cce6', '#5b97c2'] },
  noel: { sky: ['#ffffff'], paper: ['#7fb4d8', '#a5cce6', '#c8202b', '#1d8a4e', '#dca11a'] },
};
interface Bit { x: number; y: number; vy: number; sway: number; phase: number; turn: number; spin: number; size: number; color: string }

export class Drift {
  private bits: Bit[] = [];
  private frame = 0;
  private last = 0;
  private timers: number[] = [];
  private ctx: CanvasRenderingContext2D;

  constructor(private canvas: HTMLCanvasElement, private kind: DriftKind, private onPaper: boolean) {
    this.ctx = canvas.getContext('2d')!;
  }

  launch(count = 1, spread = false) {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || document.hidden) return;
    const colors = LOOK[this.kind][this.onPaper ? 'paper' : 'sky'];
    for (let i = 0; i < count; i++) {
      this.bits.push({
        x: Math.random() * w, y: spread ? Math.random() * h : -12 - Math.random() * 30,
        vy: this.onPaper ? 2.4 + Math.random() * 2.4 : 0.25 + Math.random() * 0.4,
        sway: this.onPaper ? 1.4 : 0.35, phase: Math.random() * 6.3, turn: Math.random() * 6.3, spin: (Math.random() - 0.5) * 0.08,
        size: this.onPaper ? 6 + Math.random() * 7 : 2 + Math.random() * 2.5, color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
    if (!this.frame) { this.last = 0; this.frame = requestAnimationFrame(this.draw); }
  }

  volley(count: number, duration: number) {
    for (let i = 0; i < count; i++) this.timers.push(window.setTimeout(() => this.launch(8), (duration * i) / count));
  }

  stop() {
    this.timers.forEach(clearTimeout);
    cancelAnimationFrame(this.frame);
    this.timers = []; this.bits = []; this.frame = 0;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private shape(b: Bit) {
    const { ctx } = this;
    const s = b.size;
    const flake = this.kind === 'snow' || (this.kind === 'noel' && /^#(7f|a5)/.test(b.color));
    ctx.fillStyle = ctx.strokeStyle = b.color;
    ctx.beginPath();
    if (!this.onPaper && (this.kind === 'snow' || this.kind === 'noel')) {
      ctx.arc(0, 0, s * 0.55, 0, 7); ctx.fill();
    } else if (flake) {
      ctx.lineWidth = 1.6;
      for (let a = 0; a < 6; a++) {
        ctx.rotate(Math.PI / 3);
        ctx.moveTo(0, 0); ctx.lineTo(0, -s);
        ctx.moveTo(-s * 0.32, -s * 0.9); ctx.lineTo(0, -s * 0.58); ctx.lineTo(s * 0.32, -s * 0.9);
      }
      ctx.stroke();
    } else if (this.kind === 'noel') {
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? s * 0.42 : s;
        ctx.lineTo(Math.sin((i * Math.PI) / 5) * r, -Math.cos((i * Math.PI) / 5) * r);
      }
      ctx.fill();
    } else if (this.kind === 'leaf') {
      ctx.moveTo(0, -s * 1.3);
      ctx.bezierCurveTo(s * 0.95, -s * 0.6, s * 0.8, s * 0.6, 0, s);
      ctx.bezierCurveTo(-s * 0.8, s * 0.6, -s * 0.95, -s * 0.6, 0, -s * 1.3);
      ctx.fill();
      ctx.lineWidth = Math.max(0.8, s * 0.14);
      ctx.beginPath(); ctx.moveTo(0, s * 0.8); ctx.lineTo(0, s * 1.6); ctx.stroke();
    } else {
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s * 1.1, 0, -s * 0.8, -s, 0, -s * 0.7);
      ctx.bezierCurveTo(s * 0.8, -s, s * 1.1, 0, 0, s);
      ctx.fill();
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
    this.bits = this.bits.filter((b) => {
      b.phase += 0.03 * step;
      b.x += Math.sin(b.phase) * b.sway * step;
      b.y += b.vy * step;
      b.turn += b.spin * step;
      if (b.y > canvas.clientHeight + 20) return false;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.turn); this.shape(b); ctx.restore();
      return true;
    });
    this.frame = this.bits.length ? requestAnimationFrame(this.draw) : 0;
  };
}
