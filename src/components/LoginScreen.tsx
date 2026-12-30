import { useId, useState, type FormEvent } from 'react';
import { Sparkles, User } from 'lucide-react';
import type { CelebrationStudent, StudentRecord } from '../types/student';
import { lookupStudentByName } from '../utils/studentMatcher';
import { soundEngine } from '../utils/soundEngine';
import { BrandLogo } from './BrandLogo';
import { SoundToggleButton } from './SoundToggleButton';

interface LoginScreenProps {
  students: StudentRecord[];
  onStartCelebration: (student: CelebrationStudent) => void;
}

export function LoginScreen({ students, onStartCelebration }: LoginScreenProps) {
  const [nameInput, setNameInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const nameInputId = useId();
  const helperId = useId();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    soundEngine.unlock();

    const cleanedName = nameInput.trim();
    if (!cleanedName) {
      soundEngine.playSoftError();
      setErrorMessage('من فضلك اكتب اسمك علشان نجهزلك رحلتك في 2026');
      return;
    }

    const result = lookupStudentByName(cleanedName, students);
    if (result.status === 'ambiguous') {
      soundEngine.playSoftError();
      setErrorMessage(
        'لقينا أكتر من طالب بنفس الاسم، اكتب اسمك الثنائي أو الثلاثي عشان نطلعلك كورسك ورحلتك بدقة'
      );
      return;
    }

    setErrorMessage('');
    soundEngine.playPrimaryCta();
    onStartCelebration(result.student);
  };

  return (
    <div
      dir="rtl"
      className="relative flex flex-col justify-between h-full w-full px-5 pt-4 pb-6 sm:px-6 lg:px-12 lg:py-7 overflow-y-auto bg-royal-stage"
    >
      {/* Subtle rotating royal radial beams */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[38%] lg:top-1/2 w-[680px] h-[680px] lg:w-[1300px] lg:h-[1300px] opacity-25 animate-slow-spin"
        style={{
          background:
            'repeating-conic-gradient(from 0deg, rgba(0, 240, 255, 0.22) 0deg 8deg, transparent 8deg 24deg)',
          maskImage: 'radial-gradient(circle, black 0%, transparent 66%)',
          WebkitMaskImage: 'radial-gradient(circle, black 0%, transparent 66%)',
        }}
      />

      {/* Ambient decorative stars */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 720"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-75"
      >
        <g fill="#00F0FF">
          <path d="M120 120 L125 132 L137 137 L125 142 L120 154 L115 142 L103 137 L115 132 Z" opacity="0.85" />
          <path d="M1060 150 L1064 160 L1074 164 L1064 168 L1060 178 L1056 168 L1046 164 L1056 160 Z" opacity="0.75" />
          <path d="M620 96 L623 104 L631 107 L623 110 L620 118 L617 110 L609 107 L617 104 Z" opacity="0.65" />
          <circle cx="980" cy="88" r="3" opacity="0.7" />
          <circle cx="240" cy="210" r="2.5" opacity="0.6" />
        </g>
        <g fill="#FFD54F">
          <path d="M1010 560 L1015 572 L1027 577 L1015 582 L1010 594 L1005 582 L993 577 L1005 572 Z" opacity="0.85" />
          <path d="M170 590 L174 600 L184 604 L174 608 L170 618 L166 608 L156 604 L166 600 Z" opacity="0.75" />
          <circle cx="580" cy="640" r="3" opacity="0.65" />
        </g>
      </svg>

      {/* Dedicated Top Header Bar: Brand Logo + Sound Effects Mute/Unmute Toggle Switch */}
      <header className="relative z-20 w-full max-w-6xl mx-auto flex items-center justify-between gap-3 pb-3 border-b border-white/10">
        <BrandLogo size="responsive" />

        <SoundToggleButton variant="header" />
      </header>

      {/* Dynamic Main Stage: Vertical on Mobile, 2-Column Landscape on Desktop */}
      <section className="relative z-10 w-full max-w-[440px] lg:max-w-6xl mx-auto my-auto py-5 lg:py-6 flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-6 lg:gap-12">
        {/* Hero Column (Right side in RTL on Desktop) */}
        <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-right space-y-3.5 lg:space-y-6">
          <p
            dir="ltr"
            className="font-ui font-black text-xs lg:text-sm tracking-[0.18em] text-[#00F0FF]"
          >
            2026 <span className="text-white/40 mx-1">/</span>{' '}
            <span className="text-white/90 font-bold tracking-[0.12em]">YEAR IN REVIEW</span>
          </p>

          <h1
            className="font-arabic font-extrabold text-[29px] sm:text-[34px] lg:text-[48px] xl:text-[54px] leading-[1.3] text-white text-3d-arabic"
            style={{ textWrap: 'balance' }}
          >
            جاهز تشوف رحلتك في{' '}
            <span className="font-ui font-black text-[#00F0FF] text-3d-cyan">2026</span>؟
          </h1>

          <p className="text-[14px] sm:text-[15.5px] lg:text-[17px] leading-relaxed text-[#E7E3FF]/88 font-semibold max-w-[320px] lg:max-w-[520px]">
            اكتب اسمك بس، وهنطلعلك كورسك ولحظة احتفالك في 2026 تلقائياً بالصوت والصورة
          </p>

          {/* Desktop Community Highlight */}
          <div className="hidden lg:flex items-center gap-6 pt-2 text-sm font-bold text-[#FFE885]/95">
            <div className="flex items-center gap-2">
              <span dir="ltr" className="font-ui font-black text-2xl text-[#00F0FF] tabular-nums">
                4,000+
              </span>
              <span className="text-white/80">طالب وطالبة في عيلتنا</span>
            </div>
            <span className="text-white/25" aria-hidden="true">|</span>
            <div className="flex items-center gap-2">
              <span dir="ltr" className="font-ui font-black text-2xl text-[#FFD54F] tabular-nums">
                10
              </span>
              <span className="text-white/80">تراكات لغات ومهارات</span>
            </div>
          </div>
        </div>

        {/* Form Column (Left side in RTL on Desktop) — Name Input ONLY, Zero Autocomplete for Privacy */}
        <div className="lg:col-span-5 w-full">
          <form
            onSubmit={handleSubmit}
            noValidate
            autoComplete="off"
            className="flex flex-col gap-4 lg:gap-5 rounded-[28px] bg-[#160538]/76 backdrop-blur-xl border border-white/18 p-5 sm:p-6 lg:p-7 shadow-[0_24px_65px_rgba(8,2,26,0.7)]"
          >
            {/* Single Field: Student Name Only (No suggestions list to protect student privacy) */}
            <div className="space-y-2">
              <label
                htmlFor={nameInputId}
                className="block text-[14px] lg:text-[15px] font-bold text-[#E7E3FF] pr-1"
              >
                اكتب اسمك
              </label>
              <div className="relative">
                <input
                  id={nameInputId}
                  name="student-full-name"
                  type="text"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  aria-describedby={helperId}
                  value={nameInput}
                  onChange={(e) => {
                    soundEngine.unlock();
                    setNameInput(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  onFocus={() => {
                    soundEngine.unlock();
                    soundEngine.playUiTap();
                  }}
                  placeholder="مثال: ملك صابر أو Malak Tarek"
                  className="w-full min-h-[54px] rounded-2xl bg-white/[0.08] border border-white/20 pr-11 pl-4 py-3 text-[15.5px] font-semibold text-white placeholder:text-white/40 focus:outline-none focus:border-[#00F0FF] focus:bg-white/[0.12] focus:ring-2 focus:ring-[#00F0FF]/25 transition-all"
                />
                <User
                  aria-hidden="true"
                  className="w-[18px] h-[18px] text-[#00F0FF]/80 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                />
              </div>
              <p id={helperId} className="text-[12px] text-white/60 font-medium pr-1 leading-relaxed">
                اكتب اسمك الثنائي أو الثلاثي عشان نطلعلك كورسك ورحلتك تلقائياً
              </p>
            </div>

            {/* Inline Validation / Ambiguity Message (privacy-safe, never lists other names) */}
            {errorMessage && (
              <p
                role="alert"
                className="text-xs sm:text-[13px] leading-relaxed font-bold text-[#FFE885] bg-[#FFD54F]/15 border border-[#FFD54F]/40 rounded-xl px-3.5 py-2.5 text-center"
              >
                {errorMessage}
              </p>
            )}

            {/* Glowing Primary CTA */}
            <button
              type="submit"
              onMouseEnter={() => soundEngine.playUiHover()}
              className="group relative mt-1 w-full min-h-[56px] rounded-2xl overflow-hidden bg-gradient-to-l from-[#00F0FF] via-[#3BF4FF] to-[#FFE885] text-[#19053D] font-arabic font-extrabold text-[16px] shadow-[0_10px_30px_rgba(0,240,255,0.42)] hover:brightness-105 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white transition-all cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-24 bg-white/45 blur-md animate-cta-shine"
              />
              <span className="relative z-10 inline-flex items-center justify-center gap-2 whitespace-nowrap">
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>اعرض رحلتي في 2026 ✨</span>
              </span>
            </button>
          </form>
        </div>
      </section>

      {/* Subtle Footer Note */}
      <footer className="relative z-10 text-center pb-1">
        <p className="text-[11.5px] lg:text-xs font-semibold text-white/55">
          أكثر من 4,000 طالب وطالبة في عيلة سبيشال كورس 2026
        </p>
      </footer>
    </div>
  );
}
