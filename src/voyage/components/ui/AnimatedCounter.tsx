"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts a stat up from 0 when it scrolls into view ("1,234", "₹5.2L", "98%"). Values that
 * are not numbers ("–", "N/A") are shown as they are.
 */
export default function AnimatedCounter({ value, duration = 1200 }: { value: string | number; duration?: number }) {
  const strVal = String(value);
  const numericMatch = strVal.match(/^([^0-9]*)([0-9.,]+)(.*)$/);
  const prefix = numericMatch?.[1] ?? "";
  const suffix = numericMatch?.[3] ?? "";
  const rawNumberStr = numericMatch ? numericMatch[2].replace(/,/g, "") : "";
  const targetNum = numericMatch ? parseFloat(rawNumberStr) : NaN;
  const hasComma = numericMatch ? numericMatch[2].includes(",") : false;
  const decimalPlaces = (rawNumberStr.split(".")[1] || "").length;
  const canAnimate = Boolean(numericMatch) && !isNaN(targetNum) && targetNum !== 0;

  const [animatedState, setAnimatedState] = useState<{ key: string; text: string; done: boolean } | null>(null);
  const spanRef = useRef<HTMLSpanElement>(null);
  const hasAnimatedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!canAnimate || hasAnimatedRef.current) return;

    let animationFrameId: number | null = null;

    const startCounting = () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      let startTime: number | null = null;

      const step = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const currentNum = targetNum * easeProgress;
        let formattedNum = currentNum.toFixed(decimalPlaces);

        if (hasComma) {
          const parts = formattedNum.split(".");
          parts[0] = parseInt(parts[0], 10).toLocaleString();
          formattedNum = parts.join(".");
        }

        const done = progress >= 1;
        if (done) hasAnimatedRef.current = true;
        setAnimatedState({ key: strVal, text: `${prefix}${formattedNum}${suffix}`, done });

        if (!done) {
          animationFrameId = requestAnimationFrame(step);
        }
      };

      animationFrameId = requestAnimationFrame(step);
    };

    if (typeof IntersectionObserver !== "undefined") {
      const el = spanRef.current;
      if (!el) {
        startCounting();
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !hasAnimatedRef.current) {
              startCounting();
            }
          });
        },
        { threshold: 0.15 }
      );

      observer.observe(el);

      return () => {
        observer.disconnect();
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
      };
    } else {
      startCounting();
      return () => {
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
      };
    }
  }, [duration, canAnimate, strVal, prefix, suffix, targetNum, hasComma, decimalPlaces]);

  const shown =
    canAnimate && animatedState?.key === strVal && !animatedState.done
      ? animatedState.text
      : strVal;

  return <span ref={spanRef}>{shown}</span>;
}
