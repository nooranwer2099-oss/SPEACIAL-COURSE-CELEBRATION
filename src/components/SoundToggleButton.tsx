import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface SoundToggleButtonProps {
  /** 'header' renders a full labeled toggle switch; 'compact' keeps label concise for player bar */
  variant?: 'header' | 'compact';
  className?: string;
}

export function SoundToggleButton({
  variant = 'header',
  className = '',
}: SoundToggleButtonProps) {
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());

  useEffect(() => {
    return soundEngine.subscribe(setMuted);
  }, []);

  const enabled = !muted;

  const handleToggle = () => {
    soundEngine.toggleMute();
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={enabled ? 'كتم المؤثرات الصوتية' : 'تشغيل المؤثرات الصوتية'}
      title={enabled ? 'المؤثرات الصوتية مفعّلة — اضغط للكتم' : 'المؤثرات الصوتية مكتومة — اضغط للتشغيل'}
      onClick={handleToggle}
      dir="ltr"
      className={`group inline-flex items-center gap-2.5 min-h-[40px] lg:min-h-[44px] rounded-full border backdrop-blur-md transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] cursor-pointer whitespace-nowrap shrink-0 ${
        variant === 'header'
          ? 'px-3.5 py-1.5 bg-[#160538]/75 hover:bg-[#1E084B]/85'
          : 'px-2.5 sm:px-3 py-1 bg-black/40 hover:bg-black/60'
      } ${
        enabled
          ? 'border-[#00F0FF]/55 shadow-[0_0_18px_rgba(0,240,255,0.22)]'
          : 'border-white/20'
      } ${className}`}
    >
      {/* Sound Icon */}
      <span className="flex items-center justify-center shrink-0">
        {enabled ? (
          <Volume2 className="w-4 h-4 text-[#00F0FF]" aria-hidden="true" />
        ) : (
          <VolumeX className="w-4 h-4 text-white/55" aria-hidden="true" />
        )}
      </span>

      {/* Clear Arabic Label */}
      <span
        dir="rtl"
        className={`font-arabic font-bold tracking-tight transition-colors ${
          variant === 'header'
            ? 'text-[12px] sm:text-[13px]'
            : 'hidden sm:inline text-[11.5px] lg:text-[12px]'
        } ${enabled ? 'text-white' : 'text-white/65'}`}
      >
        {variant === 'header' ? (
          <>
            <span className="sm:hidden">الصوت</span>
            <span className="hidden sm:inline">المؤثرات الصوتية</span>
          </>
        ) : (
          'الصوت'
        )}
      </span>

      {/* Physical Switch Track + Sliding Thumb */}
      <span
        aria-hidden="true"
        className={`relative inline-flex items-center w-9 h-5 rounded-full transition-colors duration-200 shrink-0 ${
          enabled
            ? 'bg-[#00F0FF]/35 border border-[#00F0FF]/80'
            : 'bg-white/15 border border-white/25'
        }`}
      >
        <span
          className={`block w-3.5 h-3.5 rounded-full transition-transform duration-200 ease-out shadow-sm ${
            enabled
              ? 'translate-x-[18px] bg-[#00F0FF] shadow-[0_0_10px_rgba(0,240,255,0.9)]'
              : 'translate-x-[2px] bg-white/75'
          }`}
        />
      </span>
    </button>
  );
}
