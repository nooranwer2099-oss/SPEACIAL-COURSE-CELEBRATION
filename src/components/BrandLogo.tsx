import { useState } from 'react';
import { APP_CONFIG } from '../config';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'responsive';
  className?: string;
}

/**
 * Displays the official Special Course logo inside a crisp white rounded pill
 * container (`bg-white/95 px-5 py-2 rounded-full shadow-lg`) for 100% contrast
 * against the deep royal purple background, with an automatic typographic
 * fallback if the Google Drive image fails to load.
 */
export function BrandLogo({ size = 'md', className = '' }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const heightClass =
    size === 'sm' ? 'h-7' : size === 'responsive' ? 'h-7 lg:h-9' : 'h-9';
  const paddingClass =
    size === 'sm'
      ? 'px-4 py-1.5'
      : size === 'responsive'
        ? 'px-3.5 py-1.5 lg:px-5 lg:py-2'
        : 'px-5 py-2';

  return (
    <div
      className={`inline-flex items-center justify-center bg-white/95 ${paddingClass} rounded-full shadow-lg shadow-black/35 border border-white/80 shrink-0 ${className}`}
    >
      {!imgFailed ? (
        <img
          src={APP_CONFIG.LOGO_URL}
          alt="شعار سبيشال كورس — Special Course"
          referrerPolicy="no-referrer"
          decoding="async"
          fetchPriority="high"
          onError={() => setImgFailed(true)}
          className={`${heightClass} w-auto max-w-[165px] object-contain select-none`}
        />
      ) : (
        <span
          dir="ltr"
          className="font-ui font-black tracking-tight text-[#2D0E66] text-sm sm:text-base whitespace-nowrap select-none flex items-center gap-1.5"
        >
          <span>SPECIAL</span>
          <span className="text-[#6C24D9]">COURSE</span>
        </span>
      )}
    </div>
  );
}
