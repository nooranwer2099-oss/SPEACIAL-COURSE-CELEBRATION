import { lazy, Suspense, useEffect, useState } from 'react';
import { LoginScreen } from './components/LoginScreen';
import { PhoneFrame } from './components/PhoneFrame';
import { FALLBACK_STUDENTS } from './data/fallbackStudents';
import type { CelebrationStudent, SceneIndex, StudentRecord } from './types/student';
import { loadStudentDatabase, readCachedStudents } from './utils/csvParser';
import { resolveCelebrationStudent } from './utils/studentMatcher';
import { soundEngine } from './utils/soundEngine';

const loadCelebrationPlayer = () =>
  import('./components/CelebrationPlayer').then((m) => ({ default: m.CelebrationPlayer }));

const CelebrationPlayer = lazy(loadCelebrationPlayer);

function getInitialQueryState(): {
  student: CelebrationStudent | null;
  scene: SceneIndex;
} {
  if (typeof window === 'undefined') {
    return { student: null, scene: 0 };
  }
  const params = new URLSearchParams(window.location.search);
  const autostart = params.get('autostart') === '1';
  if (!autostart) {
    return { student: null, scene: 0 };
  }

  const demoMode = params.get('demo');
  const rawScene = Number(params.get('scene') || '1');
  const clampedScene = Math.max(1, Math.min(5, Number.isFinite(rawScene) ? rawScene : 1)) - 1;

  const student =
    demoMode === 'standard'
      ? resolveCelebrationStudent('عمر محمود', FALLBACK_STUDENTS, 'programming')
      : resolveCelebrationStudent('ملك طارق', FALLBACK_STUDENTS, 'english');

  return {
    student,
    scene: clampedScene as SceneIndex,
  };
}

export default function App() {
  const initialState = getInitialQueryState();
  const [students, setStudents] = useState<StudentRecord[]>(
    () => readCachedStudents()?.students ?? FALLBACK_STUDENTS
  );
  const [activeStudent, setActiveStudent] = useState<CelebrationStudent | null>(
    initialState.student
  );
  const [initialScene, setInitialScene] = useState<SceneIndex>(initialState.scene);

  // Unlock Web Audio context smoothly on first user interaction
  useEffect(() => {
    const unlock = () => soundEngine.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Load live Google Sheets CSV in the background; seamlessly upgrades from cache/fallback
  useEffect(() => {
    let active = true;
    loadStudentDatabase().then(({ students: loaded }) => {
      if (active && loaded.length > 0) {
        setStudents(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Prefetch CelebrationPlayer chunk during browser idle time so login -> celebration is instant
  useEffect(() => {
    if (activeStudent) return;
    if (typeof window === 'undefined') return;
    const idleApi = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (idleApi.requestIdleCallback) {
      const id = idleApi.requestIdleCallback(() => {
        void loadCelebrationPlayer();
      }, { timeout: 1200 });
      return () => idleApi.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => {
      void loadCelebrationPlayer();
    }, 650);
    return () => window.clearTimeout(timer);
  }, [activeStudent]);

  const handleStartCelebration = (resolved: CelebrationStudent) => {
    setInitialScene(0);
    setActiveStudent(resolved);
  };

  const handleExit = () => {
    setActiveStudent(null);
    setInitialScene(0);
  };

  return (
    <PhoneFrame>
      {/* Preload Pixelify Sans on initial mount so Scene 2 renders with zero font-swap delay */}
      <span
        aria-hidden="true"
        className="font-pixel font-bold opacity-0 pointer-events-none select-none absolute -z-50 text-[1px]"
      >
        SPECIAL COURSE 2026
      </span>
      {activeStudent ? (
        <Suspense
          fallback={
            <div className="w-full h-full bg-royal-stage flex items-center justify-center">
              <div className="w-9 h-9 rounded-full border-2 border-[#00F0FF]/30 border-t-[#00F0FF] animate-spin" />
            </div>
          }
        >
          <CelebrationPlayer
            student={activeStudent}
            initialScene={initialScene}
            onExit={handleExit}
          />
        </Suspense>
      ) : (
        <LoginScreen
          students={students}
          onStartCelebration={handleStartCelebration}
        />
      )}
    </PhoneFrame>
  );
}
