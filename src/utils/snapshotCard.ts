import { APP_CONFIG } from '../config';
import type { CelebrationStudent } from '../types/student';
import {
  formatRankArabic,
  formatRegisterDateArabic,
  splitNameIntoBalancedLines,
} from './arabic';
import { hasSpecialAchievement } from './studentMatcher';

export type SnapshotFormat = 'story' | 'square';
export type SnapshotThemeId = 'royal' | 'gold' | 'aurora';

export interface SnapshotThemeConfig {
  id: SnapshotThemeId;
  labelAr: string;
  swatchFrom: string;
  swatchTo: string;
  bgInner: string;
  bgMid: string;
  bgOuter: string;
  beamPrimary: string;
  beamSecondary: string;
  accentPrimary: string;
  accentSecondary: string;
  extrusionTop: string;
  extrusionMid: string;
  extrusionDeep: string;
  cardFill: string;
  cardBorder: string;
  fireworkA: [string, string, string];
  fireworkB: [string, string, string];
}

export const SNAPSHOT_THEMES: Record<SnapshotThemeId, SnapshotThemeConfig> = {
  royal: {
    id: 'royal',
    labelAr: 'رويال أرجواني',
    swatchFrom: '#6C24D9',
    swatchTo: '#00F0FF',
    bgInner: '#6C24D9',
    bgMid: '#3D128A',
    bgOuter: '#170438',
    beamPrimary: 'rgba(255, 232, 133, 0.20)',
    beamSecondary: 'rgba(0, 240, 255, 0.09)',
    accentPrimary: '#00F0FF',
    accentSecondary: '#FFE885',
    extrusionTop: '#7B42D6',
    extrusionMid: '#521BA8',
    extrusionDeep: '#28085A',
    cardFill: 'rgba(22, 5, 56, 0.84)',
    cardBorder: 'rgba(0, 240, 255, 0.58)',
    fireworkA: ['#00F0FF', '#FFFFFF', '#B5FBFF'],
    fireworkB: ['#FFD54F', '#FFE885', '#FFFFFF'],
  },
  gold: {
    id: 'gold',
    labelAr: 'ذهبي VIP',
    swatchFrom: '#F5B027',
    swatchTo: '#2A0B5C',
    bgInner: '#4A1B7A',
    bgMid: '#240847',
    bgOuter: '#0F0224',
    beamPrimary: 'rgba(255, 213, 79, 0.24)',
    beamSecondary: 'rgba(245, 176, 39, 0.10)',
    accentPrimary: '#FFD54F',
    accentSecondary: '#FFF3B8',
    extrusionTop: '#B57414',
    extrusionMid: '#7A4608',
    extrusionDeep: '#3A1D03',
    cardFill: 'rgba(24, 10, 44, 0.88)',
    cardBorder: 'rgba(255, 213, 79, 0.68)',
    fireworkA: ['#FFD54F', '#FFF6C8', '#F5B027'],
    fireworkB: ['#FFE885', '#FFFFFF', '#00F0FF'],
  },
  aurora: {
    id: 'aurora',
    labelAr: 'سماوي نيون',
    swatchFrom: '#00C2FF',
    swatchTo: '#4B14A8',
    bgInner: '#2B2B9E',
    bgMid: '#18105C',
    bgOuter: '#090626',
    beamPrimary: 'rgba(0, 240, 255, 0.22)',
    beamSecondary: 'rgba(139, 92, 246, 0.12)',
    accentPrimary: '#3BF4FF',
    accentSecondary: '#A5F3FC',
    extrusionTop: '#2D6CDF',
    extrusionMid: '#1D3E99',
    extrusionDeep: '#0D1C52',
    cardFill: 'rgba(12, 16, 56, 0.85)',
    cardBorder: 'rgba(59, 244, 255, 0.62)',
    fireworkA: ['#00F0FF', '#A5F3FC', '#FFFFFF'],
    fireworkB: ['#C084FC', '#00F0FF', '#FFE885'],
  },
};

export interface SnapshotOptions {
  format?: SnapshotFormat;
  theme?: SnapshotThemeId;
}

export function getSnapshotDimensions(format: SnapshotFormat): { width: number; height: number } {
  return format === 'square'
    ? { width: 1080, height: 1080 }
    : { width: 1080, height: 1920 };
}

export function buildSnapshotFilename(
  displayNameEn: string,
  format: SnapshotFormat = 'story'
): string {
  const slug = displayNameEn
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const suffix = format === 'square' ? '-post' : '';
  return `special-course-2026-${slug || 'student'}${suffix}.png`;
}

/**
 * Wraps Arabic or English text cleanly by word boundaries for Canvas rendering
 * without ever slicing mid-word.
 */
export function wrapArabicTextLines(text: string, maxCharsPerLine: number, maxLines = 2): string[] {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) return [];
  if (cleaned.length <= maxCharsPerLine) return [cleaned];

  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        break;
      }
    }
  }

  // Append remaining words onto the final line with safe ellipsis if needed
  const consumedWords = lines.join(' ').split(' ').filter(Boolean).length;
  const remaining = words.slice(consumedWords).join(' ');
  if (remaining) {
    lines.push(
      remaining.length > maxCharsPerLine + 4
        ? `${remaining.slice(0, maxCharsPerLine + 1).trim()}…`
        : remaining
    );
  }

  return lines.slice(0, maxLines);
}

/**
 * Builds a joyful, personalized Arabic social-media caption ready for Instagram,
 * Facebook, LinkedIn, or WhatsApp status sharing.
 */
export function buildSocialCaption(student: CelebrationStudent): string {
  const isSpecial = hasSpecialAchievement(student);
  const trackText =
    student.course.id === 'special-course'
      ? 'عيلة سبيشال كورس'
      : `تراك ${student.course.ar}`;
  const joinDate = formatRegisterDateArabic(student.registerDate);

  if (isSpecial) {
    const rankInfo = formatRankArabic(student.rank);
    const highlights: string[] = [];
    if (rankInfo.label) highlights.push(`🏆 ${rankInfo.label} (${rankInfo.badge})`);
    if (student.level) highlights.push(`🚀 مستوى ${student.level.toUpperCase()}`);
    const highlightLine = highlights.length > 0 ? `\n${highlights.join(' • ')}` : '';
    return `فخور جداً برحلتي مع سبيشال كورس في 2026! ✨\n🎓 ${trackText}${highlightLine}\nمستعدين لنجاحات أكبر في السنة الجديدة 💜\n#SpecialCourse2026 #سبيشال_كورس #YearInReview2026`;
  }

  return `رحلتي مع سبيشال كورس في 2026 ✨\n🎓 ${trackText} — مع العيلة من ${joinDate} 💜\nكل خطوة قربتني أكتر من هدفي.. ومن نجاح لنجاح!\n#SpecialCourse2026 #سبيشال_كورس #YearInReview2026`;
}

const corsImageCache = new Map<string, HTMLImageElement | null>();

function loadCorsImage(url: string): Promise<HTMLImageElement | null> {
  if (corsImageCache.has(url)) {
    return Promise.resolve(corsImageCache.get(url) ?? null);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    const timer = window.setTimeout(() => {
      resolve(null);
    }, 3500);
    img.onload = () => {
      window.clearTimeout(timer);
      corsImageCache.set(url, img);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      corsImageCache.set(url, null);
      resolve(null);
    };
    img.src = url;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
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

function drawFireworkBurst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  colors: readonly string[]
) {
  const rays = 26;
  for (let i = 0; i < rays; i++) {
    const angle = (i / rays) * Math.PI * 2 + (i % 2) * 0.08;
    const len = radius * (0.62 + ((i * 19) % 10) * 0.042);
    const ex = cx + Math.cos(angle) * len;
    const ey = cy + Math.sin(angle) * len;
    const color = colors[i % colors.length];

    const grad = ctx.createLinearGradient(cx, cy, ex, ey);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.55, color);
    grad.addColorStop(1, '#FFFFFF');

    ctx.save();
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.84;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * radius * 0.14, cy + Math.sin(angle) * radius * 0.14);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(ex, ey, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawGoldRibbon(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  startY: number,
  length: number,
  amplitude: number,
  direction: 1 | -1
) {
  const steps = 36;
  for (let i = 0; i < steps; i++) {
    const t0 = i / steps;
    const t1 = (i + 1) / steps;
    const y0 = startY + t0 * length;
    const y1 = startY + t1 * length;
    const x0 = baseX + direction * Math.sin(t0 * Math.PI * 4.2) * amplitude;
    const x1 = baseX + direction * Math.sin(t1 * Math.PI * 4.2) * amplitude;
    const twist = Math.cos(t0 * Math.PI * 4.2);
    const halfW = 7 + Math.abs(twist) * 14;

    ctx.save();
    ctx.globalAlpha = 0.32 + Math.sin(t0 * Math.PI) * 0.65;
    ctx.beginPath();
    ctx.moveTo(x0 - halfW, y0);
    ctx.lineTo(x0 + halfW, y0);
    ctx.lineTo(x1 + halfW, y1);
    ctx.lineTo(x1 - halfW, y1);
    ctx.closePath();

    const grad = ctx.createLinearGradient(x0 - halfW, y0, x0 + halfW, y1);
    if (twist >= 0) {
      grad.addColorStop(0, '#C8800E');
      grad.addColorStop(0.4, '#FFF3B8');
      grad.addColorStop(0.7, '#FFD54F');
      grad.addColorStop(1, '#A96707');
    } else {
      grad.addColorStop(0, '#7E4503');
      grad.addColorStop(0.5, '#E2A423');
      grad.addColorStop(1, '#5D3102');
    }
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }
}

function drawDecorativeFrame(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  theme: SnapshotThemeConfig
) {
  const inset = 34;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, inset, inset, W - inset * 2, H - inset * 2, 42);
  ctx.stroke();

  // Corner metallic accent stars
  drawStar(ctx, inset + 26, inset + 26, 11, theme.accentPrimary, 0.85);
  drawStar(ctx, W - inset - 26, inset + 26, 11, theme.accentSecondary, 0.85);
  drawStar(ctx, inset + 26, H - inset - 26, 11, theme.accentSecondary, 0.85);
  drawStar(ctx, W - inset - 26, H - inset - 26, 11, theme.accentPrimary, 0.85);
  ctx.restore();
}

function draw3DPixelName(
  ctx: CanvasRenderingContext2D,
  student: CelebrationStudent,
  centerX: number,
  centerY: number,
  scaleFactor: number,
  theme: SnapshotThemeConfig
) {
  const nameLayout = splitNameIntoBalancedLines(student.displayNameEn);
  const pixelFontSize = Math.round(nameLayout.fontSizePx * scaleFactor);
  const lineHeight = pixelFontSize * 1.1;

  // Radial sunburst flare behind name
  const flareR = Math.round(330 * (scaleFactor / 2.5));
  const flareGrad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, flareR);
  flareGrad.addColorStop(0, 'rgba(255,255,255,0.58)');
  flareGrad.addColorStop(0.28, 'rgba(255,232,133,0.32)');
  flareGrad.addColorStop(0.6, 'rgba(0,240,255,0.12)');
  flareGrad.addColorStop(1, 'rgba(0,240,255,0)');
  ctx.fillStyle = flareGrad;
  ctx.fillRect(centerX - flareR, centerY - flareR, flareR * 2, flareR * 2);

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate((-3.8 * Math.PI) / 180);
  ctx.direction = 'ltr';
  ctx.font = `700 ${pixelFontSize}px "Pixelify Sans", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const totalBlockH = (nameLayout.lines.length - 1) * lineHeight;
  const depthSteps = Math.round(24 * (scaleFactor / 2.5));

  nameLayout.lines.forEach((line, idx) => {
    const y = -totalBlockH / 2 + idx * lineHeight;

    for (let step = depthSteps; step >= 1; step--) {
      const ox = -step * 0.9;
      const oy = step * 1.55;
      if (step === depthSteps) {
        ctx.save();
        ctx.shadowColor = 'rgba(8, 2, 24, 0.85)';
        ctx.shadowBlur = 32;
        ctx.fillStyle = theme.extrusionDeep;
        ctx.fillText(line, ox, y + oy);
        ctx.restore();
      } else {
        ctx.fillStyle =
          step > depthSteps * 0.65
            ? theme.extrusionDeep
            : step > depthSteps * 0.32
              ? theme.extrusionMid
              : theme.extrusionTop;
        ctx.fillText(line, ox, y + oy);
      }
    }

    // Glowing electric rim
    ctx.save();
    ctx.strokeStyle = theme.accentPrimary;
    ctx.lineWidth = Math.max(7, Math.round(10 * (scaleFactor / 2.5)));
    ctx.lineJoin = 'round';
    ctx.shadowColor = theme.accentPrimary;
    ctx.shadowBlur = 18;
    ctx.strokeText(line, 0, y);
    ctx.restore();

    // Glossy white-ice gradient face
    const faceGrad = ctx.createLinearGradient(0, y - pixelFontSize * 0.5, 0, y + pixelFontSize * 0.5);
    faceGrad.addColorStop(0, '#FFFFFF');
    faceGrad.addColorStop(0.55, '#F5F2FF');
    faceGrad.addColorStop(1, '#E4DFFF');
    ctx.fillStyle = faceGrad;
    ctx.fillText(line, 0, y);
  });
  ctx.restore();
}

function drawStatTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  value: string,
  valueColor: string,
  isLtrValue = false
) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, x, y, w, h, 24);
  ctx.fill();
  ctx.stroke();

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 22px "Noto Kufi Arabic", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(231, 227, 255, 0.72)';
  ctx.fillText(label, x + w / 2, y + h * 0.34);

  ctx.direction = isLtrValue ? 'ltr' : 'rtl';
  ctx.font = isLtrValue
    ? '900 32px Inter, system-ui, sans-serif'
    : '800 28px "Noto Kufi Arabic", system-ui, sans-serif';
  ctx.fillStyle = valueColor;
  ctx.fillText(value, x + w / 2, y + h * 0.69);
  ctx.restore();
}

/**
 * Renders a crisp, social-media-ready celebration snapshot PNG directly onto
 * an HTML5 Canvas with 100% CORS safety.
 * Supports both Stories (1080×1920) and Square Feed Post (1080×1080) formats
 * across 3 curated Special Course visual themes.
 */
export async function renderSnapshotCardCanvas(
  student: CelebrationStudent,
  options: SnapshotOptions = {}
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with loaded fonts
    }
  }

  const format: SnapshotFormat = options.format ?? 'story';
  const theme = SNAPSHOT_THEMES[options.theme ?? 'royal'];
  const { width: W, height: H } = getSnapshotDimensions(format);
  const isSquare = format === 'square';

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // 1. Rich Radial Background
  const bgGrad = ctx.createRadialGradient(
    W * 0.5,
    isSquare ? H * 0.42 : H * 0.38,
    40,
    W * 0.5,
    H * 0.44,
    H * 0.74
  );
  bgGrad.addColorStop(0, theme.bgInner);
  bgGrad.addColorStop(0.5, theme.bgMid);
  bgGrad.addColorStop(1, theme.bgOuter);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Subtle Radial Conic Sunburst Beams
  ctx.save();
  ctx.translate(W * 0.5, isSquare ? H * 0.42 : H * 0.41);
  for (let i = 0; i < 18; i++) {
    ctx.rotate((Math.PI * 2) / 18);
    const beamLen = isSquare ? 620 : 780;
    const beamGrad = ctx.createLinearGradient(0, 0, 0, -beamLen);
    beamGrad.addColorStop(0, theme.beamPrimary);
    beamGrad.addColorStop(0.45, theme.beamSecondary);
    beamGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-40, -beamLen);
    ctx.lineTo(40, -beamLen);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 3. Fireworks & Stars
  if (isSquare) {
    drawFireworkBurst(ctx, 165, 220, 125, theme.fireworkA);
    drawFireworkBurst(ctx, 915, 235, 130, theme.fireworkB);
    drawFireworkBurst(ctx, 145, 860, 95, theme.fireworkB);
    drawFireworkBurst(ctx, 935, 875, 100, theme.fireworkA);

    const sqStars = [
      [110, 480, 15, theme.accentPrimary],
      [965, 510, 15, theme.accentSecondary],
      [250, 140, 12, '#FFFFFF'],
      [830, 150, 13, theme.accentPrimary],
    ] as const;
    for (const [sx, sy, sr, sc] of sqStars) drawStar(ctx, sx, sy, sr, sc, 0.9);
  } else {
    drawFireworkBurst(ctx, 185, 340, 155, theme.fireworkA);
    drawFireworkBurst(ctx, 895, 355, 165, theme.fireworkB);
    drawFireworkBurst(ctx, 175, 1185, 125, theme.fireworkB);
    drawFireworkBurst(ctx, 895, 1165, 135, theme.fireworkA);

    const storyStars = [
      [130, 545, 18, theme.accentPrimary],
      [945, 595, 16, theme.accentSecondary],
      [215, 970, 14, '#FFFFFF'],
      [885, 935, 19, theme.accentPrimary],
      [155, 1470, 16, theme.accentSecondary],
      [925, 1520, 15, theme.accentPrimary],
    ] as const;
    for (const [sx, sy, sr, sc] of storyStars) drawStar(ctx, sx, sy, sr, sc, 0.9);

    // Metallic Gold Ribbons framing left & right on 9:16 Story
    drawGoldRibbon(ctx, 76, 460, 620, 42, 1);
    drawGoldRibbon(ctx, W - 76, 450, 630, 44, -1);
  }

  // 4. Crisp Metallic Confetti
  const confettiSeeds = isSquare
    ? ([
        [240, 310, 14, 24, 0.4, theme.accentSecondary],
        [835, 330, 14, 22, -0.5, theme.accentPrimary],
        [150, 660, 14, 22, 0.7, theme.accentSecondary],
        [930, 680, 15, 24, -0.6, theme.accentPrimary],
      ] as const)
    : ([
        [210, 460, 18, 30, 0.4, theme.accentSecondary],
        [840, 520, 16, 26, -0.5, theme.accentPrimary],
        [310, 1020, 14, 24, 0.9, '#FFD54F'],
        [760, 1050, 18, 28, -0.3, theme.accentSecondary],
        [150, 1280, 16, 26, 0.6, theme.accentPrimary],
        [925, 1320, 18, 28, -0.7, '#F5B027'],
      ] as const);

  for (const [cx, cy, cw, ch, rot, col] of confettiSeeds) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.9;
    ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
    ctx.restore();
  }

  // 5. Outer Editorial Hairline Frame
  drawDecorativeFrame(ctx, W, H, theme);

  // 6. Top Special Course Official Logo Pill
  const logoPillW = isSquare ? 340 : 410;
  const logoPillH = isSquare ? 92 : 112;
  const logoPillX = (W - logoPillW) / 2;
  const logoPillY = isSquare ? 68 : 96;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.42)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = 'rgba(255,255,255,0.97)';
  drawRoundedRect(ctx, logoPillX, logoPillY, logoPillW, logoPillH, logoPillH / 2);
  ctx.fill();
  ctx.restore();

  const logoImg = await loadCorsImage(APP_CONFIG.LOGO_URL);
  if (logoImg) {
    const padX = isSquare ? 36 : 44;
    const padY = isSquare ? 16 : 20;
    const maxW = logoPillW - padX * 2;
    const maxH = logoPillH - padY * 2;
    const scale = Math.min(maxW / logoImg.width, maxH / logoImg.height);
    const drawW = logoImg.width * scale;
    const drawH = logoImg.height * scale;
    ctx.drawImage(
      logoImg,
      (W - drawW) / 2,
      logoPillY + (logoPillH - drawH) / 2,
      drawW,
      drawH
    );
  } else {
    ctx.save();
    ctx.font = `900 ${isSquare ? 32 : 38}px Inter, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2D0E66';
    ctx.fillText('SPECIAL COURSE', W / 2, logoPillY + logoPillH / 2 + 2);
    ctx.restore();
  }

  // 7. Clean Unboxed Year-in-Review Kicker
  ctx.save();
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${isSquare ? 22 : 26}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = theme.accentPrimary;
  ctx.fillText('2026  •  YEAR IN REVIEW', W / 2, isSquare ? 194 : 254);
  ctx.restore();

  // 8. Gold Star Pill (Story) or Compact Kicker (Square)
  if (!isSquare) {
    const starPillW = 430;
    const starPillH = 68;
    const starPillX = (W - starPillW) / 2;
    const starPillY = 408;
    ctx.save();
    ctx.shadowColor = 'rgba(255, 213, 79, 0.42)';
    ctx.shadowBlur = 26;
    ctx.fillStyle = 'rgba(21, 4, 51, 0.9)';
    ctx.strokeStyle = theme.accentSecondary;
    ctx.lineWidth = 3.5;
    drawRoundedRect(ctx, starPillX, starPillY, starPillW, starPillH, 34);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.direction = 'rtl';
    ctx.font = '800 31px "Noto Kufi Arabic", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.accentSecondary;
    ctx.fillText('★ نجم سبيشال كورس ★', W / 2, starPillY + starPillH / 2 + 2);
    ctx.restore();
  }

  // 9. Heroic Tilted 3D Pixelify Sans Student Name
  draw3DPixelName(
    ctx,
    student,
    W / 2,
    isSquare ? 345 : 700,
    isSquare ? 2.05 : 2.5,
    theme
  );

  // 10. Arabic Name Badge Pill
  const arPillH = isSquare ? 68 : 82;
  const arFontSize = isSquare ? 34 : 40;
  const arPillW = Math.min(760, Math.max(330, student.displayNameAr.length * (isSquare ? 30 : 35) + 140));
  const arPillX = (W - arPillW) / 2;
  const arPillY = isSquare ? 488 : 916;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 240, 255, 0.45)';
  ctx.shadowBlur = 26;
  ctx.fillStyle = 'rgba(20, 5, 51, 0.92)';
  ctx.strokeStyle = theme.accentPrimary;
  ctx.lineWidth = 3.5;
  drawRoundedRect(ctx, arPillX, arPillY, arPillW, arPillH, arPillH / 2);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.direction = 'rtl';
  ctx.font = `800 ${arFontSize}px "Noto Kufi Arabic", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(student.displayNameAr, W / 2, arPillY + arPillH / 2 + 2);
  ctx.restore();

  // 11. Rich 2026 Stats & Achievement Glass Card
  const isSpecial = hasSpecialAchievement(student);
  const joinDateArabic = formatRegisterDateArabic(student.registerDate);
  const trackLabelAr =
    student.course.id === 'special-course'
      ? 'عيلة سبيشال كورس'
      : `تراك ${student.course.ar}`;
  const trackLabelEn =
    student.course.id === 'special-course'
      ? 'SPECIAL COURSE FAMILY'
      : `${student.course.en.toUpperCase()} TRACK`;

  const cardX = isSquare ? 88 : 96;
  const cardW = W - cardX * 2;
  const cardY = isSquare ? 592 : 1054;
  const cardH = isSquare ? 334 : 520;

  ctx.save();
  ctx.shadowColor = 'rgba(8, 2, 26, 0.72)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = theme.cardFill;
  ctx.strokeStyle = isSpecial ? 'rgba(255, 213, 79, 0.72)' : theme.cardBorder;
  ctx.lineWidth = 3.5;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 40);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Card Top Header (Track Title)
  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${isSquare ? 38 : 44}px "Noto Kufi Arabic", system-ui, sans-serif`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(trackLabelAr, W / 2, cardY + (isSquare ? 68 : 88));

  ctx.direction = 'ltr';
  ctx.font = `900 ${isSquare ? 21 : 24}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = theme.accentPrimary;
  ctx.fillText(trackLabelEn, W / 2, cardY + (isSquare ? 114 : 144));
  ctx.restore();

  // 2-Column Stat Tiles Row inside Card
  const tileGap = 24;
  const tilePadX = 36;
  const tileW = (cardW - tilePadX * 2 - tileGap) / 2;
  const tileH = isSquare ? 118 : 138;
  const tileY = cardY + (isSquare ? 150 : 200);
  const leftTileX = cardX + tilePadX;
  const rightTileX = leftTileX + tileW + tileGap;

  if (isSpecial) {
    const rankInfo = formatRankArabic(student.rank);
    const tile1Label = rankInfo.badge ? 'الترتيب على الدفعة' : 'بداية الرحلة';
    const tile1Value = rankInfo.badge ? `${rankInfo.label} (${rankInfo.badge})` : joinDateArabic;

    const tile2Label = student.level ? 'مستوى الإتقان' : 'عام التميز';
    const tile2Value = student.level ? student.level.toUpperCase() : '2026';

    drawStatTile(ctx, rightTileX, tileY, tileW, tileH, tile1Label, tile1Value, '#FFE885', false);
    drawStatTile(
      ctx,
      leftTileX,
      tileY,
      tileW,
      tileH,
      tile2Label,
      tile2Value,
      theme.accentPrimary,
      true
    );

    if (!isSquare) {
      const noteText =
        student.achievement || `فخورين بتفوقك في ${student.course.ar} خلال 2026`;
      const wrapped = wrapArabicTextLines(noteText, 38, 2);
      ctx.save();
      ctx.direction = 'rtl';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 30px "Noto Kufi Arabic", system-ui, sans-serif';
      ctx.fillStyle = '#FFE885';
      const baseNoteY = cardY + 412;
      wrapped.forEach((line, idx) => {
        ctx.fillText(line, W / 2, baseNoteY + idx * 44);
      });
      ctx.restore();
    } else if (student.achievement) {
      const singleLine = wrapArabicTextLines(student.achievement, 44, 1)[0];
      ctx.save();
      ctx.direction = 'rtl';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 24px "Noto Kufi Arabic", system-ui, sans-serif';
      ctx.fillStyle = '#FFE885';
      ctx.fillText(singleLine, W / 2, cardY + 298);
      ctx.restore();
    }
  } else {
    drawStatTile(
      ctx,
      rightTileX,
      tileY,
      tileW,
      tileH,
      'بداية رحلتك معانا',
      joinDateArabic,
      '#FFE885',
      false
    );
    drawStatTile(
      ctx,
      leftTileX,
      tileY,
      tileW,
      tileH,
      'عيلة سبيشال كورس',
      '4,000+ طالب',
      theme.accentPrimary,
      false
    );

    if (!isSquare) {
      const lines = wrapArabicTextLines(
        'كل خطوة أخدتها في 2026 قربتك أكتر من هدفك.. وإحنا فخورين باستمرارك!',
        38,
        2
      );
      ctx.save();
      ctx.direction = 'rtl';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 29px "Noto Kufi Arabic", system-ui, sans-serif';
      ctx.fillStyle = '#E7E3FF';
      lines.forEach((line, idx) => {
        ctx.fillText(line, W / 2, cardY + 408 + idx * 44);
      });
      ctx.restore();
    } else {
      ctx.save();
      ctx.direction = 'rtl';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 23px "Noto Kufi Arabic", system-ui, sans-serif';
      ctx.fillStyle = '#E7E3FF';
      ctx.fillText('فخورين أنك كنت من عيلتنا في 2026 💜', W / 2, cardY + 298);
      ctx.restore();
    }
  }

  // 12. Warm Bottom Signature Footer
  ctx.save();
  if (isSquare) {
    ctx.direction = 'ltr';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 22px Inter, system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.fillText('#SpecialCourse2026  •  4,000+ Students Strong', W / 2, H - 84);
  } else {
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 39px "Noto Kufi Arabic", system-ui, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('فخورين أنك كنت من عيلتنا في 2026 💜', W / 2, 1682);

    ctx.font = '700 27px "Noto Kufi Arabic", system-ui, sans-serif';
    ctx.fillStyle = theme.accentSecondary;
    ctx.fillText('دايماً فخورين بيك.. ومن نجاح لنجاح', W / 2, 1748);

    ctx.direction = 'ltr';
    ctx.font = '700 22px Inter, system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.56)';
    ctx.fillText('#SpecialCourse2026  •  4,000+ Students Strong', W / 2, 1828);
  }
  ctx.restore();

  return canvas;
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), 'image/png', 0.98);
    } catch {
      resolve(null);
    }
  });
}

export async function downloadSnapshotCard(
  canvas: HTMLCanvasElement,
  student: CelebrationStudent,
  format: SnapshotFormat = 'story'
): Promise<boolean> {
  try {
    const blob = await canvasToPngBlob(canvas);
    const filename = buildSnapshotFilename(student.displayNameEn, format);
    const link = document.createElement('a');
    if (blob) {
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      return true;
    }
    link.href = canvas.toDataURL('image/png');
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}

export async function copySnapshotCardToClipboard(
  canvas: HTMLCanvasElement
): Promise<'copied' | 'unsupported'> {
  try {
    const blob = await canvasToPngBlob(canvas);
    if (
      !blob ||
      typeof navigator === 'undefined' ||
      !navigator.clipboard ||
      typeof navigator.clipboard.write !== 'function' ||
      typeof ClipboardItem === 'undefined'
    ) {
      return 'unsupported';
    }
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return 'copied';
  } catch {
    return 'unsupported';
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to textarea copy
  }

  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export async function shareSnapshotCardNative(
  canvas: HTMLCanvasElement,
  student: CelebrationStudent,
  format: SnapshotFormat = 'story'
): Promise<'shared' | 'cancelled' | 'unsupported'> {
  try {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      return 'unsupported';
    }
    const blob = await canvasToPngBlob(canvas);
    if (!blob) return 'unsupported';
    const file = new File([blob], buildSnapshotFilename(student.displayNameEn, format), {
      type: 'image/png',
    });

    const shareData: ShareData = {
      title: `رحلة ${student.displayNameAr} مع سبيشال كورس 2026`,
      text: buildSocialCaption(student),
      files: [file],
    };

    if (typeof navigator.canShare === 'function' && !navigator.canShare(shareData)) {
      return 'unsupported';
    }

    await navigator.share(shareData);
    return 'shared';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return 'cancelled';
    }
    return 'unsupported';
  }
}
