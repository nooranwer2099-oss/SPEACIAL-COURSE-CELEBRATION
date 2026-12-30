import { useEffect } from 'react';
import { APP_CONFIG, buildWhatsAppBookingUrl } from '../../config';
import type { CelebrationStudent } from '../../types/student';
import { soundEngine } from '../../utils/soundEngine';

interface Scene4GiftCardProps {
  student: CelebrationStudent;
  onPauseForAction: () => void;
}

function OpeningGiftBoxSvg() {
  return (
    <svg
      viewBox="0 0 128 124"
      className="w-28 h-28 lg:w-40 lg:h-40 drop-shadow-[0_14px_26px_rgba(255,213,79,0.48)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="giftBoxBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#3B0764" />
        </linearGradient>
        <linearGradient id="giftRibbonGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7C2" />
          <stop offset="45%" stopColor="#FFD54F" />
          <stop offset="100%" stopColor="#E59819" />
        </linearGradient>
        <linearGradient id="giftLightRay" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#FFE885" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#FFE885" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g className="animate-gift-rays">
        <polygon points="44,58 18,8 50,12" fill="url(#giftLightRay)" opacity="0.7" />
        <polygon points="64,58 52,4 76,4" fill="url(#giftLightRay)" opacity="0.92" />
        <polygon points="84,58 78,12 110,8" fill="url(#giftLightRay)" opacity="0.7" />
      </g>

      <rect
        x="26"
        y="58"
        width="76"
        height="54"
        rx="10"
        fill="url(#giftBoxBody)"
        stroke="#FFD54F"
        strokeWidth="2.2"
      />
      <rect x="56" y="58" width="16" height="54" fill="url(#giftRibbonGold)" />
      <rect x="26" y="80" width="76" height="8" fill="url(#giftRibbonGold)" opacity="0.92" />

      <g className="animate-gift-lid">
        <rect
          x="20"
          y="42"
          width="88"
          height="18"
          rx="6"
          fill="#6C24D9"
          stroke="#FFE885"
          strokeWidth="2.2"
        />
        <rect x="56" y="42" width="16" height="18" fill="url(#giftRibbonGold)" />
        <path
          d="M64 42 C52 24, 34 26, 40 39 C44 45, 58 43, 64 42 Z"
          fill="url(#giftRibbonGold)"
        />
        <path
          d="M64 42 C76 24, 94 26, 88 39 C84 45, 70 43, 64 42 Z"
          fill="url(#giftRibbonGold)"
        />
        <circle cx="64" cy="41" r="5" fill="#FFF7C2" />
      </g>
    </svg>
  );
}

export function Scene4GiftCard({ student, onPauseForAction }: Scene4GiftCardProps) {
  const bookingUrl = buildWhatsAppBookingUrl(student.displayNameAr, student.course.ar);

  useEffect(() => {
    soundEngine.playGiftOpen();
  }, []);

  return (
    <div
      dir="rtl"
      className="relative z-20 flex flex-col items-center justify-center h-full w-full px-5 lg:px-10 pt-16 pb-10 text-center select-none"
    >
      {/* Warm purple-gold ambient glow behind the gift card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] lg:w-[680px] lg:h-[520px] rounded-full blur-3xl opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(255,213,79,0.52) 0%, rgba(245,176,39,0.22) 42%, transparent 72%)',
        }}
      />

      {/* Glowing Gold-Bordered Glass Gift Card (Vertical on Mobile, 2-Column on Desktop) */}
      <div
        className="relative z-20 w-full max-w-[420px] lg:max-w-3xl rounded-[30px] lg:rounded-[34px] bg-[#1C073F]/84 backdrop-blur-xl border-2 border-[#FFD54F]/75 px-5 pt-5 pb-6 lg:px-10 lg:py-10 shadow-[0_24px_65px_rgba(12,3,30,0.78),0_0_36px_rgba(255,213,79,0.3)] flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-4 lg:gap-8 animate-spring-pop"
        style={{ animationDelay: '80ms' }}
      >
        {/* Gift Visual + 20% Highlight Side */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center gap-2">
          <div className="-mt-2 lg:mt-0">
            <OpeningGiftBoxSvg />
          </div>
          <div
            dir="ltr"
            className="font-ui font-black text-[44px] lg:text-[56px] leading-none text-transparent bg-clip-text bg-gradient-to-b from-[#FFF7C2] via-[#FFD54F] to-[#F5B027] drop-shadow-[0_6px_18px_rgba(245,176,39,0.55)]"
          >
            20% OFF
          </div>
        </div>

        {/* Offer Copy + Booking CTA Side */}
        <div className="lg:col-span-7 flex flex-col items-center lg:items-start gap-4 lg:text-right lg:border-r lg:border-[#FFD54F]/25 lg:pr-8">
          <div className="inline-flex items-center justify-center rounded-full bg-[#FFD54F]/18 border border-[#FFD54F]/70 px-5 py-1.5 shadow-[0_0_20px_rgba(255,213,79,0.32)]">
            <span className="font-arabic font-extrabold text-sm text-[#FFE885]">
              🎁 هدية خاصة ليك
            </span>
          </div>

          {/* Verbatim Required Arabic Offer Copy */}
          <p className="font-arabic font-extrabold text-[17px] lg:text-[21px] leading-[1.7] text-white px-1 lg:px-0">
            {APP_CONFIG.GIFT_OFFER_TEXT}
          </p>

          {/* Interactive Booking CTA */}
          <a
            href={bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() => soundEngine.playUiHover()}
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.unlock();
              soundEngine.playPrimaryCta();
              onPauseForAction();
            }}
            className="pointer-events-auto group relative mt-1 w-full min-h-[54px] rounded-2xl overflow-hidden bg-gradient-to-l from-[#FFE885] via-[#FFD54F] to-[#F5B027] text-[#1D0644] font-arabic font-extrabold text-[16px] flex items-center justify-center shadow-[0_10px_30px_rgba(255,213,79,0.48)] hover:brightness-105 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white transition-all"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-24 bg-white/45 blur-md animate-cta-shine"
            />
            <span className="relative z-10 whitespace-nowrap">احجز هديتك الآن 🎁</span>
          </a>
        </div>
      </div>
    </div>
  );
}
