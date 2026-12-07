'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { fadeSlide } from '@/lib/motion';

interface FadeSlideProps {
  children: ReactNode;
  className?: string;
  role?: 'status' | 'alert';
}

/** Fade + slide 8px. Beri `key` berbeda untuk memutar ulang saat konten berganti. */
export function FadeSlide({ children, className, role }: FadeSlideProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      role={role}
      initial={reduce ? false : 'hidden'}
      animate="visible"
      variants={fadeSlide}
    >
      {children}
    </motion.div>
  );
}
