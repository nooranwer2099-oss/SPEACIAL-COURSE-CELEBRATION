import { useEffect } from 'react';
import { soundEngine } from '../../utils/soundEngine';
import { BrandLogo } from '../BrandLogo';

export function Scene1Opener() {
  useEffect(() => {
    const timers = [
      window.setTimeout(() => soundEngine.playStarTwinkle(0.75), 140),
      window.setTimeout(() => soundEngine.playStarTwinkle(0.85), 420),
      window.setTimeout(() => soundEngine.playSunburstShimmer(), 620),
    ];
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);

  return (
    <div
      dir="rtl"
      className="relative z-20 flex flex-col items-center justify-between h-full w-full px-6 pt-20 pb-12 lg:pt-24 lg:pb-14 text-center select-none"
    >
      {/* Rotating subtle radial purple light beams */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 w-[720px] h-[720px] lg:w-[1300px] lg:h-[1300px] opacity-35 animate-slow-spin"
        style={{
          background:
            'repeating-conic-gradient(from 0deg, rgba(168, 85, 247, 0.38) 0deg 10deg, transparent 10deg 26deg)',
          maskImage: 'radial-gradient(circle, black 0%, transparent 65%)',
          WebkitMaskImage: 'radial-gradient(circle, black 0%, transparent 65%)',
        }}
      />

      {/* Top Special Course Logo Pill */}
      <div className="relative z-10 animate-spring-pop" style={{ animationDelay: '60ms' }}>
        <BrandLogo size="md" />
      </div>

      {/* Centerpiece: Stacked on Mobile, Expansive Horizontal Cinema Lockup on Desktop */}
      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-center gap-7 lg:gap-14 my-auto max-w-4xl">
        {/* Glowing 2026 Ring */}
        <div
          className="relative flex items-center justify-center w-44 h-44 lg:w-60 lg:h-60 animate-spring-pop shrink-0"
          style={{ animationDelay: '180ms' }}
        >
          {/* Outer cyan-gold halo */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full blur-2xl opacity-75"
            style={{
              background:
                'radial-gradient(circle, rgba(0,240,255,0.48) 0%, rgba(255,213,79,0.28) 55%, transparent 75%)',
            }}
          />
          {/* Crisp neon ring */}
          <div className="relative flex items-center justify-center w-40 h-40 lg:w-56 lg:h-56 rounded-full bg-[#1C0744]/85 border-[3px] border-[#00F0FF] shadow-[0_0_36px_rgba(0,240,255,0.55),inset_0_0_24px_rgba(0,240,255,0.28)]">
            <div className="absolute inset-2 lg:inset-3 rounded-full border border-[#FFD54F]/55 border-dashed" />
            <div dir="ltr" className="flex flex-col items-center">
              <span className="font-ui font-black text-[46px] lg:text-[68px] leading-none tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white via-[#E7E3FF] to-[#00F0FF] drop-shadow-[0_6px_14px_rgba(0,240,255,0.45)]">
                2026
              </span>
              <span className="mt-1 font-ui font-bold text-[10px] lg:text-xs tracking-[0.28em] text-[#FFE885]">
                RECAP
              </span>
            </div>
          </div>
        </div>

        {/* Bold 3D Arabic Typography */}
        <div className="space-y-2.5 lg:space-y-4 lg:text-right">
          <h1
            className="font-arabic font-extrabold text-[34px] lg:text-[56px] leading-[1.3] text-white text-3d-arabic animate-spring-pop"
            style={{ animationDelay: '380ms', textWrap: 'balance' }}
          >
            رحلتك في{' '}
            <span className="font-ui font-black text-[#00F0FF] text-3d-cyan">2026</span>
          </h1>
          <p
            className="font-arabic font-extrabold text-[32px] lg:text-[52px] leading-[1.3] text-[#00F0FF] text-3d-cyan animate-spring-pop"
            style={{ animationDelay: '580ms' }}
          >
            كانت استثنائية
          </p>
        </div>
      </div>

      {/* Subtle bottom cue */}
      <div
        className="relative z-10 text-xs lg:text-sm font-bold tracking-wide text-[#E7E3FF]/75 animate-spring-pop"
        style={{ animationDelay: '780ms' }}
      >
        خلينا نحتفل بلحظاتك مع عيلة سبيشال كورس
      </div>
    </div>
  );
}
