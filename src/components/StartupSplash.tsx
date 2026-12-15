import { useEffect, useState } from 'react';

interface StartupSplashProps {
  siteName?: string;
}

export function StartupSplash({ siteName = 'HourDrop' }: StartupSplashProps) {
  const [exiting, setExiting] = useState(false);
  const [dismissed, setDismissed] = useState(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('autostart') === '1'
  );

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const exitDelay = prefersReduced ? 350 : 1750;
    const unmountDelay = exitDelay + 420;

    const t1 = window.setTimeout(() => setExiting(true), exitDelay);
    const t2 = window.setTimeout(() => setDismissed(true), unmountDelay);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (dismissed) return null;

  const handleSkip = () => {
    setExiting(true);
    window.setTimeout(() => setDismissed(true), 280);
  };

  return (
    <div
      role="status"
      aria-label={`Loading ${siteName}`}
      onClick={handleSkip}
      className={`fixed inset-0 z-[100] bg-[#111113] flex items-center justify-center select-none overflow-hidden transition-all duration-400 cursor-pointer ${
        exiting ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <div className="fixed top-0 left-0 right-0 h-[3px] valence-spectrum-bar" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[560px] h-[560px] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.2)_0%,rgba(234,88,12,0.11)_42%,rgba(220,38,38,0.07)_68%,transparent_80%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full border border-amber-400/45 animate-hourdrop-ring-pulse"
      />
      <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-[2.5rem] overflow-hidden border border-amber-400/35 bg-[#19191B] shadow-[0_24px_70px_-12px_rgba(245,158,11,0.42)] animate-hourdrop-emblem-reveal">
        <img
          src="/assets/aistudio/1797083378671_bf045f2e.jpg"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover scale-[1.06]"
        />
      </div>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          handleSkip();
        }}
        className="sr-only"
        aria-label="Skip startup animation"
      >
        Skip startup animation
      </button>
    </div>
  );
}
