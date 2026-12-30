import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Pause, Play, X } from 'lucide-react';
import { APP_CONFIG } from '../config';
import type { CelebrationStudent, SceneIndex } from '../types/student';
import { soundEngine } from '../utils/soundEngine';
import { FxCanvas } from './FxCanvas';
import { SoundToggleButton } from './SoundToggleButton';
import { Scene1Opener } from './scenes/Scene1Opener';
import { Scene2NameReveal } from './scenes/Scene2NameReveal';
import { Scene3Achievement } from './scenes/Scene3Achievement';
import { Scene4GiftCard } from './scenes/Scene4GiftCard';
import { Scene5Outro } from './scenes/Scene5Outro';

const loadShareCardModal = () =>
  import('./ShareCardModal').then((m) => ({ default: m.ShareCardModal }));

const ShareCardModal = lazy(loadShareCardModal);

interface CelebrationPlayerProps {
  student: CelebrationStudent;
  initialScene?: SceneIndex;
  onExit: () => void;
}

const TOTAL_SCENES = 5;

export function CelebrationPlayer({
  student,
  initialScene = 0,
  onExit,
}: CelebrationPlayerProps) {
  const [sceneIndex, setSceneIndex] = useState<SceneIndex>(initialScene);
  const [isPaused, setIsPaused] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [replayNonce, setReplayNonce] = useState(0);

  const elapsedMsRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const prevSceneRef = useRef<SceneIndex>(initialScene);

  const effectivelyPaused = isPaused || isShareOpen;

  // Play pure-tone melodic transition glide whenever scene changes
  useEffect(() => {
    if (prevSceneRef.current !== sceneIndex) {
      const dir = sceneIndex > prevSceneRef.current ? 'next' : 'prev';
      soundEngine.playWhoosh(dir);
      prevSceneRef.current = sceneIndex;
    }
  }, [sceneIndex]);

  // Warm-cache Scene 5 outro artwork and ShareCardModal chunk so finale & card studio open instantly
  useEffect(() => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';
    img.src = APP_CONFIG.OUTRO_GRAPHIC_URL;
  }, []);

  useEffect(() => {
    if (sceneIndex >= 3) {
      void loadShareCardModal();
    }
  }, [sceneIndex]);

  const goToScene = useCallback((nextIdx: number) => {
    soundEngine.unlock();
    const clamped = Math.max(0, Math.min(TOTAL_SCENES - 1, nextIdx)) as SceneIndex;
    elapsedMsRef.current = 0;
    lastFrameRef.current = null;
    setProgress(clamped === 4 ? 1 : 0);
    setSceneIndex(clamped);
    setIsPaused(false);
  }, []);

  const handleNext = useCallback(() => {
    if (sceneIndex < TOTAL_SCENES - 1) {
      goToScene(sceneIndex + 1);
    }
  }, [sceneIndex, goToScene]);

  const handlePrev = useCallback(() => {
    if (sceneIndex > 0) {
      goToScene(sceneIndex - 1);
    } else {
      soundEngine.unlock();
      soundEngine.playWhoosh('prev');
      elapsedMsRef.current = 0;
      setProgress(0);
      setReplayNonce((n) => n + 1);
    }
  }, [sceneIndex, goToScene]);

  const handleReplay = useCallback(() => {
    elapsedMsRef.current = 0;
    lastFrameRef.current = null;
    setProgress(0);
    setIsPaused(false);
    setSceneIndex(0);
    setReplayNonce((n) => n + 1);
  }, []);

  const handleOpenShareCard = useCallback(() => {
    soundEngine.unlock();
    setIsShareOpen(true);
  }, []);

  // Auto-advance timer driven smoothly by requestAnimationFrame
  useEffect(() => {
    const duration = APP_CONFIG.SCENE_DURATIONS_MS[sceneIndex];
    if (duration === null) {
      setProgress(1);
      return;
    }

    if (effectivelyPaused) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const delta = Math.min(now - lastFrameRef.current, 100);
      lastFrameRef.current = now;
      elapsedMsRef.current += delta;

      const ratio = Math.min(1, elapsedMsRef.current / duration);
      setProgress(ratio);

      if (elapsedMsRef.current >= duration) {
        elapsedMsRef.current = 0;
        lastFrameRef.current = null;
        setProgress(0);
        setSceneIndex((prev) =>
          prev < TOTAL_SCENES - 1 ? ((prev + 1) as SceneIndex) : prev
        );
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [sceneIndex, effectivelyPaused, replayNonce]);

  // Keyboard navigation (disabled when Share Modal is open)
  useEffect(() => {
    if (isShareOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        soundEngine.unlock();
        soundEngine.playUiTap();
        setIsPaused((p) => !p);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        soundEngine.stopAmbience();
        onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, onExit, isShareOpen]);

  const stageBgClass = sceneIndex === 3 ? 'bg-gift-stage' : 'bg-royal-stage';

  return (
    <div
      data-testid="celebration-player"
      data-scene={sceneIndex + 1}
      data-paused={String(effectivelyPaused)}
      className={`relative w-full h-full overflow-hidden ${stageBgClass} transition-colors duration-500`}
    >
      {/* Back Canvas FX Layer (Fireworks, Stars, Background Confetti) */}
      <FxCanvas
        key={`back-${sceneIndex}-${replayNonce}`}
        sceneIndex={sceneIndex}
        layer="back"
        paused={effectivelyPaused}
      />

      {/* Top Stories Progress Bar + Controls (constrained cleanly on widescreen desktop) */}
      <header className="absolute top-0 inset-x-0 z-40 px-3.5 pt-3.5 pb-2 lg:px-8 lg:pt-5 bg-gradient-to-b from-[#0E0324]/80 via-[#0E0324]/35 to-transparent">
        <div className="w-full max-w-4xl mx-auto">
          {/* 5-Segment Progress Bar */}
          <div
            dir="ltr"
            role="progressbar"
            aria-label="تقدم مشاهد الاحتفال"
            aria-valuemin={1}
            aria-valuemax={TOTAL_SCENES}
            aria-valuenow={sceneIndex + 1}
            className="grid grid-cols-5 gap-1.5 lg:gap-2.5 mb-2.5"
          >
            {Array.from({ length: TOTAL_SCENES }).map((_, idx) => {
              const fillPct =
                idx < sceneIndex ? 100 : idx === sceneIndex ? Math.round(progress * 100) : 0;
              return (
                <button
                  key={`seg-${idx}`}
                  type="button"
                  aria-label={`الانتقال إلى المشهد ${idx + 1}`}
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playUiTap();
                    goToScene(idx);
                  }}
                  className="h-[18px] flex items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] rounded"
                >
                  <span className="block w-full h-[3.5px] lg:h-[4px] rounded-full bg-white/25 overflow-hidden">
                    <span
                      className="block h-full rounded-full bg-gradient-to-r from-[#00F0FF] to-[#FFE885]"
                      style={{ width: `${fillPct}%` }}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Control Bar: Pause/Play + Sound + Share Snapshot Card + Close */}
          <div dir="ltr" className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onMouseEnter={() => soundEngine.playUiHover()}
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playToggleSwitch(isPaused);
                  setIsPaused((p) => !p);
                }}
                aria-label={isPaused ? 'تشغيل العرض' : 'إيقاف العرض مؤقتاً'}
                className="min-h-[40px] min-w-[40px] rounded-full bg-black/35 hover:bg-black/55 border border-white/20 text-white flex items-center justify-center backdrop-blur-md active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] transition-all cursor-pointer"
              >
                {isPaused ? (
                  <Play className="w-4 h-4 fill-white ml-0.5" aria-hidden="true" />
                ) : (
                  <Pause className="w-4 h-4 fill-white" aria-hidden="true" />
                )}
              </button>

              <SoundToggleButton variant="compact" />

              <span className="font-ui font-bold text-[11px] lg:text-xs tracking-wider text-white/75 tabular-nums px-1">
                {sceneIndex + 1} / {TOTAL_SCENES}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Quick Share / Snapshot Card Button */}
              <button
                type="button"
                onMouseEnter={() => {
                  soundEngine.playUiHover();
                  void loadShareCardModal();
                }}
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playCameraShutter();
                  handleOpenShareCard();
                }}
                aria-label="حفظ أو مشاركة كارت 2026"
                title="حفظ أو مشاركة كارت 2026"
                className="min-h-[40px] px-3.5 rounded-full bg-[#00F0FF]/18 hover:bg-[#00F0FF]/30 border border-[#00F0FF]/55 text-[#B5FBFF] flex items-center justify-center gap-1.5 backdrop-blur-md active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] transition-all cursor-pointer whitespace-nowrap"
              >
                <Camera className="w-4 h-4 text-[#00F0FF] shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline font-arabic font-bold text-xs text-white">
                  مشاركة الكارت
                </span>
              </button>

              <button
                type="button"
                onMouseEnter={() => soundEngine.playUiHover()}
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playUiTap();
                  onExit();
                }}
                aria-label="العودة لشاشة الدخول"
                className="min-h-[40px] min-w-[40px] rounded-full bg-black/35 hover:bg-black/55 border border-white/20 text-white flex items-center justify-center backdrop-blur-md active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] transition-all cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Tap-Left / Tap-Right Navigation Zones */}
      <div
        dir="ltr"
        className="absolute inset-0 z-20 grid grid-cols-2 pt-20"
      >
        <button
          type="button"
          onClick={handlePrev}
          aria-label="المشهد السابق"
          className="h-full w-full bg-transparent focus-visible:outline-none focus-visible:bg-white/5 cursor-pointer"
        >
          <span className="sr-only">المشهد السابق</span>
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="المشهد التالي"
          disabled={sceneIndex === TOTAL_SCENES - 1}
          className="h-full w-full bg-transparent focus-visible:outline-none focus-visible:bg-white/5 cursor-pointer disabled:cursor-default"
        >
          <span className="sr-only">المشهد التالي</span>
        </button>
      </div>

      {/* Active Scene Content Layer */}
      <div
        key={`scene-${sceneIndex}-${replayNonce}`}
        className={`relative z-25 w-full h-full pointer-events-none ${
          effectivelyPaused ? 'story-paused' : ''
        }`}
      >
        {sceneIndex === 0 && <Scene1Opener />}
        {sceneIndex === 1 && <Scene2NameReveal student={student} />}
        {sceneIndex === 2 && <Scene3Achievement student={student} />}
        {sceneIndex === 3 && (
          <Scene4GiftCard
            student={student}
            onPauseForAction={() => setIsPaused(true)}
          />
        )}
        {sceneIndex === 4 && (
          <Scene5Outro
            student={student}
            onReplay={handleReplay}
            onChangeName={() => {
              soundEngine.stopAmbience();
              onExit();
            }}
            onOpenShareCard={handleOpenShareCard}
          />
        )}
      </div>

      {/* Front Canvas FX Layer (3D Curling Gold Ribbons & Foreground Parallax Confetti) */}
      <FxCanvas
        key={`front-${sceneIndex}-${replayNonce}`}
        sceneIndex={sceneIndex}
        layer="front"
        paused={effectivelyPaused}
      />

      {/* Social-Shareable 2026 Snapshot Card Modal (Lazy-Loaded) */}
      {isShareOpen && (
        <Suspense fallback={null}>
          <ShareCardModal
            student={student}
            isOpen={isShareOpen}
            onClose={() => setIsShareOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
