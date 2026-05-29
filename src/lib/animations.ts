import type { Transition } from "framer-motion";

export const springs = {
  gentle: { type: "spring" as const, stiffness: 120, damping: 14 },
  bouncy: { type: "spring" as const, stiffness: 300, damping: 15 },
  snappy: { type: "spring" as const, stiffness: 400, damping: 30 },
  slow: { type: "spring" as const, stiffness: 80, damping: 20 },
  wobbly: { type: "spring" as const, stiffness: 180, damping: 12 },
};

export const fadeInUp: Transition = {
  ...springs.gentle,
};

export const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

export const fadeInUpItem = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: springs.gentle,
  },
};

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  show: {
    opacity: 1,
    scale: 1,
    transition: springs.bouncy,
  },
};

export const flipIn = {
  hidden: { opacity: 0, rotateX: 15, y: 40 },
  show: {
    opacity: 1,
    rotateX: 0,
    y: 0,
    transition: springs.gentle,
  },
};
