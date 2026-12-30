import type { ReactNode } from 'react';

interface PhoneFrameProps {
  children: ReactNode;
}

/**
 * Dynamic Responsive Stage:
 * - On Mobile / vertical viewports (< 1024px): Full-bleed vertical 9:16 mobile experience.
 * - On Desktop / landscape computers (>= 1024px): Full-bleed widescreen landscape experience.
 */
export function PhoneFrame({ children }: PhoneFrameProps) {
  return (
    <div className="relative min-h-[100dvh] h-[100dvh] w-full bg-[#0D0322] overflow-hidden">
      <main className="relative w-full h-full overflow-hidden bg-royal-stage">
        {children}
      </main>
    </div>
  );
}
