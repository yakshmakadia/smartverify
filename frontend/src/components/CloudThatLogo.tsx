import React from 'react';
import cloudthatIcon from '../assets/cloudthat-icon.png';

interface CloudThatLogoProps {
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'nav';
  onDark?: boolean;
  className?: string;
}

export const CloudThatLogo: React.FC<CloudThatLogoProps> = ({
  showText = true,
  size = 'md',
  onDark = false,
  className = '',
}) => {
  const iconHeights: Record<'sm' | 'md' | 'lg' | 'nav', string> = {
    sm: 'h-6',
    nav: 'h-7',
    md: 'h-8',
    lg: 'h-10',
  };

  const textSizes: Record<'sm' | 'md' | 'lg' | 'nav', string> = {
    sm: 'text-lg',
    nav: 'text-[21px]',
    md: 'text-2xl',
    lg: 'text-3xl',
  };

  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      <img
        src={cloudthatIcon}
        alt="CloudThat"
        className={`${iconHeights[size]} w-auto object-contain`}
      />
      {showText && (
        <span
          className={`${textSizes[size]} font-medium tracking-[-0.02em] leading-none`}
        >
          <span className={onDark ? 'text-[#38bdf8]' : 'text-[#236192]'}>cloud</span>
          <span className={onDark ? 'text-slate-300' : 'text-[#717478]'}>that</span>
        </span>
      )}
    </div>
  );
};
