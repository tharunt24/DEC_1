/**
 * Lightweight pastel confetti & sparkle burst engine on <canvas>.
 * Runs only while particles are active, using 0% CPU when idle.
 */
(function () {
  const PASTEL_COLORS = [
    "#F7A8C9", // blush pink
    "#C4B0F7", // lavender
    "#A7D8FA", // baby blue
    "#FFD6E8", // soft rose
    "#FFE5B4", // warm cream gold
    "#FFFDF7"  // pearl white
  ];

  const CSK_COLORS = [
    "#F9CD05", // CSK yellow
    "#FFE14D", // bright gold
    "#1D4ED8", // royal blue
    "#60A5FA", // stadium blue
    "#FFFDF7", // crisp white
    "#F59E0B"  // amber gold
  ];

  class PastelConfetti {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext("2d") : null;
      this.particles = [];
      this.rafId = null;
      this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (this.canvas && this.ctx) {
        this.resize();
        window.addEventListener("resize", () => this.resize(), { passive: true });
      }
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    burst(options = {}) {
      if (!this.ctx || this.reducedMotion) return;

      const {
        count = 55,
        originX = this.width * 0.5,
        originY = this.height * 0.45,
        spread = 11,
        palette = PASTEL_COLORS
      } = options;

      const shapes = ["rect", "circle", "heart"];

      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.45;
        const speed = 3 + Math.random() * spread;
        this.particles.push({
          x: originX + (Math.random() - 0.5) * 36,
          y: originY + (Math.random() - 0.5) * 24,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          size: 5 + Math.random() * 6,
          color: palette[i % palette.length],
          shape: shapes[i % shapes.length],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.16,
          gravity: 0.19 + Math.random() * 0.08,
          drag: 0.985,
          alpha: 1
        });
      }

      if (!this.rafId) {
        this.loop();
      }
    }

    cskShower() {
      if (!this.ctx || this.reducedMotion) return;
      this.burst({
        count: 70,
        originX: this.width * 0.22,
        originY: this.height * 0.35,
        spread: 13,
        palette: CSK_COLORS
      });
      this.burst({
        count: 70,
        originX: this.width * 0.78,
        originY: this.height * 0.35,
        spread: 13,
        palette: CSK_COLORS
      });
      window.setTimeout(() => {
        this.burst({
          count: 65,
          originX: this.width * 0.5,
          originY: this.height * 0.25,
          spread: 14,
          palette: CSK_COLORS
        });
      }, 220);
    }

    shower() {
      if (!this.ctx || this.reducedMotion) return;
      this.burst({ count: 65, originX: this.width * 0.25, originY: this.height * 0.28, spread: 12 });
      this.burst({ count: 65, originX: this.width * 0.75, originY: this.height * 0.28, spread: 12 });
      window.setTimeout(() => {
        this.burst({ count: 55, originX: this.width * 0.5, originY: this.height * 0.2, spread: 13 });
      }, 240);
    }

    drawHeart(ctx, size) {
      const s = size * 0.55;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.4);
      ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.1, s * 0.7, 0, s * 1.3);
      ctx.bezierCurveTo(s * 1.1, s * 0.7, s, -s * 0.4, 0, s * 0.4);
      ctx.fill();
    }

    loop() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;

        if (p.y > this.height * 0.75) {
          p.alpha -= 0.022;
        }

        if (p.alpha <= 0 || p.y > this.height + 40) {
          this.particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "heart") {
          this.drawHeart(ctx, p.size);
        } else {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        }

        ctx.restore();
      }

      if (this.particles.length > 0) {
        this.rafId = window.requestAnimationFrame(() => this.loop());
      } else {
        ctx.clearRect(0, 0, this.width, this.height);
        this.rafId = null;
      }
    }
  }

  window.PastelConfetti = PastelConfetti;
})();

