import React from 'react';
import { motion, MotionProps } from 'framer-motion';

interface ScrollRevealProps extends MotionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  distance?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  immediate?: boolean;
  viewportAmount?: number;
  staggerIndex?: number;
  staggerDelay?: number;
  once?: boolean;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delay = 0,
  duration = 0.65,
  distance = 16,
  direction = 'up',
  immediate = false,
  viewportAmount = 0.15,
  staggerIndex = 0,
  staggerDelay = 0.08,
  once = false,
  ...motionProps
}) => {
  const getOffset = () => {
    switch (direction) {
      case 'up':
        return { y: distance, x: 0 };
      case 'down':
        return { y: -distance, x: 0 };
      case 'left':
        return { x: distance, y: 0 };
      case 'right':
        return { x: -distance, y: 0 };
      case 'none':
      default:
        return { x: 0, y: 0 };
    }
  };

  const offset = getOffset();
  const totalDelay = delay + staggerIndex * staggerDelay;

  // Immediate: runs on initial page mount (e.g., top summary cards)
  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, ...offset }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{
          duration,
          delay: totalDelay,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={className}
        {...motionProps}
      >
        {children}
      </motion.div>
    );
  }

  // Scroll-triggered: reveals when entering viewport (repeats when scrolling back up if once=false)
  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, amount: viewportAmount }}
      transition={{
        duration,
        delay: totalDelay,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      className={className}
      {...motionProps}
    >
      {children}
    </motion.div>
  );
};

