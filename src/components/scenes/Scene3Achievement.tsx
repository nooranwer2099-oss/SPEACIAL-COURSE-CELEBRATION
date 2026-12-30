import { useEffect } from 'react';
import { Award, Briefcase, Code2, Globe2, Megaphone, Monitor, Palette } from 'lucide-react';
import type { CelebrationStudent } from '../../types/student';
import { formatRankArabic, formatRegisterDateArabic } from '../../utils/arabic';
import { hasSpecialAchievement } from '../../utils/studentMatcher';
import { soundEngine } from '../../utils/soundEngine';

interface Scene3AchievementProps {
  student: CelebrationStudent;
}

const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'] as const;

function getCefrActiveIndex(rawLevel: string): number {
  const upper = rawLevel.trim().toUpperCase();
  if (upper.includes('C2') || upper.includes('C1')) return 4;
  if (upper.includes('B2')) return 3;
  if (upper.includes('B1')) return 2;
  if (upper.includes('A2')) return 1;
  if (upper.includes('A1')) return 0;
  return -1;
}

function GoldTrophySvg() {
  return (
    <svg
      viewBox="0 0 112 112"
      className="w-24 h-24 lg:w-32 lg:h-32 drop-shadow-[0_10px_24px_rgba(255,213,79,0.52)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="trophyGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7C2" />
          <stop offset="42%" stopColor="#FFD54F" />
          <stop offset="100%" stopColor="#D68910" />
        </linearGradient>
        <linearGradient id="trophyBase" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE885" />
          <stop offset="100%" stopColor="#B9770E" />
        </linearGradient>
      </defs>
      <path
        d="M30 28 C14 28, 14 54, 34 56"
        fill="none"
        stroke="url(#trophyGold)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M82 28 C98 28, 98 54, 78 56"
        fill="none"
        stroke="url(#trophyGold)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M28 18 H84 V44 C84 62 71 74 56 74 C41 74 28 62 28 44 Z"
        fill="url(#trophyGold)"
      />
      <path
        d="M36 24 H44 V45 C44 55 48 61 52 65 C42 63 36 54 36 44 Z"
        fill="#FFFFFF"
        opacity="0.35"
      />
      <path
        d="M56 30 L59.2 39 L68.5 39.2 L61 44.8 L63.8 53.8 L56 48.5 L48.2 53.8 L51 44.8 L43.5 39.2 L52.8 39 Z"
        fill="#3D128A"
        opacity="0.9"
      />
      <rect x="49" y="72" width="14" height="14" rx="2" fill="url(#trophyBase)" />
      <rect x="34" y="85" width="44" height="9" rx="4" fill="url(#trophyGold)" />
      <rect x="28" y="93" width="56" height="8" rx="4" fill="url(#trophyBase)" />
    </svg>
  );
}

function TrackIcon({ courseId, category }: { courseId: string; category: 'language' | 'skill' }) {
  const iconClass = 'w-11 h-11 lg:w-14 lg:h-14 text-[#00F0FF] drop-shadow-[0_0_12px_rgba(0,240,255,0.6)]';
  if (category === 'language') return <Globe2 className={iconClass} aria-hidden="true" />;
  switch (courseId) {
    case 'programming':
      return <Code2 className={iconClass} aria-hidden="true" />;
    case 'graphic-design':
      return <Palette className={iconClass} aria-hidden="true" />;
    case 'marketing':
      return <Megaphone className={iconClass} aria-hidden="true" />;
    case 'hr':
      return <Briefcase className={iconClass} aria-hidden="true" />;
    case 'icdl':
      return <Monitor className={iconClass} aria-hidden="true" />;
    default:
      return <Award className={iconClass} aria-hidden="true" />;
  }
}

export function Scene3Achievement({ student }: Scene3AchievementProps) {
  const isSpecial = hasSpecialAchievement(student);
  const rankInfo = formatRankArabic(student.rank);
  const cefrIdx = getCefrActiveIndex(student.level);
  const joinDateArabic = formatRegisterDateArabic(student.registerDate);

  const progressPct = cefrIdx >= 0 ? ((cefrIdx + 1) / CEFR_LEVELS.length) * 100 : 100;
  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressPct / 100);

  useEffect(() => {
    const id = window.setTimeout(() => {
      soundEngine.playTrophyFanfare(cefrIdx >= 0 ? cefrIdx + 1 : 0);
    }, 120);
    return () => window.clearTimeout(id);
  }, [cefrIdx]);

  if (isSpecial) {
    return (
      <div
        dir="rtl"
        className="relative z-20 flex flex-col items-center justify-center h-full w-full px-5 lg:px-10 pt-20 pb-8 text-center select-none"
      >
        <div
          className="relative z-30 mb-4 lg:mb-6 inline-flex items-center justify-center rounded-full bg-[#00F0FF]/15 border border-[#00F0FF]/50 px-5 py-1.5 shadow-[0_0_18px_rgba(0,240,255,0.25)] animate-spring-pop"
          style={{ animationDelay: '30ms' }}
        >
          <span className="font-arabic font-extrabold text-xs lg:text-sm text-[#00F0FF] tracking-wide">
            إنجازك في {student.course.ar}
          </span>
        </div>

        {/* Frosted Achievement Card — Vertical on Mobile, 2-Column Widescreen on Desktop */}
        <div
          className="relative z-20 w-full max-w-[420px] lg:max-w-3xl rounded-[28px] lg:rounded-[34px] bg-[#18063B]/82 backdrop-blur-xl border border-[#FFD54F]/45 px-5 py-5 lg:px-10 lg:py-9 shadow-[0_24px_60px_rgba(8,2,26,0.72),0_0_32px_rgba(255,213,79,0.2)] flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-4 lg:gap-8 animate-spring-pop"
          style={{ animationDelay: '100ms' }}
        >
          {/* Trophy + Rank Side */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center gap-3">
            <div className="relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute w-24 h-24 lg:w-36 lg:h-36 rounded-full bg-[#FFD54F]/25 blur-2xl"
              />
              <GoldTrophySvg />
            </div>

            {rankInfo.badge && (
              <div className="flex flex-col items-center gap-1">
                <div
                  dir="ltr"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FFE885] via-[#FFD54F] to-[#F5B027] px-6 py-1.5 shadow-[0_6px_22px_rgba(255,213,79,0.45)]"
                >
                  <span className="font-ui font-black text-2xl lg:text-3xl leading-none text-[#230854] tabular-nums">
                    {rankInfo.badge}
                  </span>
                </div>
                <h2 className="mt-1 font-arabic font-extrabold text-[22px] lg:text-[28px] text-white text-3d-arabic">
                  {rankInfo.label}
                </h2>
              </div>
            )}
          </div>

          {/* CEFR Progress + Achievement Note Side */}
          <div className="lg:col-span-7 w-full flex flex-col items-center lg:items-stretch gap-3.5 lg:gap-4 lg:border-r lg:border-white/12 lg:pr-8">
            {student.level && (
              <div className="w-full flex flex-col items-center gap-3 pt-0.5">
                {cefrIdx >= 0 ? (
                  <>
                    <div className="flex items-center justify-center lg:justify-start gap-4 w-full">
                      <div className="relative w-[76px] h-[76px] lg:w-[88px] lg:h-[88px] flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 84 84" className="w-full h-full -rotate-90" aria-hidden="true">
                          <circle
                            cx="42"
                            cy="42"
                            r={ringRadius}
                            fill="none"
                            stroke="rgba(255,255,255,0.14)"
                            strokeWidth="7"
                          />
                          <circle
                            cx="42"
                            cy="42"
                            r={ringRadius}
                            fill="none"
                            stroke="#00F0FF"
                            strokeWidth="7"
                            strokeLinecap="round"
                            strokeDasharray={ringCircumference}
                            strokeDashoffset={ringOffset}
                            className="transition-all duration-1000 ease-out"
                          />
                        </svg>
                        <span
                          dir="ltr"
                          className="absolute font-ui font-black text-xl lg:text-2xl text-white"
                        >
                          {student.level.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-xs lg:text-sm font-bold text-[#00F0FF]">مستوى الإتقان</p>
                        <p className="font-arabic font-extrabold text-[17px] lg:text-[22px] text-white">
                          وصلت لمستوى {student.level.toUpperCase()}
                        </p>
                      </div>
                    </div>

                    {/* Sequential CEFR Level Ladder */}
                    <div
                      dir="ltr"
                      className="w-full grid grid-cols-5 gap-1.5 lg:gap-2 pt-1"
                      aria-label={`مستوى اللغة ${student.level}`}
                    >
                      {CEFR_LEVELS.map((lvl, idx) => {
                        const reached = idx <= cefrIdx;
                        const isCurrent = idx === cefrIdx;
                        return (
                          <div
                            key={lvl}
                            className={`rounded-xl py-2 lg:py-2.5 text-center font-ui font-black text-xs lg:text-sm transition-all animate-spring-pop ${
                              isCurrent
                                ? 'bg-[#00F0FF] text-[#19053D] shadow-[0_0_18px_rgba(0,240,255,0.65)] scale-105'
                                : reached
                                  ? 'bg-[#00F0FF]/25 text-[#B5FBFF] border border-[#00F0FF]/55'
                                  : 'bg-white/[0.06] text-white/35 border border-white/10'
                            }`}
                            style={{
                              animationDuration: '0.42s',
                              animationDelay: `${140 + idx * 90}ms`,
                            }}
                          >
                            {lvl}
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <div className="rounded-2xl bg-[#00F0FF]/15 border border-[#00F0FF]/45 px-5 py-2.5">
                    <span className="font-arabic font-extrabold text-base text-[#00F0FF]">
                      المستوى: {student.level}
                    </span>
                  </div>
                )}
              </div>
            )}

            {student.achievement && (
              <p className="mt-0.5 text-[13.5px] lg:text-[15px] leading-relaxed font-bold text-[#FFE885] bg-[#FFD54F]/12 border border-[#FFD54F]/30 rounded-2xl px-4 py-2.5 w-full text-center lg:text-right">
                {student.achievement}
              </p>
            )}

            <div className="w-full pt-2 border-t border-white/10 flex items-center justify-center lg:justify-start gap-2 text-xs lg:text-sm font-bold text-[#E7E3FF]/80">
              <span>تراك {student.course.ar}</span>
              <span aria-hidden="true">•</span>
              <span dir="ltr" className="font-ui font-bold text-[#00F0FF]">
                {student.course.en} Track
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Standard Student Variant: Rich Track & 2026 Journey Card (Vertical on Mobile, 2-Column on Desktop)
  return (
    <div
      dir="rtl"
      className="relative z-20 flex flex-col items-center justify-center h-full w-full px-5 lg:px-10 pt-20 pb-8 text-center select-none"
    >
      <div
        className="relative z-30 mb-4 lg:mb-6 inline-flex items-center gap-2 rounded-full bg-[#00F0FF]/15 border border-[#00F0FF]/55 px-5 py-1.5 shadow-[0_0_22px_rgba(0,240,255,0.3)] animate-spring-pop"
        style={{ animationDelay: '60ms' }}
      >
        <span className="font-arabic font-extrabold text-xs lg:text-sm text-[#00F0FF]">
          إنجاز حقيقي في 2026
        </span>
      </div>

      {/* Journey Card */}
      <div
        className="relative z-20 w-full max-w-[420px] lg:max-w-3xl rounded-[28px] lg:rounded-[34px] bg-[#18063B]/82 backdrop-blur-xl border border-[#00F0FF]/40 p-6 lg:px-10 lg:py-9 shadow-[0_24px_60px_rgba(8,2,26,0.72),0_0_30px_rgba(0,240,255,0.18)] flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-5 lg:gap-8 animate-spring-pop"
        style={{ animationDelay: '160ms' }}
      >
        {/* Emblem & Track Title */}
        <div className="lg:col-span-5 flex flex-col items-center gap-4">
          <div className="relative flex items-center justify-center w-24 h-24 lg:w-32 lg:h-32 rounded-3xl bg-gradient-to-br from-[#3D128A] to-[#1B0642] border-2 border-[#00F0FF]/70 shadow-[0_0_30px_rgba(0,240,255,0.38)]">
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-3xl bg-[#00F0FF]/15 blur-xl"
            />
            <TrackIcon courseId={student.course.id} category={student.course.category} />
          </div>

          <div className="space-y-1.5">
            <h2 className="font-arabic font-extrabold text-[24px] lg:text-[30px] leading-snug text-white text-3d-arabic">
              {student.course.id === 'special-course'
                ? 'عيلة سبيشال كورس'
                : `تراك ${student.course.ar}`}
            </h2>
            <p
              dir="ltr"
              className="font-ui font-black text-sm lg:text-base tracking-[0.14em] uppercase text-[#00F0FF]"
            >
              {student.course.id === 'special-course'
                ? 'Special Course Family'
                : `${student.course.en} Track`}
            </p>
          </div>
        </div>

        {/* Join Date Milestone & Encouragement */}
        <div className="lg:col-span-7 flex flex-col gap-4 lg:border-r lg:border-white/12 lg:pr-8 lg:text-right">
          <div className="w-full rounded-2xl bg-white/[0.06] border border-white/12 px-5 py-4 lg:py-5 space-y-1.5">
            <p className="text-xs lg:text-sm font-bold text-[#FFE885]">بداية رحلتك معانا</p>
            <p className="font-arabic font-extrabold text-[15.5px] lg:text-[20px] leading-relaxed text-white">
              معانا في عيلة سبيشال كورس من {joinDateArabic}
            </p>
          </div>

          <p className="text-[13.5px] lg:text-[16px] font-bold text-[#E7E3FF]/85 leading-relaxed">
            كل خطوة أخدتها في 2026 قربتك أكتر من هدفك.. وإحنا فخورين باستمرارك!
          </p>
        </div>
      </div>
    </div>
  );
}
