"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Nav from "./nav";
import SectionHead from "./SectionHead";
import styles from "../styles/pages/ilkook2.module.scss";
import { ilkook2Company } from "../../../public/assets/images/index";

const REVENUE_DATA = [
  { year: 2023, value: 17, color: "#B2BED9" },
  { year: 2024, value: 29, color: "#A8BEEC" },
  { year: 2025, value: 45, color: "#84ABFF" },
  { year: 2026, value: 100, color: "#3776FF" },
];

const MAX_REVENUE = 100;

/** 막대 높이(억) 1당 성장 시간(ms) — 막대마다 동일한 px/s 속도 */
const BAR_GROW_MS_PER_UNIT = 5;
/** 그래프 영역 slide-up(0.45s + 0.9s) 이후 막대 타임라인 시작 */
const CHART_BAR_START_MS = 750;

function buildBarAnimationStyles(data, startMs) {
  let delayMs = startMs;
  return data.map((item) => {
    const durationMs = item.value * BAR_GROW_MS_PER_UNIT;
    const style = {
      "--bar-grow-duration": `${durationMs}ms`,
      "--bar-grow-delay": `${delayMs}ms`,
      "--bar-value-delay": `${delayMs + durationMs}ms`,
    };
    delayMs += durationMs;
    return style;
  });
}

const BAR_ANIMATION_STYLES = buildBarAnimationStyles(REVENUE_DATA, CHART_BAR_START_MS);

const TREND_REVEAL_DELAY_MS = REVENUE_DATA.reduce(
  (sum, item) => sum + item.value * BAR_GROW_MS_PER_UNIT,
  CHART_BAR_START_MS,
);

const TREND_REVEAL_DURATION_MS = 900;

/** ===== 화살표 위치 미세조정 (여기만 수정) ===== */
/** 전체 꺾임·막대 valley를 위로 — clamp(40px, …, 80px), 차트 너비 기준 보간 */
const TREND_OFFSET_Y_MIN = 40;
const TREND_OFFSET_Y_MAX = 55;

function getTrendOffsetY(chartWidth) {
  const t = getChartWidthProgress(chartWidth);
  return TREND_OFFSET_Y_MIN + t * (TREND_OFFSET_Y_MAX - TREND_OFFSET_Y_MIN);
}
/**
 * 마지막(2026) 막대만 추가 간격 — 큰 화면(chartHeight↑)에서 더 벌어짐
 * 모바일: 최소 TREND_LAST_BAR_EXTRA_MIN / 데스크: chartHeight 비율까지
 */
const TREND_LAST_BAR_EXTRA_MIN = 8;
const TREND_LAST_BAR_EXTRA_RATIO = 0.1;
/** 마지막 구간 추가 상승 — 모바일 짧게 / 데스크 길게 */
const TREND_ARROW_EXTRA_LIFT_MOBILE = 2;
const TREND_ARROW_EXTRA_LIFT_DESKTOP = 8;

function getTrendArrowExtraLift(chartWidth) {
  const t = getChartWidthProgress(chartWidth);
  return TREND_ARROW_EXTRA_LIFT_MOBILE + t * (TREND_ARROW_EXTRA_LIFT_DESKTOP - TREND_ARROW_EXTRA_LIFT_MOBILE);
}
/** peak↔valley 세로 간격 (px, 일정) */
const TREND_SWING_Y = 28;
/** 시작 선 길이 (막대 간격 대비) */
const TREND_START_LEAD_RATIO = 0.4;
const TREND_REF_WIDTH_MIN = 220;
const TREND_REF_WIDTH_MAX = 680;

function getChartWidthProgress(chartWidth) {
  const span = TREND_REF_WIDTH_MAX - TREND_REF_WIDTH_MIN;
  return Math.min(1, Math.max(0, (chartWidth - TREND_REF_WIDTH_MIN) / span));
}

/**
 * 화살표 머리(tip) 위치 — 마지막 막대 기준 오프셋 (머리 높이·우측 위치)
 * ※ 우측 선 길이는 TREND_END_TAIL_LINE_RATIO 로 따로 조절
 */
const TREND_TIP_DX_MIN = 0.12;
const TREND_TIP_DX_MAX = 0.18;
const TREND_TIP_DY_SWING_MIN = 0.48;
const TREND_TIP_DY_SWING_MAX = 0.58;

function getTrendTipDxRatio(chartWidth) {
  const t = getChartWidthProgress(chartWidth);
  return TREND_TIP_DX_MIN + t * (TREND_TIP_DX_MAX - TREND_TIP_DX_MIN);
}

function getTrendTipDySwing(chartWidth) {
  const t = getChartWidthProgress(chartWidth);
  return TREND_TIP_DY_SWING_MIN + t * (TREND_TIP_DY_SWING_MAX - TREND_TIP_DY_SWING_MIN);
}

/**
 * 마지막 막대 → tip 사이에서 polyline 이 그려지는 비율 (0~1)
 * 작을수록 우측 선만 짧아지고, 머리(tip) 위치는 그대로
 */
const TREND_END_TAIL_LINE_RATIO_MIN = 0.08;
const TREND_END_TAIL_LINE_RATIO_MAX = 0.6;

function getTrendEndTailLineRatio(chartWidth) {
  const t = getChartWidthProgress(chartWidth);
  return TREND_END_TAIL_LINE_RATIO_MIN + t * (TREND_END_TAIL_LINE_RATIO_MAX - TREND_END_TAIL_LINE_RATIO_MIN);
}

/**
 * 화살표 머리(tip) 추가 이동 — 모바일: 좌·하 / 데스크: 0 (서서히 보간)
 */
const TREND_TIP_SHIFT_X_MOBILE = -0.1;
const TREND_TIP_SHIFT_X_DESKTOP = 0;
const TREND_TIP_SHIFT_Y_MOBILE = 16;
const TREND_TIP_SHIFT_Y_DESKTOP = 0;

function getTrendTipShift(chartWidth) {
  const t = getChartWidthProgress(chartWidth);
  return {
    xRatio: TREND_TIP_SHIFT_X_MOBILE + t * (TREND_TIP_SHIFT_X_DESKTOP - TREND_TIP_SHIFT_X_MOBILE),
    yPx: TREND_TIP_SHIFT_Y_MOBILE + t * (TREND_TIP_SHIFT_Y_DESKTOP - TREND_TIP_SHIFT_Y_MOBILE),
  };
}

/** 선 끝과 머리 사이 간격 (marker 크기 대비) */
const TREND_MARKER_INSET_RATIO = 0.88;
/** 화살표 머리 크기 clamp(40, …, 60) */
const TREND_ARROW_MARKER_MIN = 30;
const TREND_ARROW_MARKER_MAX = 60;

function getTrendArrowMarkerSize(chartWidth) {
  const preferred = chartWidth * 0.095;
  return Math.min(TREND_ARROW_MARKER_MAX, Math.max(TREND_ARROW_MARKER_MIN, preferred));
}

/** 화살표 머리 모서리 라운드 (크기 대비, border-radius 느낌) */
const TREND_ARROW_CORNER_RADIUS_RATIO = 0.04;

function buildRoundedArrowMarkerPath(size) {
  const r = size * TREND_ARROW_CORNER_RADIUS_RATIO;
  const tipX = size * 0.88;
  const mid = size / 2;
  const top = size * 0.18;
  const bottom = size * 0.82;

  return [
    `M ${r} ${top}`,
    `L ${tipX - r * 1.35} ${mid - r}`,
    `Q ${tipX} ${mid} ${tipX - r * 1.35} ${mid + r}`,
    `L ${r} ${bottom}`,
    `Q 0 ${bottom} 0 ${bottom - r}`,
    `L 0 ${top + r}`,
    `Q 0 ${top} ${r} ${top}`,
    "Z",
  ].join(" ");
}

function gapX(peaks, fromIndex, toIndex) {
  return (peaks[fromIndex].x + peaks[toIndex].x) / 2;
}

/**
 * 피그마 패턴 + 일정한 세로 swing
 * 시작(짧게)·막대 사이 peak·막대 valley·…·마지막 막대·짧은 화살표 끝
 */
function buildZigzagTrendPoints(peaks, chartHeight, chartWidth, markerSize) {
  const barCount = peaks.length;
  if (barCount < 2) return { linePoints: [], arrowCapPoints: [], tip: null, markerOrientDeg: 0 };

  const swing = Math.max(20, Math.min(TREND_SWING_Y, chartHeight * 0.14));
  const tipDxRatio = getTrendTipDxRatio(chartWidth);
  const tipDySwing = getTrendTipDySwing(chartWidth);
  const endTailLineRatio = getTrendEndTailLineRatio(chartWidth);
  const arrowExtraLift = getTrendArrowExtraLift(chartWidth);
  const tipShift = getTrendTipShift(chartWidth);
  const trendOffsetY = getTrendOffsetY(chartWidth);
  const barSpan = peaks[1].x - peaks[0].x;
  const lastBarExtraLift = Math.max(TREND_LAST_BAR_EXTRA_MIN, chartHeight * TREND_LAST_BAR_EXTRA_RATIO);
  const valleyY = (index) => {
    const y = peaks[index].y - trendOffsetY;
    if (index === barCount - 1) return y - lastBarExtraLift;
    return y;
  };
  const peakY = (fromIndex, toIndex) => (valleyY(fromIndex) + valleyY(toIndex)) / 2 - swing;

  const linePoints = [];
  const firstPeak = { x: gapX(peaks, 0, 1), y: peakY(0, 1) };

  linePoints.push({
    x: Math.max(0, firstPeak.x - barSpan * TREND_START_LEAD_RATIO),
    y: firstPeak.y + swing * 0.85,
  });
  linePoints.push(firstPeak);

  for (let i = 1; i < barCount - 1; i += 1) {
    linePoints.push({ x: peaks[i].x, y: valleyY(i) });
    if (i < barCount - 2) {
      linePoints.push({ x: gapX(peaks, i, i + 1), y: peakY(i, i + 1) });
    }
  }

  const lastBar = { x: peaks[barCount - 1].x, y: valleyY(barCount - 1) };
  const tipBase = {
    x: lastBar.x + barSpan * tipDxRatio,
    y: lastBar.y - swing * tipDySwing - arrowExtraLift,
  };

  const baseDx = tipBase.x - lastBar.x;
  const baseDy = tipBase.y - lastBar.y;
  const baseLen = Math.hypot(baseDx, baseDy) || 1;
  const dirX = baseDx / baseLen;
  const dirY = baseDy / baseLen;
  const perpX = -dirY;
  const perpY = dirX;

  // 방향(dir)은 유지, 수직 방향으로만 위치 이동 → 머리 회전 없음
  const shiftX = barSpan * tipShift.xRatio;
  const shiftY = tipShift.yPx;
  const perpShift = shiftX * perpX + shiftY * perpY;
  const tip = {
    x: tipBase.x + perpX * perpShift,
    y: tipBase.y + perpY * perpShift,
  };

  const segDx = tip.x - lastBar.x;
  const segDy = tip.y - lastBar.y;
  const segLen = Math.hypot(segDx, segDy) || 1;
  const segDirX = segDx / segLen;
  const segDirY = segDy / segLen;
  const markerInset = markerSize * TREND_MARKER_INSET_RATIO;
  const maxLineRatio = Math.max(0.2, 1 - markerInset / segLen - 0.02);
  const lineRatio = Math.min(endTailLineRatio, maxLineRatio);
  const lineEnd = {
    x: lastBar.x + segDx * lineRatio,
    y: lastBar.y + segDy * lineRatio,
  };

  linePoints.push(lastBar);
  linePoints.push(lineEnd);

  return {
    linePoints,
    arrowCapPoints: [lineEnd, tip],
    tip,
    markerOrientDeg: (Math.atan2(baseDy, baseDx) * 180) / Math.PI,
  };
}

function getPolylineLength(points) {
  let length = 0;
  for (let i = 1; i < points.length; i += 1) {
    length += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  return length;
}

function Ilkook2() {
  const sectionRef = useRef(null);
  const barsRef = useRef(null);
  const trendChartRef = useRef(null);
  const barFillRefs = useRef([]);
  const [isVisible, setIsVisible] = useState(false);
  const [trendPoints, setTrendPoints] = useState("");
  const [trendPathLength, setTrendPathLength] = useState(0);
  const [trendArrowCapPoints, setTrendArrowCapPoints] = useState("");
  const [trendArrowMarkerSize, setTrendArrowMarkerSize] = useState(TREND_ARROW_MARKER_MIN);
  const [trendMarkerOrientDeg, setTrendMarkerOrientDeg] = useState(0);
  const [trendViewBox, setTrendViewBox] = useState({ w: 0, h: 0 });
  const [trendGradient, setTrendGradient] = useState({ x1: 0, x2: 0 });
  const [trendRevealed, setTrendRevealed] = useState(false);
  const trendRevealedRef = useRef(false);
  const svgId = useId().replace(/:/g, "");
  const gradId = `ilkook2-trend-grad-${svgId}`;
  const markerId = `ilkook2-trend-marker-${svgId}`;
  const markTrendRevealed = useCallback(() => {
    if (trendRevealedRef.current) return;
    trendRevealedRef.current = true;
    setTrendRevealed(true);
  }, []);

  const updateTrendGeometry = useCallback(() => {
    const barsEl = barsRef.current;
    const tracks = barFillRefs.current.filter(Boolean);
    if (!barsEl || tracks.length !== REVENUE_DATA.length) return;

    const barsRect = barsEl.getBoundingClientRect();
    const plotHeight = barsRect.height - 20;
    if (barsRect.width < 1 || plotHeight < 1) return;

    const peaks = tracks.map((track) => {
      const rect = track.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2 - barsRect.left,
        y: rect.top - barsRect.top,
      };
    });

    const markerSize = getTrendArrowMarkerSize(barsRect.width);
    const { linePoints, arrowCapPoints, tip, markerOrientDeg } = buildZigzagTrendPoints(
      peaks,
      plotHeight,
      barsRect.width,
      markerSize,
    );
    if (!tip) return;

    setTrendPoints(linePoints.map((p) => `${p.x},${p.y}`).join(" "));
    setTrendArrowCapPoints(arrowCapPoints.map((p) => `${p.x},${p.y}`).join(" "));
    setTrendPathLength(getPolylineLength([...linePoints, tip]));
    setTrendArrowMarkerSize(markerSize);
    setTrendMarkerOrientDeg(markerOrientDeg);
    setTrendViewBox({ w: barsRect.width, h: plotHeight });
    setTrendGradient({ x1: linePoints[0].x, x2: tip.x });
  }, []);

  const setBarTrackRef = useCallback(
    (index) => (el) => {
      barFillRefs.current[index] = el;
      if (el && barFillRefs.current.filter(Boolean).length === REVENUE_DATA.length) {
        requestAnimationFrame(updateTrendGeometry);
      }
    },
    [updateTrendGeometry],
  );

  useLayoutEffect(() => {
    updateTrendGeometry();
    const raf = requestAnimationFrame(updateTrendGeometry);

    const barsEl = barsRef.current;
    if (!barsEl) {
      return () => cancelAnimationFrame(raf);
    }

    const observer = new ResizeObserver(() => {
      updateTrendGeometry();
    });
    observer.observe(barsEl);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [updateTrendGeometry]);

  useEffect(() => {
    if (!isVisible) return undefined;

    const frame = requestAnimationFrame(() => {
      updateTrendGeometry();
    });
    const retry = window.setTimeout(updateTrendGeometry, 100);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(retry);
    };
  }, [isVisible, updateTrendGeometry]);

  useEffect(() => {
    if (!isVisible || trendRevealedRef.current) return undefined;

    const timer = window.setTimeout(markTrendRevealed, TREND_REVEAL_DELAY_MS + TREND_REVEAL_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [isVisible, markTrendRevealed]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const markVisible = () => {
      setIsVisible(true);
      observer.disconnect();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          markVisible();
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(section);

    const rect = section.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > window.innerHeight * 0.15;
    if (inView) {
      markVisible();
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`${styles.ilkook2} ${isVisible ? styles["is-visible"] : ""}`}
      style={{
        backgroundColor: "#F0F1F6",
      }}
    >
      <div className={styles.nav}>
        <Nav title="ILKOOK MARKETING" index={1} />
      </div>
      <div className={styles.content}>
        <div className={styles.left}>
          <div className={styles.text}>
            <SectionHead label="WHO WE ARE" theme="on-light">
              <p>
                데이터의 깊이로,
                <br />
                마케팅의 <span>높이</span>를 만듭니다
              </p>
            </SectionHead>
            <div className={styles.des}>
              <p>
                일국마케팅은 2022년 설립 이후 보험마케팅 및 TM기반 DB 상담 인프라 사업을 성공적으로 개시하였습니다.
                <br />
                고객의 신뢰를 바탕으로 지속적인 실적 향상과 조직 성장을 이루어왔으며, 고품질 DB와 다양한 마케팅 채널을
                구축하여 업계를 선도하고 있습니다.
              </p>
            </div>
          </div>
          <div className={styles.graph}>
            <div className={styles["graph-header"]}>
              <h3 className={styles["graph-title"]}>REVENUE GROWTH</h3>
              <p className={styles["graph-unit"]}>단위 : 억 원</p>
            </div>
            <div className={styles.chart}>
              <div className={styles.bars} ref={barsRef}>
                {REVENUE_DATA.map((item, index) => (
                  <div
                    className={`${styles["bar-item"]} ${item.year === 2026 ? styles["bar-item-highlight"] : ""}`}
                    key={item.year}
                    style={BAR_ANIMATION_STYLES[index]}
                  >
                    <span className={styles["bar-value"]}>{item.value}</span>
                    <div ref={setBarTrackRef(index)} className={styles["bar-track"]}>
                      <div
                        className={styles["bar-fill"]}
                        style={{
                          height: `calc(var(--bar-max-height) * ${item.value / MAX_REVENUE})`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                    <span className={styles["bar-year"]}>{item.year}</span>
                  </div>
                ))}
                <div
                  ref={trendChartRef}
                  className={`${styles["trend-chart"]} ${trendRevealed ? styles["trend-chart-revealed"] : ""}`}
                  aria-hidden="true"
                  style={{
                    "--trend-reveal-delay": `${TREND_REVEAL_DELAY_MS}ms`,
                    "--trend-reveal-duration": `${TREND_REVEAL_DURATION_MS}ms`,
                    "--trend-path-length": trendPathLength,
                  }}
                >
                  {isVisible && trendViewBox.w > 0 && trendViewBox.h > 0 && trendPoints && trendPathLength > 0 ? (
                    <svg
                      className={styles["trend-svg"]}
                      viewBox={`0 0 ${trendViewBox.w} ${trendViewBox.h}`}
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient
                          id={gradId}
                          gradientUnits="userSpaceOnUse"
                          x1={trendGradient.x1}
                          y1="0"
                          x2={trendGradient.x2}
                          y2="0"
                        >
                          <stop offset="0%" stopColor="#DAE4FD" />
                          <stop offset="100%" stopColor="#3776FF" />
                        </linearGradient>
                        <marker
                          id={markerId}
                          markerUnits="userSpaceOnUse"
                          viewBox={`0 0 ${trendArrowMarkerSize} ${trendArrowMarkerSize}`}
                          markerWidth={trendArrowMarkerSize}
                          markerHeight={trendArrowMarkerSize}
                          refX={trendArrowMarkerSize * 0.92}
                          refY={trendArrowMarkerSize / 2}
                          orient={trendMarkerOrientDeg}
                          overflow="visible"
                        >
                          <path d={buildRoundedArrowMarkerPath(trendArrowMarkerSize)} fill="#3776FF" />
                        </marker>
                      </defs>
                      <polyline className={styles["trend-line-bg"]} points={trendPoints} fill="none" />
                      <polyline
                        className={styles["trend-line-fg"]}
                        points={trendPoints}
                        fill="none"
                        stroke={`url(#${gradId})`}
                        onAnimationEnd={markTrendRevealed}
                      />
                      {trendRevealed && trendArrowCapPoints ? (
                        <polyline
                          className={styles["trend-arrow-marker"]}
                          points={trendArrowCapPoints}
                          fill="none"
                          stroke="transparent"
                          markerEnd={`url(#${markerId})`}
                        />
                      ) : null}
                    </svg>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.right}>
          <img src={ilkook2Company.src} alt="Ilkook Marketing" />
        </div>
      </div>
    </section>
  );
}

export default Ilkook2;
