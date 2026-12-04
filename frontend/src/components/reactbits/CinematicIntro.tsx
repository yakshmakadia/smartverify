import React, { useEffect, useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { ShieldCheck, Sparkles, CheckCircle2, ArrowDown } from 'lucide-react';

export type MirageStage = 0 | 1 | 2;

interface CinematicIntroProps {
  stage: MirageStage;
  onStageChange: (next: MirageStage) => void;
  primaryText?: string;
  secondaryText?: string;
  subtitle?: string;
  children?: React.ReactNode; // Stage 2: Workspace / Login content rendered inside the SAME seamless canvas
}

const MIRAGE_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Pure GPU-accelerated CSS radial cloud layer.
 */
const CloudLayer: React.FC<{
  className?: string;
  style?: React.CSSProperties;
}> = ({ className = '', style }) => (
  <div
    className={`pointer-events-none select-none will-change-transform ${className}`}
    style={style}
  />
);

export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  stage,
  onStageChange,
  primaryText = 'CloudThat',
  secondaryText = 'SmartVerify',
  subtitle = 'Intelligent Employee Onboarding & Verification Platform',
  children,
}) => {
  const lockRef = useRef(false);
  const stage2ScrollRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number | null>(null);
  const [mouseReady, setMouseReady] = useState(false);

  // Subtle GPU mouse-reactive parallax
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const mouseX = useSpring(rawMouseX, { stiffness: 50, damping: 22 });
  const mouseY = useSpring(rawMouseY, { stiffness: 50, damping: 22 });

  useEffect(() => {
    setMouseReady(true);
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      rawMouseX.set(nx * 14);
      rawMouseY.set(ny * 10);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [rawMouseX, rawMouseY]);

  const goToStage = useCallback(
    (next: MirageStage) => {
      if (lockRef.current || next === stage) return;
      lockRef.current = true;
      onStageChange(next);
      window.setTimeout(() => {
        lockRef.current = false;
      }, 1300);
    },
    [stage, onStageChange]
  );

  // Snap-scroll on wheel, touch, and arrow keys — never stops halfway!
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 8) return;

      // In Stage 2, allow internal scrolling if the login card overflows on small screens
      if (stage === 2 && stage2ScrollRef.current) {
        const el = stage2ScrollRef.current;
        if (e.deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 2) {
          return;
        }
        if (e.deltaY < 0 && el.scrollTop > 2) {
          return;
        }
      }

      if (e.deltaY > 0 && stage < 2) {
        e.preventDefault();
        goToStage((stage + 1) as MirageStage);
      } else if (e.deltaY < 0 && stage > 0) {
        e.preventDefault();
        goToStage((stage - 1) as MirageStage);
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (touchStartY.current === null) return;
      const diff = touchStartY.current - e.changedTouches[0].clientY;
      touchStartY.current = null;
      if (Math.abs(diff) < 30) return;

      if (diff > 0 && stage < 2) {
        goToStage((stage + 1) as MirageStage);
      } else if (diff < 0 && stage > 0) {
        if (stage === 2 && stage2ScrollRef.current && stage2ScrollRef.current.scrollTop > 4) {
          return;
        }
        goToStage((stage - 1) as MirageStage);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if ((e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') && stage < 2) {
        e.preventDefault();
        goToStage((stage + 1) as MirageStage);
      } else if ((e.key === 'ArrowUp' || e.key === 'PageUp') && stage > 0) {
        e.preventDefault();
        goToStage((stage - 1) as MirageStage);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [stage, goToStage]);

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* ── Unified Atmospheric Sky (fades out cleanly in Stage 2 so theme light/dark takes over seamlessly) ── */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{ opacity: stage === 2 ? 0 : 1 }}
        transition={{ duration: 1.5, ease: MIRAGE_EASE }}
        style={{
          background:
            'radial-gradient(ellipse 115% 80% at 50% 62%, #1e40af 0%, #0f2557 38%, #071128 72%, #03060f 100%)',
        }}
      />

      {/* ── GPU Volumetric Cloud Layers (pure radial-gradient soft clouds, zero SVG filter lag) ── */}
      <motion.div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        animate={{ opacity: stage === 2 ? 0 : 1 }}
        transition={{ duration: 1.4, ease: MIRAGE_EASE }}
        style={mouseReady ? { x: mouseX, y: mouseY } : undefined}
      >
        {/* Horizon bright sky glow */}
        <motion.div
          animate={{
            scale: stage === 0 ? 1 : 1.45,
            opacity: stage === 0 ? 0.85 : 0.45,
          }}
          transition={{ duration: 1.7, ease: MIRAGE_EASE }}
          className="absolute top-[18%] left-1/2 -translate-x-1/2 w-[78vw] h-[44vh] rounded-full"
          style={{
            background:
              'radial-gradient(closest-side, rgba(125,211,252,0.38), rgba(37,99,235,0.16) 55%, transparent 100%)',
          }}
        />

        {/* Back Cloud Sea */}
        <motion.div
          animate={{
            scale: stage === 0 ? 1 : 1.75,
            y: stage === 0 ? 0 : 80,
            opacity: stage === 0 ? 0.95 : 0.2,
          }}
          transition={{ duration: 1.8, ease: MIRAGE_EASE }}
          className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-[130vw] h-[54vh]"
          style={{
            background:
              'radial-gradient(55% 75% at 50% 70%, rgba(224,242,254,0.65) 0%, rgba(125,211,252,0.42) 32%, rgba(30,58,138,0.6) 65%, transparent 100%)',
          }}
        />

        {/* Left Cloud Bank — parts smoothly to the left on Stage 1 */}
        <motion.div
          animate={{
            x: stage === 0 ? '0vw' : '-38vw',
            scale: stage === 0 ? 1 : 1.85,
            opacity: stage === 0 ? 0.95 : 0.15,
          }}
          transition={{ duration: 1.8, ease: MIRAGE_EASE }}
          className="absolute -bottom-20 -left-[12vw] w-[72vw] h-[52vh]"
        >
          <CloudLayer
            className="w-full h-full"
            style={{
              background:
                'radial-gradient(60% 70% at 38% 65%, rgba(224,242,254,0.82) 0%, rgba(96,165,250,0.5) 38%, rgba(15,23,42,0.75) 75%, transparent 100%)',
            }}
          />
          <CloudLayer
            className="absolute top-6 left-[18%] w-[55%] h-[60%]"
            style={{
              background:
                'radial-gradient(closest-side, rgba(255,255,255,0.75), rgba(147,197,253,0.35) 55%, transparent 100%)',
            }}
          />
        </motion.div>

        {/* Right Cloud Bank — parts smoothly to the right on Stage 1 */}
        <motion.div
          animate={{
            x: stage === 0 ? '0vw' : '38vw',
            scale: stage === 0 ? 1 : 1.85,
            opacity: stage === 0 ? 0.95 : 0.15,
          }}
          transition={{ duration: 1.8, ease: MIRAGE_EASE }}
          className="absolute -bottom-20 -right-[12vw] w-[72vw] h-[52vh]"
        >
          <CloudLayer
            className="w-full h-full"
            style={{
              background:
                'radial-gradient(60% 70% at 62% 65%, rgba(224,242,254,0.82) 0%, rgba(96,165,250,0.5) 38%, rgba(15,23,42,0.75) 75%, transparent 100%)',
            }}
          />
          <CloudLayer
            className="absolute top-6 right-[18%] w-[55%] h-[60%]"
            style={{
              background:
                'radial-gradient(closest-side, rgba(255,255,255,0.75), rgba(147,197,253,0.35) 55%, transparent 100%)',
            }}
          />
        </motion.div>

        {/* Luminous Portal Doorway Archway above the clouds */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          animate={{
            scale: stage === 0 ? 1 : stage === 1 ? 3.8 : 6.5,
            opacity: stage === 0 ? 0.95 : stage === 1 ? 0.28 : 0,
          }}
          transition={{ duration: 1.8, ease: MIRAGE_EASE }}
        >
          <div
            className="relative w-[220px] sm:w-[270px] h-[320px] sm:h-[390px] rounded-t-full border border-sky-200/75 overflow-hidden"
            style={{
              boxShadow:
                '0 0 80px rgba(56,189,248,0.45), inset 0 0 50px rgba(186,230,253,0.3)',
              background:
                'linear-gradient(180deg, rgba(224,242,254,0.78) 0%, rgba(125,211,252,0.42) 38%, rgba(37,99,235,0.22) 75%, transparent 100%)',
            }}
          />
        </motion.div>
      </motion.div>

      {/* ── STAGE 0: "CloudThat" above the clouds ── */}
      <AnimatePresence>
        {stage === 0 && (
          <motion.div
            key="stage-0"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 2.3, y: -24 }}
            transition={{ duration: 1.3, ease: MIRAGE_EASE }}
            className="absolute inset-0 flex flex-col items-center justify-center px-4 pointer-events-none z-10"
          >
            <span className="text-sky-200/85 text-[11px] sm:text-xs font-mono uppercase tracking-[0.32em] mb-3">
              Welcome To
            </span>
            <h1
              className="text-white font-semibold select-none text-center leading-none"
              style={{
                fontSize: 'clamp(3.75rem, 13vw, 10.5rem)',
                letterSpacing: '-0.045em',
                textShadow: '0 8px 50px rgba(14, 165, 233, 0.45)',
              }}
            >
              {primaryText}
            </h1>
            <p className="mt-4 text-sky-100/80 text-xs sm:text-sm font-normal tracking-wide text-center max-w-md">
              Enterprise Cloud &amp; AI Verification Architecture
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── STAGE 1: "Enter SmartVerify" + Stacked Proof Cards ── */}
      <AnimatePresence>
        {stage === 1 && (
          <motion.div
            key="stage-1"
            initial={{ opacity: 0, scale: 0.94, y: 28 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.08, y: -32 }}
            transition={{ duration: 1.3, ease: MIRAGE_EASE }}
            className="absolute inset-0 flex items-center justify-center px-6 sm:px-12 lg:px-20 z-10"
          >
            <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left Editorial Headline */}
              <div className="lg:col-span-6 text-left space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-sky-300/25 backdrop-blur-md text-sky-200 text-[11px] font-mono uppercase tracking-[0.2em]">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
                  CloudThat Platform
                </div>

                <h2
                  className="text-white leading-[0.95] tracking-[-0.02em]"
                  style={{ fontSize: 'clamp(3.25rem, 8vw, 6.75rem)' }}
                >
                  <span className="font-serif italic font-normal text-sky-200 block text-[0.55em] tracking-normal mb-1">
                    Enter
                  </span>
                  <span className="font-semibold tracking-[-0.04em]">{secondaryText}</span>
                </h2>

                <p className="text-sky-100/80 text-sm sm:text-base max-w-md leading-relaxed">
                  {subtitle}. Automated OCR extraction, cross-document fraud checks, and instant HR approvals.
                </p>

                <button
                  type="button"
                  onClick={() => goToStage(2)}
                  className="mt-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-2 shadow-lg shadow-blue-600/30 transition active:scale-95 cursor-pointer"
                >
                  <span>Select Your Workspace</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Right Stacked Floating Proof Cards */}
              <div className="lg:col-span-6 relative h-[320px] sm:h-[360px] hidden sm:flex items-center justify-center pointer-events-none">
                <motion.div
                  initial={{ opacity: 0, y: 36 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.3, delay: 0.28, ease: MIRAGE_EASE }}
                  className="absolute right-2 top-4 w-72 p-4 rounded-2xl bg-white/[0.08] backdrop-blur-xl border border-white/15 shadow-2xl text-white rotate-3"
                >
                  <div className="flex items-center justify-between text-[11px] text-sky-200 font-mono mb-2">
                    <span>HR APPROVAL COCKPIT</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-sm font-semibold">Candidate Pipeline Synced</div>
                  <div className="text-xs text-sky-100/60 mt-1">
                    Real-time onboarding &amp; audit trail
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 42 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.3, delay: 0.16, ease: MIRAGE_EASE }}
                  className="absolute left-4 top-24 w-76 p-5 rounded-2xl bg-[#0b1736]/85 backdrop-blur-xl border border-sky-300/25 shadow-2xl text-white -rotate-2"
                >
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <div className="w-8 h-8 rounded-lg bg-sky-500/25 border border-sky-400/30 flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4 text-sky-300" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold">Identity &amp; Academic OCR</div>
                      <div className="text-[10px] text-sky-200/70 font-mono">PAN • Aadhaar • Degree</div>
                    </div>
                  </div>
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full w-[94%] bg-gradient-to-r from-blue-500 to-sky-300 rounded-full" />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 48 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.3, delay: 0.04, ease: MIRAGE_EASE }}
                  className="relative z-10 mt-28 ml-10 w-80 p-5 rounded-2xl bg-white/12 backdrop-blur-2xl border border-white/25 shadow-[0_20px_60px_rgba(3,7,18,0.65)] text-white"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-sky-300">
                      AI Verification Engine
                    </span>
                    <Sparkles className="w-4 h-4 text-sky-300" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-semibold tracking-tight">98.4%</span>
                    <span className="text-xs text-emerald-300 font-medium">Trust Score</span>
                  </div>
                  <p className="text-xs text-sky-100/70 mt-1.5">
                    Cross-document consistency verified automatically on upload.
                  </p>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── STAGE 2: Unified Seamless Workspace / Login View (zero seam!) ── */}
      <AnimatePresence>
        {stage === 2 && (
          <motion.div
            key="stage-2"
            ref={stage2ScrollRef}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }}
            transition={{ duration: 1.2, ease: MIRAGE_EASE }}
            className="absolute inset-0 z-20 overflow-y-auto"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Right-side 3-dot stage navigator ── */}
      <div className="fixed right-5 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2.5">
        {(['CloudThat', 'SmartVerify', 'Portals'] as const).map((label, idx) => {
          const active = stage === idx;
          return (
            <button
              key={label}
              type="button"
              title={label}
              onClick={() => goToStage(idx as MirageStage)}
              className="group p-1 cursor-pointer"
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  active
                    ? 'w-2 h-6 bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.7)]'
                    : stage === 2
                    ? 'w-2 h-2 bg-zinc-400/50 dark:bg-white/25 group-hover:bg-blue-500'
                    : 'w-2 h-2 bg-white/35 group-hover:bg-white/75'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* ── Bottom Scroll Prompt & Skip Button (Stages 0 & 1) ── */}
      {stage < 2 && (
        <>
          <button
            type="button"
            onClick={() => goToStage((stage + 1) as MirageStage)}
            className="absolute bottom-7 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-2 cursor-pointer group"
          >
            <span className="text-sky-100/90 text-[10px] uppercase tracking-[0.25em] font-mono group-hover:text-white transition drop-shadow-[0_2px_8px_rgba(3,7,18,0.85)]">
              {stage === 0 ? 'Scroll to Enter' : 'Scroll to Workspaces'}
            </span>
            <div className="w-5 h-8 rounded-full border border-sky-300/50 flex items-start justify-center pt-1.5 drop-shadow-[0_2px_8px_rgba(3,7,18,0.85)]">
              <motion.div
                className="w-1 h-1.5 rounded-full bg-sky-300"
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => goToStage(2)}
            className="absolute bottom-6 right-6 z-40 px-4 py-2.5 rounded-full bg-[#04091a]/75 hover:bg-blue-600 text-white border border-sky-300/30 backdrop-blur-md shadow-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <span>Skip to Portal</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        </>
      )}
    </div>
  );
};
