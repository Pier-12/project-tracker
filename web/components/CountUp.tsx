"use client";

import { useEffect } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

export default function CountUp({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => Math.round(v));

  useEffect(() => {
    const controls = animate(count, value, {
      duration: reduce ? 0 : 0.9,
      ease: "easeOut",
    });
    return () => controls.stop();
  }, [count, value, reduce]);

  return <motion.span className="tabular-nums">{rounded}</motion.span>;
}
