import React, { useEffect, useState, useRef } from 'react';

interface CountUpProps {
  to: number;
  from?: number;
  direction?: 'up' | 'down';
  delay?: number;
  duration?: number;
  className?: string;
  suffix?: string;
  prefix?: string;
}

export const CountUp: React.FC<CountUpProps> = ({
  to,
  from = 0,
  delay = 0,
  duration = 1.6,
  className = '',
  suffix = '',
  prefix = '',
}) => {
  const [count, setCount] = useState<number>(from);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / (duration * 1000), 1);
      
      // Smooth cubic ease out
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(from + (to - from) * easeOut));

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step);
      }
    };

    const timer = setTimeout(() => {
      frameRef.current = requestAnimationFrame(step);
    }, delay * 1000);

    return () => {
      clearTimeout(timer);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [to, from, duration, delay]);

  return (
    <span className={className}>
      {prefix}
      {count}
      {suffix}
    </span>
  );
};

