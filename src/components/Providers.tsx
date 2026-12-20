"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** With reducedMotion="user", Motion skips transform animations for visitors who ask for less motion. */
export function Providers({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
