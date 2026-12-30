import { useEffect, useState } from 'react';
import { Camera } from 'lucide-react';
import { APP_CONFIG, buildWhatsAppBookingUrl } from '../../config';
import type { CelebrationStudent } from '../../types/student';
import { soundEngine } from '../../utils/soundEngine';
import { BrandLogo } from '../BrandLogo';

interface Scene5OutroProps {
  student: CelebrationStudent;
  onReplay: () => void;
  onChangeName: () => void;
  onOpenShareCard: () => void;
}

export function Scene5Outro({
  student,
  onReplay,
  onChangeName,
  onOpenShareCard,
}: Scene5OutroProps) {
  const [outroImgFailed, setOutroImgFailed] = useState(false);
  const bookingUrl = buildWhatsAppBookingUrl(student.displayNameAr, student.course.ar);

  useEffect(() => {
    const t1 = window.setTimeout(() => soundEngine.playSunburstShimmer(), 120);
    const t2 = window.setTimeout(() => soundEngine.playStarTwinkle(0.8), 600);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  return (
    <div
      dir="rtl"
      className="relative z-20 flex flex-col items-center justify-between h-full w-full px-5 lg:px-12 pt-16 pb-5 lg:pt-20 lg:pb-8 text-center select-none overflow-y-auto"
    >
      {/* Dynamic Main Stage: Vertical on Mobile, Spacious 2-Column Finale on Desktop */}
      <div className="relative z-20 w-full max-w-[420px] lg:max-w-5xl my-auto flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-4 lg:gap-12">
        {/* Official 2026 Family Outro Graphic */}
        <div className="lg:col-span-6 relative flex flex-col items-center justify-center w-full animate-outro-bounce">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-64 h-64 lg:w-96 lg:h-96 rounded-full blur-3xl opacity-55"
            style={{
              background:
                'radial-gradient(circle, rgba(0,240,255,0.42) 0%, rgba(255,213,79,0.28) 50%, transparent 75%)',
            }}
          />

          {!outroImgFailed ? (
            <img
              src={APP_CONFIG.OUTRO_GRAPHIC_URL}
              alt="فخورين أنك كنت من عيلتنا في 2026"
              referrerPolicy="no-referrer"
              decoding="async"
              onError={() => setOutroImgFailed(true)}
              className="relative z-10 w-[82%] max-w-[270px] max-h-[190px] lg:max-w-[420px] lg:max-h-[340px] object-contain drop-shadow-[0_14px_32px_rgba(0,240,255,0.4)]"
            />
          ) : (
            <div className="relative z-10 px-3 py-4 space-y-1.5">
              <h2
                className="font-arabic font-extrabold text-[29px] lg:text-[42px] leading-[1.35] text-white text-3d-arabic"
                style={{ textWrap: 'balance' }}
              >
                فخورين أنك كنت من عيلتنا في
              </h2>
              <div
                dir="ltr"
                className="font-ui font-black text-[50px] lg:text-[72px] leading-none text-[#00F0FF] text-3d-cyan"
              >
                2026
              </div>
            </div>
          )}
        </div>

        {/* Personalized Thank-You + Action Buttons */}
        <div className="lg:col-span-6 w-full flex flex-col gap-3.5 lg:gap-4">
          <div
            className="w-full rounded-[24px] lg:rounded-[28px] bg-[#17063A]/82 backdrop-blur-xl border border-white/18 px-5 py-4 lg:px-7 lg:py-6 shadow-[0_18px_46px_rgba(8,2,26,0.72)] space-y-1.5 animate-spring-pop"
            style={{ animationDelay: '220ms' }}
          >
            <p className="font-arabic font-extrabold text-[18px] lg:text-[24px] leading-snug text-white">
              شكراً يا <span className="text-[#00F0FF]">{student.firstName}</span> على ثقتك فينا 💜
            </p>
            <p className="font-arabic font-bold text-[14px] lg:text-[16px] text-[#FFE885]">
              دايماً فخورين بيك.. ومن نجاح لنجاح
            </p>
          </div>

          <div
            className="pointer-events-auto w-full flex flex-col gap-2.5 animate-spring-pop"
            style={{ animationDelay: '360ms' }}
          >
            {/* Share / Download 2026 Snapshot Card CTA */}
            <button
              type="button"
              onMouseEnter={() => soundEngine.playUiHover()}
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.unlock();
                soundEngine.playCameraShutter();
                onOpenShareCard();
              }}
              className="w-full min-h-[50px] rounded-2xl bg-gradient-to-l from-[#00F0FF] via-[#3BF4FF] to-[#B5FBFF] text-[#19053D] font-arabic font-extrabold text-[15px] flex items-center justify-center gap-2 shadow-[0_8px_26px_rgba(0,240,255,0.4)] hover:brightness-105 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white transition-all cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>حفظ أو مشاركة كارت 2026</span>
            </button>

            {/* Primary Offer CTA */}
            <a
              href={bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => soundEngine.playUiHover()}
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.unlock();
                soundEngine.playPrimaryCta();
              }}
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-l from-[#FFE885] via-[#FFD54F] to-[#F5B027] text-[#1D0644] font-arabic font-extrabold text-[15px] flex items-center justify-center shadow-[0_8px_24px_rgba(255,213,79,0.42)] hover:brightness-105 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white transition-all whitespace-nowrap"
            >
              استفد بخصم 20% الآن 🎁
            </a>

            {/* Replay & Change Name */}
            <div className="w-full grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onMouseEnter={() => soundEngine.playUiHover()}
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.unlock();
                  soundEngine.playPrimaryCta();
                  onReplay();
                }}
                className="min-h-[46px] rounded-2xl bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/55 text-white font-arabic font-bold text-[13.5px] flex items-center justify-center active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] transition-all cursor-pointer whitespace-nowrap"
              >
                إعادة المشاهدة ↻
              </button>
              <button
                type="button"
                onMouseEnter={() => soundEngine.playUiHover()}
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.unlock();
                  soundEngine.playUiTap();
                  onChangeName();
                }}
                className="min-h-[46px] rounded-2xl bg-white/10 hover:bg-white/18 border border-white/25 text-white font-arabic font-bold text-[13.5px] flex items-center justify-center active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white transition-all cursor-pointer whitespace-nowrap"
              >
                تغيير الاسم
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Official Special Course Logo Pill */}
      <div className="relative z-20 pt-2">
        <BrandLogo size="sm" />
      </div>
    </div>
  );
}
