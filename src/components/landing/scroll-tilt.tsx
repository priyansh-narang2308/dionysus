"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

type TiltProps = {
  children: React.ReactNode;
  className?: string;
  /** Degrees it leans back before it comes into view. */
  rotateX?: number;
  /** Degrees it turns to the side. Positive for things on the left. */
  rotateY?: number;
  /** 0 to 1. Starts later in the scroll, to stagger items in a row. */
  delay?: number;
};

/** Leans away in 3D while below the fold and settles flat as it is scrolled into view. */
export function ScrollTilt({
  children,
  className,
  rotateX = 0,
  rotateY = 0,
  delay = 0,
}: TiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.4"],
  });
  const left = useTransform(scrollYProgress, [delay, 1], [1, 0]);
  const transform = useTransform(
    left,
    (v) =>
      `perspective(1400px) translate3d(0, ${v * 60}px, ${v * -160}px) rotateX(${v * rotateX}deg) rotateY(${v * rotateY}deg)`,
  );
  const opacity = useTransform(left, [1, 0.4], [0.2, 1]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={still ? undefined : { transform, opacity }}
    >
      {children}
    </motion.div>
  );
}

/** The hero copy tips back and sinks into the page as it is scrolled away. */
export function HeroDepth({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const transform = useTransform(
    scrollYProgress,
    (v) =>
      `perspective(1200px) translate3d(0, ${v * 140}px, ${v * -320}px) rotateX(${v * 26}deg)`,
  );
  const opacity = useTransform(scrollYProgress, [0.25, 0.8], [1, 0]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={
        still ? undefined : { transform, opacity, transformOrigin: "50% 100%" }
      }
    >
      {children}
    </motion.div>
  );
}
