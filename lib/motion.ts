import type { Transition, Variants } from 'framer-motion';
import { motion as motionTokens } from './design-tokens';
export const transition: Transition = {
  duration: motionTokens.duration.base,
  ease: motionTokens.ease,
};

export const fadeSlide: Variants = {
  hidden: { opacity: 0, y: motionTokens.offsetY },
  visible: { opacity: 1, y: 0, transition },
};

export const fade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition },
};
