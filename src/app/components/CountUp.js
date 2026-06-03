"use client";

import { useEffect, useState } from "react";

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3;
}

function formatValue(value, useComma) {
  const rounded = Math.round(value);
  return useComma ? rounded.toLocaleString("en-US") : String(rounded);
}

/**
 * @param {number} end - 목표 숫자
 * @param {string} suffix - 접미사 (%, 명, 개, + 등)
 * @param {boolean} useComma - 천 단위 콤마
 * @param {boolean} active - 카운트 시작 여부
 * @param {number} delay - 시작 지연(ms)
 * @param {number} duration - 카운트 재생 시간(ms)
 */
function CountUp({ end, suffix = "", useComma = false, active = false, delay = 0, duration = 700 }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!active) {
      setDisplay(0);
      return undefined;
    }

    const prefersReduced =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setDisplay(end);
      return undefined;
    }

    let rafId = 0;
    let startTime = 0;

    const timeout = window.setTimeout(() => {
      const tick = (now) => {
        if (!startTime) startTime = now;
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        setDisplay(end * easeOutCubic(progress));

        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setDisplay(end);
        }
      };

      rafId = requestAnimationFrame(tick);
    }, delay);

    return () => {
      window.clearTimeout(timeout);
      cancelAnimationFrame(rafId);
    };
  }, [active, delay, duration, end]);

  return (
    <>
      {formatValue(display, useComma)}
      {suffix}
    </>
  );
}

export default CountUp;
