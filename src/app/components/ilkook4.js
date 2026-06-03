"use client";

import { useEffect, useRef, useState } from "react";
import Nav from "./nav";
import SectionHead from "./SectionHead";
import CountUp from "./CountUp";
import styles from "../styles/pages/ilkook4.module.scss";
import { ilkook4Main } from "../../../public/assets/images/index";

/** 배열 순서 = 타임라인·모바일 노출 순서 / gridArea = 데스크톱 2×2 위치 */
const STATS = [
  {
    id: "db-sales",
    label: "DB SALES",
    end: 200000,
    suffix: "+",
    useComma: true,
    des: "2025년까지 누적 판매 DB",
    gridArea: "stat1",
    timelineOrder: 0,
  },
  {
    id: "telemarketers",
    label: "TELEMARKETERS",
    end: 100,
    suffix: "명",
    useComma: false,
    des: "전국 센터 상주 및 실시간 운영",
    gridArea: "stat3",
    timelineOrder: 1,
  },
  {
    id: "growth",
    label: "GROWTH RATE",
    end: 62,
    suffix: "%",
    useComma: false,
    des: "연 평균 성장률 (2023-2025)",
    gridArea: "stat2",
    timelineOrder: 2,
  },
  {
    id: "centers",
    label: "CENTERS",
    end: 7,
    suffix: "개",
    useComma: false,
    des: "전국 운영 센터 수",
    gridArea: "stat4",
    timelineOrder: 3,
  },
];

/** 헤더·비주얼 이후 스탯 타임라인 시작 */
const STAT_CHAIN_START_MS = 550;
/** 박스 slide-up 간격 (겹치며 이어짐) */
const STAT_STAGGER_MS = 280;
const STAT_ENTER_DURATION_MS = 900;
/** Count-up 재생 시간 */
const COUNT_DURATION_MS = 750;

function buildStatTimelineStyles(count, startMs, enterDurationMs, staggerMs, countDurationMs) {
  return Array.from({ length: count }, (_, index) => {
    const delayMs = startMs + index * staggerMs;
    return {
      "--stat-enter-duration": `${enterDurationMs}ms`,
      "--stat-enter-delay": `${delayMs}ms`,
      countDelay: delayMs,
      countDuration: countDurationMs,
    };
  });
}

const STAT_TIMELINE_STYLES = buildStatTimelineStyles(
  STATS.length,
  STAT_CHAIN_START_MS,
  STAT_ENTER_DURATION_MS,
  STAT_STAGGER_MS,
  COUNT_DURATION_MS,
);

function Ilkook4() {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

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
    <section ref={sectionRef} className={`${styles.ilkook4} ${isVisible ? styles["is-visible"] : ""}`}>
      <div className={styles.nav}>
        <Nav title="ILKOOK MARKETING" index={3} />
      </div>

      <div className={styles.content}>
        <div className={styles.head}>
          <SectionHead label="OUR IMPACT" theme="on-light">
            <p>
              숫자로 증명하는 <span>일국마케팅</span>의 성과
            </p>
          </SectionHead>
          <p className={styles.des}>
            2022년부터 누적된 데이터, 100명의 전문 상담사, 7개 센터 운영망.
            <br />
            일국마케팅의 임팩트를 한 번에 보여드립니다.
          </p>
        </div>

        <div className={styles.main}>
          <div className={styles.visual} aria-hidden="true">
            <img src={ilkook4Main.src} alt="" />
          </div>

          <ul className={styles.stats}>
            {STATS.map((item, index) => (
              <li
                key={item.id}
                className={styles.stat}
                style={{
                  gridArea: item.gridArea,
                  "--stat-order": item.timelineOrder,
                  "--stat-enter-duration": STAT_TIMELINE_STYLES[index]["--stat-enter-duration"],
                  "--stat-enter-delay": STAT_TIMELINE_STYLES[index]["--stat-enter-delay"],
                }}
              >
                <p className={styles.statLabel}>{item.label}</p>
                <div className={styles.statValueWrapper}>
                  <p className={styles.statValue}>
                    <CountUp
                      end={item.end}
                      suffix={item.suffix}
                      useComma={item.useComma}
                      active={isVisible}
                      delay={STAT_TIMELINE_STYLES[index].countDelay}
                      duration={STAT_TIMELINE_STYLES[index].countDuration}
                    />
                  </p>
                  <p className={styles.statDes}>{item.des}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default Ilkook4;
