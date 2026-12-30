import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileText,
  Loader2,
  Share2,
  Smartphone,
  Square,
  X,
} from 'lucide-react';
import type { CelebrationStudent } from '../types/student';
import {
  buildSocialCaption,
  copySnapshotCardToClipboard,
  copyTextToClipboard,
  downloadSnapshotCard,
  renderSnapshotCardCanvas,
  shareSnapshotCardNative,
  SNAPSHOT_THEMES,
  type SnapshotFormat,
  type SnapshotThemeId,
} from '../utils/snapshotCard';
import { soundEngine } from '../utils/soundEngine';

interface ShareCardModalProps {
  student: CelebrationStudent;
  isOpen: boolean;
  onClose: () => void;
}

const THEME_LIST = Object.values(SNAPSHOT_THEMES);

export function ShareCardModal({ student, isOpen, onClose }: ShareCardModalProps) {
  const [format, setFormat] = useState<SnapshotFormat>('story');
  const [theme, setTheme] = useState<SnapshotThemeId>('royal');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [downloadState, setDownloadState] = useState<'idle' | 'done'>('idle');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'unsupported'>('idle');
  const [captionState, setCaptionState] = useState<'idle' | 'copied'>('idle');
  const [shareState, setShareState] = useState<'idle' | 'shared' | 'unsupported'>('idle');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const canNativeShare = useMemo(
    () => typeof navigator !== 'undefined' && typeof navigator.share === 'function',
    []
  );

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setIsRendering(true);

    renderSnapshotCardCanvas(student, { format, theme }).then((canvas) => {
      if (!active) return;
      canvasRef.current = canvas;
      try {
        setPreviewUrl(canvas.toDataURL('image/png'));
      } catch {
        setPreviewUrl('');
      }
      setIsRendering(false);
    });

    return () => {
      active = false;
    };
  }, [isOpen, student, format, theme]);

  useEffect(() => {
    if (!isOpen) return;
    setDownloadState('idle');
    setCopyState('idle');
    setCaptionState('idle');
    setShareState('idle');

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelectFormat = (next: SnapshotFormat) => {
    if (next === format) return;
    soundEngine.unlock();
    soundEngine.playToggleSwitch(next === 'story');
    setFormat(next);
  };

  const handleSelectTheme = (next: SnapshotThemeId) => {
    if (next === theme) return;
    soundEngine.unlock();
    soundEngine.playToggleSwitch(true);
    setTheme(next);
  };

  const handleDownload = async () => {
    if (!canvasRef.current) return;
    soundEngine.unlock();
    soundEngine.playCameraShutter();
    const ok = await downloadSnapshotCard(canvasRef.current, student, format);
    if (ok) {
      soundEngine.playMagicChime(0.85, 0.14);
      setDownloadState('done');
      window.setTimeout(() => setDownloadState('idle'), 2600);
    }
  };

  const handleCopyImage = async () => {
    if (!canvasRef.current) return;
    soundEngine.unlock();
    soundEngine.playCameraShutter();
    const result = await copySnapshotCardToClipboard(canvasRef.current);
    if (result === 'copied') {
      soundEngine.playMagicChime(0.85, 0.14);
    }
    setCopyState(result);
    window.setTimeout(() => setCopyState('idle'), 3000);
  };

  const handleCopyCaption = async () => {
    soundEngine.unlock();
    soundEngine.playUiTap();
    const caption = buildSocialCaption(student);
    const ok = await copyTextToClipboard(caption);
    if (ok) {
      soundEngine.playMagicChime(0.75, 0.08);
      setCaptionState('copied');
      window.setTimeout(() => setCaptionState('idle'), 2600);
    }
  };

  const handleNativeShare = async () => {
    if (!canvasRef.current) return;
    soundEngine.unlock();
    soundEngine.playCameraShutter();
    const res = await shareSnapshotCardNative(canvasRef.current, student, format);
    if (res === 'shared') {
      soundEngine.playMagicChime(0.85, 0.12);
      setShareState('shared');
      window.setTimeout(() => setShareState('idle'), 2600);
    } else if (res === 'unsupported') {
      setShareState('unsupported');
      window.setTimeout(() => setShareState('idle'), 3000);
    }
  };

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="مولّد كارت مشاركة رحلتك في 2026"
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) {
          soundEngine.playUiTap();
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090218]/88 backdrop-blur-lg p-3.5 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative my-auto w-full max-w-[440px] lg:max-w-[840px] rounded-[28px] lg:rounded-[32px] bg-gradient-to-b from-[#230954] to-[#12042D] border border-[#00F0FF]/35 shadow-[0_28px_85px_rgba(0,0,0,0.85),0_0_40px_rgba(0,240,255,0.18)] p-5 sm:p-6 lg:p-8 animate-spring-pop"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playUiTap();
            onClose();
          }}
          aria-label="إغلاق نافذة المشاركة"
          className="absolute top-4 left-4 min-h-[42px] min-w-[42px] rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] transition-colors cursor-pointer z-10"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Responsive Studio Grid: Stacked on Mobile, Side-by-Side on Desktop */}
        <div className="flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-5 lg:gap-8">
          {/* Live High-Res Snapshot Preview Column */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center gap-2.5 pt-2 lg:pt-0">
            <div
              className={`relative overflow-hidden rounded-[22px] border-2 border-[#FFD54F]/55 bg-[#1B0642] shadow-[0_20px_50px_rgba(0,0,0,0.68)] transition-all duration-300 ${
                format === 'square'
                  ? 'w-[240px] sm:w-[270px] lg:w-full lg:max-w-[310px] aspect-square'
                  : 'w-[196px] sm:w-[225px] lg:w-full lg:max-w-[265px] aspect-[9/16]'
              }`}
            >
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={`كارت احتفال ${student.displayNameAr} في 2026`}
                  className={`w-full h-full object-cover select-none transition-opacity duration-200 ${
                    isRendering ? 'opacity-60' : 'opacity-100'
                  }`}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-[#E7E3FF]/80">
                  <Loader2 className="w-7 h-7 animate-spin text-[#00F0FF]" aria-hidden="true" />
                  <span className="text-xs font-bold">جاري تجهيز كارت 2026...</span>
                </div>
              )}

              {isRendering && previewUrl && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#090218]/40 backdrop-blur-[2px]">
                  <Loader2 className="w-6 h-6 animate-spin text-[#00F0FF]" aria-hidden="true" />
                </div>
              )}
            </div>

            <p dir="ltr" className="text-[11px] font-ui font-bold tracking-wider text-white/55 tabular-nums">
              {format === 'square' ? '1080 × 1080 px · Feed Post' : '1080 × 1920 px · Stories'}
            </p>
          </div>

          {/* Controls & Share Actions Column */}
          <div className="lg:col-span-7 flex flex-col justify-center gap-4 text-center lg:text-right">
            <div className="space-y-1.5">
              <p className="text-xs font-extrabold tracking-wide text-[#00F0FF]">
                جاهز للمشاركة على إنستجرام وواتساب وفيسبوك
              </p>
              <h2
                className="font-arabic font-extrabold text-xl sm:text-2xl text-white leading-snug"
                style={{ textWrap: 'balance' }}
              >
                كارت رحلتك في 2026 مع سبيشال كورس
              </h2>
              <p className="text-xs sm:text-[13.5px] font-semibold text-[#E7E3FF]/78 leading-relaxed">
                اختار المقاس والألوان اللي تعجبك، وحمّل الصورة أو انسخها فوراً بجودة عالية.
              </p>
            </div>

            {/* Customization Controls: Full-width rows so Arabic labels never truncate */}
            <div className="flex flex-col gap-3 pt-0.5">
              {/* Format Segmented Control */}
              <div className="space-y-1.5 text-right">
                <span className="block text-[11.5px] font-bold text-white/70 pr-0.5">
                  مقاس الكارت
                </span>
                <div
                  role="group"
                  aria-label="اختيار مقاس الكارت"
                  className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-black/30 border border-white/12"
                >
                  <button
                    type="button"
                    aria-pressed={format === 'story'}
                    onClick={() => handleSelectFormat('story')}
                    className={`min-h-[40px] px-3 rounded-xl text-xs font-arabic font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                      format === 'story'
                        ? 'bg-[#00F0FF] text-[#170438] shadow-[0_4px_14px_rgba(0,240,255,0.35)]'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>ستوري 9:16</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={format === 'square'}
                    onClick={() => handleSelectFormat('square')}
                    className={`min-h-[40px] px-3 rounded-xl text-xs font-arabic font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                      format === 'square'
                        ? 'bg-[#00F0FF] text-[#170438] shadow-[0_4px_14px_rgba(0,240,255,0.35)]'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <Square className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>بوست مربع 1:1</span>
                  </button>
                </div>
              </div>

              {/* Theme Swatch Selector */}
              <div className="space-y-1.5 text-right">
                <span className="block text-[11.5px] font-bold text-white/70 pr-0.5">
                  تصميم الألوان
                </span>
                <div
                  role="group"
                  aria-label="اختيار تصميم ألوان الكارت"
                  className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-black/30 border border-white/12"
                >
                  {THEME_LIST.map((t) => {
                    const active = theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleSelectTheme(t.id)}
                        className={`min-h-[40px] px-2.5 rounded-xl text-xs font-arabic font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-white/16 text-white ring-1 ring-[#00F0FF]/80'
                            : 'text-white/75 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="w-3 h-3 rounded-full shrink-0 border border-white/50"
                          style={{
                            background: `linear-gradient(135deg, ${t.swatchFrom}, ${t.swatchTo})`,
                          }}
                        />
                        <span>{t.labelAr.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Primary & Secondary Share Actions */}
            <div className="flex flex-col gap-2.5 pt-1">
              {/* Primary: Download High-Res PNG */}
              <button
                type="button"
                disabled={isRendering || !previewUrl}
                onMouseEnter={() => soundEngine.playUiHover()}
                onClick={handleDownload}
                className="w-full min-h-[52px] rounded-2xl bg-gradient-to-l from-[#00F0FF] via-[#3BF4FF] to-[#FFE885] text-[#19053D] font-arabic font-extrabold text-[15px] flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(0,240,255,0.35)] hover:brightness-105 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white transition-all cursor-pointer whitespace-nowrap"
              >
                {downloadState === 'done' ? (
                  <>
                    <Check className="w-5 h-5" aria-hidden="true" />
                    <span>تم تحميل الصورة بنجاح!</span>
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5" aria-hidden="true" />
                    <span>تحميل الصورة (PNG)</span>
                  </>
                )}
              </button>

              {/* Secondary Row: Copy Image + Copy Ready Social Caption */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={isRendering || !previewUrl}
                  onMouseEnter={() => soundEngine.playUiHover()}
                  onClick={handleCopyImage}
                  className="min-h-[46px] px-4 rounded-2xl bg-white/10 hover:bg-white/18 border border-[#FFD54F]/55 text-[#FFE885] font-arabic font-extrabold text-[13.5px] flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD54F] transition-all cursor-pointer whitespace-nowrap"
                >
                  {copyState === 'copied' ? (
                    <>
                      <Check className="w-4 h-4 text-[#00F0FF]" aria-hidden="true" />
                      <span className="text-[#00F0FF]">تم نسخ الصورة!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>نسخ الصورة</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onMouseEnter={() => soundEngine.playUiHover()}
                  onClick={handleCopyCaption}
                  className="min-h-[46px] px-4 rounded-2xl bg-white/8 hover:bg-white/15 border border-white/22 text-white font-arabic font-bold text-[13.5px] flex items-center justify-center gap-2 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] transition-all cursor-pointer whitespace-nowrap"
                >
                  {captionState === 'copied' ? (
                    <>
                      <Check className="w-4 h-4 text-[#00F0FF]" aria-hidden="true" />
                      <span className="text-[#00F0FF]">تم نسخ النص!</span>
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4 shrink-0 text-[#00F0FF]" aria-hidden="true" />
                      <span>نسخ نص المشاركة</span>
                    </>
                  )}
                </button>
              </div>

              {/* Optional Native Share Action (Mobile Browsers / Supported Web Share API) */}
              {canNativeShare && (
                <button
                  type="button"
                  disabled={isRendering || !previewUrl}
                  onClick={handleNativeShare}
                  className="w-full min-h-[44px] rounded-2xl bg-[#00F0FF]/12 hover:bg-[#00F0FF]/20 border border-[#00F0FF]/40 text-[#B5FBFF] font-arabic font-bold text-[13.5px] flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] transition-all cursor-pointer whitespace-nowrap"
                >
                  <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {shareState === 'shared'
                      ? 'تمت المشاركة بنجاح!'
                      : 'مشاركة مباشرة عبر تطبيقات جهازك'}
                  </span>
                </button>
              )}

              {(copyState === 'unsupported' || shareState === 'unsupported') && (
                <p
                  role="status"
                  className="text-xs font-bold text-[#FFE885] bg-[#FFD54F]/15 border border-[#FFD54F]/35 rounded-xl px-3 py-2 text-center"
                >
                  المتصفح مش بيدعم النسخ أو المشاركة المباشرة للصور — استخدم زر تحميل الصورة فوق وهتتحفظ عندك فوراً
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
