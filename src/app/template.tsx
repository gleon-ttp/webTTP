"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/motion";

/** Route transition: a short fade. Opacity only, so fixed elements keep the viewport as containing block. */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
