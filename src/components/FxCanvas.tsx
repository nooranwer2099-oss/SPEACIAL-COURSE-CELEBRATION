import { useEffect, useRef } from 'react';
import type { SceneIndex } from '../types/student';

interface FxCanvasProps {
  sceneIndex: SceneIndex;
  layer: 'back' | 'front';
  paused: boolean;
}

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  decay: number;
  trail: Array<{ x: number; y: number }>;
  sparkle: boolean;
}

interface Rocket {
  x: number;
  y: number;
  targetY: number;
  vx: number;
  vy: number;
  palette: string[];
  exploded: boolean;
}

interface ConfettiPiece {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  flip: number;
  vFlip: number;
  color: string;
  accent: string;
}

interface StarGlint {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  color: string;
}

interface RibbonConfig {
  anchorXRatio: number;
  startYRatio: number;
  lengthRatio: number;
  amplitude: number;
  waves: number;
  phaseOffset: number;
  direction: 1 | -1;
}

const GOLD_PALETTE = ['#FFF7D1', '#FFE885', '#FFD54F', '#F5B027'];
const CYAN_PALETTE = ['#FFFFFF', '#B5FBFF', '#00F0FF', '#38BDF8'];
const MIXED_PALETTE = ['#FFFFFF', '#FFE885', '#FFD54F', '#00F0FF'];

const RIBBON_CONFIGS: RibbonConfig[] = [
  { anchorXRatio: 0.06, startYRatio: 0.25, lengthRatio: 0.36, amplitude: 18, waves: 2.3, phaseOffset: 0.2, direction: 1 },
  { anchorXRatio: 0.94, startYRatio: 0.24, lengthRatio: 0.37, amplitude: 19, waves: 2.4, phaseOffset: 2.1, direction: -1 },
  { anchorXRatio: 0.1, startYRatio: 0.59, lengthRatio: 0.21, amplitude: 13, waves: 1.8, phaseOffset: 4.0, direction: 1 },
  { anchorXRatio: 0.9, startYRatio: 0.6, lengthRatio: 0.21, amplitude: 13, waves: 1.7, phaseOffset: 1.1, direction: -1 },
];

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = color;
  ctx.beginPath();
  const inner = radius * 0.28;
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? radius : inner;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCurlingGoldRibbon(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  cfg: RibbonConfig
) {
  const segments = 26;
  const startY = h * cfg.startYRatio;
  const totalLen = h * cfg.lengthRatio;
  const baseX = w * cfg.anchorXRatio;

  for (let i = 0; i < segments; i++) {
    const t0 = i / segments;
    const t1 = (i + 1) / segments;
    const y0 = startY + t0 * totalLen;
    const y1 = startY + t1 * totalLen;

    const wave0 = Math.sin(t0 * Math.PI * 2 * cfg.waves + time * 1.9 + cfg.phaseOffset);
    const wave1 = Math.sin(t1 * Math.PI * 2 * cfg.waves + time * 1.9 + cfg.phaseOffset);

    const x0 = baseX + cfg.direction * wave0 * cfg.amplitude;
    const x1 = baseX + cfg.direction * wave1 * cfg.amplitude;

    // Ribbon apparent width oscillates with 3D twist angle
    const twist0 = Math.cos(t0 * Math.PI * 2 * cfg.waves + time * 2.2 + cfg.phaseOffset);
    const twist1 = Math.cos(t1 * Math.PI * 2 * cfg.waves + time * 2.2 + cfg.phaseOffset);
    const ribbonHalfW0 = 2.5 + Math.abs(twist0) * 6.5;
    const ribbonHalfW1 = 2.5 + Math.abs(twist1) * 6.5;

    const isFrontSide = twist0 >= 0;
    const taper = Math.sin(t0 * Math.PI);
    const alpha = 0.25 + taper * 0.72;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(x0 - ribbonHalfW0, y0);
    ctx.lineTo(x0 + ribbonHalfW0, y0);
    ctx.lineTo(x1 + ribbonHalfW1, y1);
    ctx.lineTo(x1 - ribbonHalfW1, y1);
    ctx.closePath();

    const grad = ctx.createLinearGradient(x0 - ribbonHalfW0, y0, x0 + ribbonHalfW0, y1);
    if (isFrontSide) {
      grad.addColorStop(0, '#D48C14');
      grad.addColorStop(0.35, '#FFF2B2');
      grad.addColorStop(0.65, '#FFD54F');
      grad.addColorStop(1, '#B87209');
    } else {
      grad.addColorStop(0, '#8A4F04');
      grad.addColorStop(0.5, '#E2A423');
      grad.addColorStop(1, '#6E3C02');
    }

    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }
}

export function FxCanvas({ sceneIndex, layer, paused }: FxCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = canvas.clientWidth || 390;
    let height = canvas.clientHeight || 693;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let repaintOnResize: (() => void) | null = null;

    const resize = () => {
      const nextW = canvas.clientWidth || 390;
      const nextH = canvas.clientHeight || 693;
      if (nextW === width && nextH === height && canvas.width > 0) return;
      width = nextW;
      height = nextH;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (repaintOnResize) repaintOnResize();
    };
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const particles: FireworkParticle[] = [];
    const rockets: Rocket[] = [];
    const confetti: ConfettiPiece[] = [];
    const stars: StarGlint[] = [];

    // Seed ambient twinkling stars on back layer
    if (layer === 'back') {
      const isWide = width >= 900;
      const starCount = (sceneIndex === 0 ? 34 : 24) * (isWide ? 2 : 1);
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: 3 + Math.random() * 5.5,
          phase: Math.random() * Math.PI * 2,
          speed: 1.5 + Math.random() * 2.4,
          color: i % 3 === 0 ? '#00F0FF' : i % 3 === 1 ? '#FFD54F' : '#FFFFFF',
        });
      }
    }

    // Seed confetti pieces for parallax depth (Scene 2 & Scene 5)
    const shouldHaveConfetti =
      (sceneIndex === 1 && (layer === 'back' || layer === 'front')) ||
      (sceneIndex === 4 && layer === 'front') ||
      (sceneIndex === 3 && layer === 'back');

    if (shouldHaveConfetti) {
      const isWide = width >= 900;
      const baseCount =
        sceneIndex === 4
          ? 42
          : sceneIndex === 1
            ? layer === 'front'
              ? 26
              : 18
            : 18;
      const count = isWide ? Math.round(baseCount * 1.65) : baseCount;

      for (let i = 0; i < count; i++) {
        const isCyan = sceneIndex === 4 && i % 4 === 0;
        const isGoldLight = i % 2 === 0;
        confetti.push({
          x: Math.random() * width,
          y: Math.random() * height - height * 0.25,
          w: layer === 'front' ? 7 + Math.random() * 6 : 4.5 + Math.random() * 4,
          h: layer === 'front' ? 12 + Math.random() * 8 : 7 + Math.random() * 5,
          vx: (Math.random() - 0.5) * 32,
          vy: (layer === 'front' ? 42 : 24) + Math.random() * 45,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 3.8,
          flip: Math.random() * Math.PI * 2,
          vFlip: 3.2 + Math.random() * 4.5,
          color: isCyan ? '#00F0FF' : isGoldLight ? '#FFE885' : '#F5B027',
          accent: isCyan ? '#B5FBFF' : '#B9780B',
        });
      }
    }

    // Target zones for multi-burst fireworks (upper-left, upper-center, upper-right, lower-right)
    const burstZones = [
      { xMin: 0.12, xMax: 0.3, yMin: 0.12, yMax: 0.28 },
      { xMin: 0.4, xMax: 0.62, yMin: 0.09, yMax: 0.24 },
      { xMin: 0.72, xMax: 0.9, yMin: 0.14, yMax: 0.3 },
      { xMin: 0.68, xMax: 0.9, yMin: 0.58, yMax: 0.74 },
      { xMin: 0.1, xMax: 0.28, yMin: 0.6, yMax: 0.75 },
    ];
    let burstCursor = 0;

    const MAX_PARTICLES = 160;

    const createExplosion = (
      cx: number,
      cy: number,
      palette: string[],
      count: number
    ) => {
      const remainingBudget = Math.max(0, MAX_PARTICLES - particles.length);
      if (remainingBudget === 0) return;
      const actualCount = Math.min(count, Math.max(10, remainingBudget - 8));
      const speedScale = width >= 900 ? 1.3 : 1;
      for (let i = 0; i < actualCount; i++) {
        const angle = (i / actualCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
        const speed = (55 + Math.random() * 145) * speedScale;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: palette[Math.floor(Math.random() * palette.length)],
          size: 1.8 + Math.random() * 2.4,
          alpha: 1,
          decay: 0.55 + Math.random() * 0.42,
          trail: [{ x: cx, y: cy }],
          sparkle: Math.random() > 0.45,
        });
      }
      // Inner hot white-gold core ring
      const coreCount = Math.min(10, Math.max(0, MAX_PARTICLES - particles.length));
      for (let i = 0; i < coreCount; i++) {
        const angle = (i / coreCount) * Math.PI * 2;
        const speed = (22 + Math.random() * 40) * speedScale;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: '#FFFFFF',
          size: 2.2,
          alpha: 1,
          decay: 0.95,
          trail: [{ x: cx, y: cy }],
          sparkle: true,
        });
      }
    };

    const spawnFireworkBurst = (instant = false) => {
      const zone = burstZones[burstCursor % burstZones.length];
      burstCursor++;
      const tx = width * (zone.xMin + Math.random() * (zone.xMax - zone.xMin));
      const ty = height * (zone.yMin + Math.random() * (zone.yMax - zone.yMin));
      const palettes = [GOLD_PALETTE, CYAN_PALETTE, MIXED_PALETTE];
      const palette = palettes[burstCursor % palettes.length];

      if (instant) {
        createExplosion(tx, ty, palette, 34);
      } else {
        rockets.push({
          x: tx + (Math.random() - 0.5) * 40,
          y: height * 0.92,
          targetY: ty,
          vx: (tx - (tx + (Math.random() - 0.5) * 40)) * 0.6,
          vy: -(height * 0.92 - ty) * 2.1,
          palette,
          exploded: false,
        });
      }
    };

    const hasFireworks = layer === 'back' && (sceneIndex === 1 || sceneIndex === 4 || sceneIndex === 2);

    // Immediate opening salvo on Scene 2 & Scene 5 so frame 1 is already electric
    if (hasFireworks && (sceneIndex === 1 || sceneIndex === 4)) {
      spawnFireworkBurst(true);
      spawnFireworkBurst(true);
      spawnFireworkBurst(true);
    }

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let fireworkTimer = 0;

    const renderFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);

      // 1. Ambient twinkling 4-point stars (back layer)
      if (layer === 'back') {
        for (const s of stars) {
          const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
          drawFourPointStar(ctx, s.x, s.y, s.size * (0.75 + twinkle * 0.45), s.color, twinkle * 0.85);
        }
      }

      // 2. Fireworks rockets & sparkling bursts (back layer)
      if (hasFireworks) {
        fireworkTimer += dt;
        const interval = sceneIndex === 1 || sceneIndex === 4 ? 0.68 : 1.75;
        if (fireworkTimer >= interval) {
          fireworkTimer = 0;
          spawnFireworkBurst(sceneIndex === 1 && Math.random() > 0.35);
        }

        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.x += r.vx * dt;
          r.y += r.vy * dt;
          ctx.save();
          ctx.fillStyle = 'rgba(0, 240, 255, 0.28)';
          ctx.beginPath();
          ctx.arc(r.x, r.y, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFE885';
          ctx.beginPath();
          ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          if (r.y <= r.targetY) {
            createExplosion(r.x, r.y, r.palette, sceneIndex === 2 ? 24 : 36);
            rockets.splice(i, 1);
          }
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 5) p.trail.shift();

          p.vx *= 0.965;
          p.vy = p.vy * 0.965 + 68 * dt; // soft gravity ember fallout
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.alpha -= p.decay * dt;

          if (p.alpha <= 0.02) {
            particles.splice(i, 1);
            continue;
          }

          // Glowing trail (zero shadowBlur overhead)
          if (p.trail.length >= 2) {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = Math.max(1, p.size * 0.72);
            ctx.lineCap = 'round';
            ctx.globalAlpha = p.alpha * 0.52;
            ctx.beginPath();
            ctx.moveTo(p.trail[0].x, p.trail[0].y);
            for (let t = 1; t < p.trail.length; t++) {
              ctx.lineTo(p.trail[t].x, p.trail[t].y);
            }
            ctx.stroke();
          }

          // Lightweight soft halo + crisp ember head (replaces costly per-particle shadowBlur)
          const flicker = p.sparkle ? 0.65 + 0.35 * Math.sin(elapsed * 28 + i) : 1;
          const headAlpha = Math.max(0, p.alpha * flicker);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = headAlpha * 0.24;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.3, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = headAlpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // 3. Curling 3D Metallic Gold Ribbons framing Scene 2 (front layer)
      if (layer === 'front' && sceneIndex === 1) {
        for (const cfg of RIBBON_CONFIGS) {
          drawCurlingGoldRibbon(ctx, width, height, elapsed, cfg);
        }
      }

      // 4. 3D-Spinning Metallic Rectangular Confetti (parallax back + front)
      if (confetti.length > 0) {
        const confettiAlpha = layer === 'front' ? 0.92 : 0.6;
        for (const c of confetti) {
          c.x += (c.vx + Math.sin(elapsed * 2 + c.flip) * 14) * dt;
          c.y += c.vy * dt;
          c.rot += c.vRot * dt;
          c.flip += c.vFlip * dt;

          if (c.y > height + 24) {
            c.y = -20;
            c.x = Math.random() * width;
          }
          if (c.x < -20) c.x = width + 18;
          if (c.x > width + 20) c.x = -18;

          const scaleX = Math.cos(c.flip);
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rot);
          ctx.scale(Math.max(0.18, Math.abs(scaleX)), 1);
          ctx.fillStyle = scaleX >= 0 ? c.color : c.accent;
          ctx.globalAlpha = confettiAlpha;
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
          ctx.restore();
        }
      }
    };

    repaintOnResize = () => renderFrame(0);

    if (prefersReducedMotion) {
      elapsed = 0.8;
      renderFrame(0.016);
      return () => {
        resizeObserver.disconnect();
      };
    }

    renderFrame(0.016);

    const tick = (ts: number) => {
      const rawDt = (ts - lastTs) / 1000;
      lastTs = ts;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      if (!pausedRef.current && !document.hidden) {
        elapsed += dt;
        renderFrame(dt);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [sceneIndex, layer]);

  return (
    <canvas
      ref={canvasRef}
      data-testid={`fx-canvas-${layer}`}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${
        layer === 'front' ? 'z-30' : 'z-10'
      }`}
    />
  );
}
