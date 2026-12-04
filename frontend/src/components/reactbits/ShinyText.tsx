import React from 'react';

interface ShinyTextProps {
  text: string;
  disabled?: boolean;
  speed?: number;
  className?: string;
}

export const ShinyText: React.FC<ShinyTextProps> = ({
  text,
  disabled = false,
  speed = 5,
  className = '',
}) => {
  const animationDuration = `${speed}s`;

  return (
    <span
      className={`inline-block font-bold tracking-tight bg-clip-text text-transparent ${
        disabled
          ? 'text-slate-900 dark:text-white'
          : 'bg-gradient-to-r from-slate-900 via-indigo-600 to-slate-900 dark:from-slate-200 dark:via-indigo-300 dark:to-slate-200 bg-[length:200%_auto] animate-shine'
      } ${className}`}
      style={{
        animationDuration,
      }}
    >
      {text}
    </span>
  );
};

