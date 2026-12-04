import React from 'react';

/**
 * Subtle Mirage CloudThat atmospheric sky-glow and mist for inner dashboard pages.
 * Keeps content crisp and legible while preserving the Mirage cloud-horizon identity.
 */
export const MirageBackdrop: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {/* Top CloudThat Sky-Blue horizon mist */}
      <div className="absolute -top-36 left-1/2 -translate-x-1/2 w-[90vw] max-w-6xl h-80 rounded-full bg-sky-400/15 dark:bg-blue-600/20 blur-[120px]" />
      <div className="absolute top-12 left-[12%] w-96 h-64 rounded-full bg-blue-500/10 dark:bg-sky-500/10 blur-[110px]" />
      <div className="absolute bottom-[-120px] right-[8%] w-[34rem] h-72 rounded-full bg-blue-600/10 dark:bg-blue-700/15 blur-[130px]" />
    </div>
  );
};
