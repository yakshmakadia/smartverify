import React from 'react';

interface GridPatternProps {
  width?: number;
  height?: number;
  x?: number;
  y?: number;
  strokeDasharray?: any;
  className?: string;
  [key: string]: any;
}

export const GridPattern: React.FC<GridPatternProps> = ({
  width = 32,
  height = 32,
  x = -1,
  y = -1,
  strokeDasharray = '0',
  className = '',
  ...props
}) => {
  const id = React.useId();

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full fill-slate-400/10 stroke-slate-400/10 dark:fill-slate-700/15 dark:stroke-slate-700/15 [mask-image:radial-gradient(ellipse_at_center,white,transparent_75%)] ${className}`}
      {...props}
    >
      <defs>
        <pattern
          id={id}
          width={width}
          height={height}
          patternUnits="userSpaceOnUse"
          x={x}
          y={y}
        >
          <path
            d={`M.5 ${height}V.5H${width}`}
            fill="none"
            strokeDasharray={strokeDasharray}
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" strokeWidth={0} fill={`url(#${id})`} />
    </svg>
  );
};

