import React from 'react';

interface StarBorderProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  as?: React.ElementType;
  className?: string;
  innerClassName?: string;
  color?: string;
  speed?: string;
  children: React.ReactNode;
}

export const StarBorder: React.FC<StarBorderProps> = ({
  as: Component = 'button',
  className = '',
  innerClassName = '',
  color = '#6366f1',
  speed = '6s',
  children,
  ...rest
}) => {
  return (
    <Component
      className={`relative inline-flex items-center justify-center py-[1.5px] px-[1.5px] overflow-hidden rounded-2xl transition-transform active:scale-95 ${className}`}
      {...rest}
    >
      <div
        className="absolute w-[300%] h-[60%] opacity-80 bottom-[-11px] right-[-250%] rounded-full animate-star-movement-bottom z-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${color}, transparent 12%)`,
          animationDuration: speed,
        }}
      />
      <div
        className="absolute w-[300%] h-[60%] opacity-80 top-[-10px] left-[-250%] rounded-full animate-star-movement-top z-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${color}, transparent 12%)`,
          animationDuration: speed,
        }}
      />
      <div
        className={`relative z-10 w-full h-full flex items-center justify-center gap-2 whitespace-nowrap ${innerClassName}`}
      >
        {children}
      </div>
    </Component>
  );
};
