import { useEffect, useMemo, useState } from 'react';
import type { CelebrationStudent } from '../../types/student';
import { splitNameIntoBalancedLines } from '../../utils/arabic';
import { soundEngine } from '../../utils/soundEngine';

interface Scene2NameRevealProps {
  student: CelebrationStudent;
}

/**
 * Generates an exact 20px multi-layered stepped purple 3D extrusion down-left
 * (`#7B42D6` -> `#521BA8` -> `#2C0A63`) plus a deep dark ambient drop shadow.
 */
function buildPurpleExtrusionShadow(): string {
  const layers: string[] = [];
  const totalSteps = 20;

  for (let i = 1; i <= totalSteps; i++) {
    const x = (-i * 0.55).toFixed(2);
    const y = (i * 1.05).toFixed(2);
    let color = '#7B42D6';
    if (i > 13) {
      color = '#2C0A63';
    } else if (i > 6) {
      color = '#521BA8';
    }
    layers.push(`${x}px ${y}px 0 ${color}`);
  }

  // Deep ambient shadow beneath the 3D block
  layers.push('-12px 26px 24px rgba(10, 2, 32, 0.82)');
  layers.push('0 0 26px rgba(0, 240, 255, 0.25)');
  return layers.join(', ');
}

const EXTRUSION_TEXT_SHADOW = buildPurpleExtrusionShadow();

function DiamondGlint({
  className,
  delayMs,
}: {
  className: string;
  delayMs: number;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 28"
      className={`pointer-events-none absolute animate-glint ${className}`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <path
        d="M14 0 L17.2 10.8 L28 14 L17.2 17.2 L14 28 L10.8 17.2 L0 14 L10.8 10.8 Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function Scene2NameReveal({ student }: Scene2NameRevealProps) {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const layout = useMemo(
    () => splitNameIntoBalancedLines(student.displayNameEn),
    [student.displayNameEn]
  );

  const responsiveFontSize = isDesktop
    ? Math.min(114, Math.round(layout.fontSizePx * 1.68))
    : layout.fontSizePx;

  // Compute global stagger index per character (55ms per letter, Line 1 then Line 2)
  const indexedLines = useMemo(() => {
    let charIndex = 0;
    const baseDelayMs = 240;
    return layout.lines.map((line) => {
      const chars = Array.from(line).map((ch) => {
        const currentIdx = charIndex;
        const delayMs = baseDelayMs + charIndex * 55;
        if (ch !== ' ') {
          charIndex++;
        }
        return { ch, delayMs, letterIdx: currentIdx };
      });
      return chars;
    });
  }, [layout.lines]);

  const totalLetters = useMemo(
    () => layout.lines.join('').replace(/\s/g, '').length,
    [layout.lines]
  );

  // Trigger golden-white sunburst flare + diagonal glossy light sweep right after landing
  const flareDelayMs = Math.min(240 + totalLetters * 55 + 240, 1450);

  // Synchronize letter-by-letter pentatonic chime pops + sunburst shimmer SFX
  useEffect(() => {
    const timers: number[] = [];
    timers.push(window.setTimeout(() => soundEngine.playStarTwinkle(0.7), 60));

    const cappedLetters = Math.min(totalLetters, 18);
    for (let i = 0; i < cappedLetters; i++) {
      timers.push(
        window.setTimeout(() => {
          soundEngine.playLetterPop(i);
        }, 240 + i * 55)
      );
    }

    timers.push(
      window.setTimeout(() => {
        soundEngine.playSunburstShimmer();
      }, flareDelayMs)
    );

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [totalLetters, flareDelayMs]);

  return (
    <div
      dir="rtl"
      className="relative z-20 flex flex-col items-center justify-center h-full w-full px-5 lg:px-16 pt-16 pb-12 text-center select-none overflow-hidden"
    >
      {/* Top Gold-Bordered Dark Pill */}
      <div
        className="relative z-20 mb-8 lg:mb-10 inline-flex items-center gap-2 rounded-full bg-[#150433]/88 border-2 border-[#FFD54F] px-5 lg:px-7 py-2 lg:py-2.5 shadow-[0_0_24px_rgba(255,213,79,0.42)] animate-spring-pop"
        style={{ animationDelay: '40ms' }}
      >
        <span className="font-arabic font-extrabold text-sm lg:text-base tracking-wide text-[#FFE885]">
          ★ نجم سبيشال كورس ★
        </span>
      </div>

      {/* Centerpiece 3D Pixelify Sans Name Stage */}
      <div className="relative z-20 w-full flex flex-col items-center justify-center my-2 py-6 lg:py-8">
        {/* Golden-White Sunburst Lens Flare erupting behind center */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 w-[360px] h-[360px] lg:w-[640px] lg:h-[640px] animate-sunburst"
          style={{
            animationDelay: `${flareDelayMs}ms`,
            background:
              'radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(255,232,133,0.68) 18%, rgba(255,213,79,0.28) 38%, transparent 68%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 w-[390px] h-[390px] lg:w-[700px] lg:h-[700px] animate-sunburst"
          style={{
            animationDelay: `${flareDelayMs}ms`,
            background:
              'repeating-conic-gradient(from 12deg, rgba(255, 245, 200, 0.55) 0deg 4deg, transparent 4deg 22deg)',
            maskImage: 'radial-gradient(circle, black 0%, transparent 66%)',
            WebkitMaskImage: 'radial-gradient(circle, black 0%, transparent 66%)',
          }}
        />

        {/* Heroically Tilted & Gently Floating 3D Name Block */}
        <div
          dir="ltr"
          className="relative max-w-full px-2 animate-heroic-float"
        >
          {/* Twinkling 4-point diamond glints on upper corners */}
          <DiamondGlint
            className="w-6 h-6 lg:w-8 lg:h-8 -top-3 left-2 drop-shadow-[0_0_8px_#00F0FF]"
            delayMs={flareDelayMs + 100}
          />
          <DiamondGlint
            className="w-5 h-5 lg:w-7 lg:h-7 -top-4 right-3 drop-shadow-[0_0_8px_#FFE885]"
            delayMs={flareDelayMs + 420}
          />
          <DiamondGlint
            className="w-4 h-4 lg:w-6 lg:h-6 bottom-2 left-5 drop-shadow-[0_0_8px_#FFFFFF]"
            delayMs={flareDelayMs + 680}
          />

          <h1
            aria-label={student.displayNameEn}
            className="relative font-pixel font-bold uppercase flex flex-col items-center justify-center gap-1.5 lg:gap-2.5 leading-[1.04]"
            style={{
              fontSize: `${responsiveFontSize}px`,
              letterSpacing: `${layout.letterSpacingEm}em`,
            }}
          >
            {indexedLines.map((chars, lineIdx) => (
              <span
                key={`line-${lineIdx}`}
                className="relative inline-flex items-center justify-center whitespace-nowrap"
              >
                {chars.map(({ ch, delayMs }, charIdx) => {
                  if (ch === ' ') {
                    return (
                      <span
                        key={`space-${lineIdx}-${charIdx}`}
                        className="inline-block w-[0.34em]"
                      >
                        &nbsp;
                      </span>
                    );
                  }
                  return (
                    <span
                      key={`char-${lineIdx}-${charIdx}`}
                      className="relative inline-block animate-pixel-letter"
                      style={{ animationDelay: `${delayMs}ms` }}
                    >
                      {/* Layer 1: Deep Stepped Purple 3D Extrusion + Drop Shadow */}
                      <span
                        aria-hidden="true"
                        className="block select-none text-[#7B42D6]"
                        style={{ textShadow: EXTRUSION_TEXT_SHADOW }}
                      >
                        {ch}
                      </span>

                      {/* Layer 2: Electric Cyan Crisp Rim / Stroke */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 block select-none text-transparent"
                        style={{
                          WebkitTextStroke: isDesktop ? '4px #00F0FF' : '3px #00F0FF',
                          filter: 'drop-shadow(0 0 6px rgba(0, 240, 255, 0.72))',
                        }}
                      >
                        {ch}
                      </span>

                      {/* Layer 3: Glossy Ice-White to Lavender Gradient Face with Cyan Inner Rim */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 block select-none text-transparent bg-clip-text"
                        style={{
                          backgroundImage:
                            'linear-gradient(180deg, #FFFFFF 0%, #F7F5FF 54%, #E7E3FF 100%)',
                          WebkitTextStroke: '0.8px rgba(0, 240, 255, 0.85)',
                        }}
                      >
                        {ch}
                      </span>
                    </span>
                  );
                })}
              </span>
            ))}

            {/* Diagonal Glossy Light Sweep gliding across the letter faces */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-6 -inset-y-4 overflow-hidden rounded-xl"
            >
              <span
                className="block w-24 lg:w-40 h-full bg-gradient-to-r from-transparent via-white/75 to-transparent blur-[5px] animate-light-sweep"
                style={{ animationDelay: `${flareDelayMs + 120}ms` }}
              />
            </span>
          </h1>
        </div>
      </div>

      {/* Bottom Glowing Cyan-Bordered Dark Pill for Arabic Student Name */}
      <div
        className="relative z-20 mt-9 lg:mt-11 inline-flex items-center justify-center rounded-full bg-[#140533]/88 border-2 border-[#00F0FF] px-6 lg:px-9 py-2.5 lg:py-3 shadow-[0_0_26px_rgba(0,240,255,0.45)] animate-spring-pop"
        style={{ animationDelay: `${Math.min(flareDelayMs + 120, 1550)}ms` }}
      >
        <span className="font-arabic font-extrabold text-[19px] lg:text-[24px] text-white tracking-wide">
          {student.displayNameAr}
        </span>
      </div>
    </div>
  );
}
