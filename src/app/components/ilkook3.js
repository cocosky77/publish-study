"use client";

import { useEffect, useRef, useState } from "react";
import Nav from "./nav";
import SectionHead from "./SectionHead";
import Ilkook3Modal from "./Ilkook3Modal";
import styles from "../styles/pages/ilkook3.module.scss";
import { ilkook3_1, ilkook3_2, ilkook3_3, ilkook3_4 } from "../../../public/assets/images/index";

const CAPABILITIES = [
  {
    image: ilkook3_1,
    tit: "TELEMARKETING",
    title: "텔레마케팅",
    des: "보험 마케팅 및 TM기반의 DB 상담 인프라 사업을 주로 실행",
  },
  {
    image: ilkook3_2,
    tit: "NEW BUSINESS",
    title: "제휴 영업 및 신규 사업",
    des: "보험사 CPA 마케팅 및 제휴처 발굴, 신규 서비스 및 플랫폼 확장",
  },
  {
    image: ilkook3_3,
    tit: "AUTO INSURANCE",
    title: "다이렉트 자동차보험 광고",
    des: "자동차 보험 마케팅 및 가입센터 운영",
  },
  {
    image: ilkook3_4,
    tit: "AI DEVELOPMENT",
    title: "AI 개발",
    des: "콜센터 운영에 효율적인 AI 기술 개발",
  },
];

/** ilkook2와 동일 — 글씨(0.2s) · 버튼(0.45s) · 박스 시작(0.7s) — delay는 SCSS */
const BOX_CHAIN_START_MS = 700;

/** 박스 1개 fade-up 재생 시간 (ilkook2 .text/.graph 와 동일 0.9s) */
const BOX_ENTER_DURATION_MS = 900;
/** 다음 박스 시작 간격 — duration보다 짧게 두어 애니메이션이 겹치며 부드럽게 이어짐 */
const BOX_STAGGER_MS = 280;

function buildBoxAnimationStyles(count, startMs, durationMs, staggerMs) {
  return Array.from({ length: count }, (_, index) => ({
    "--box-enter-duration": `${durationMs}ms`,
    "--box-enter-delay": `${startMs + index * staggerMs}ms`,
  }));
}

const BOX_ANIMATION_STYLES = buildBoxAnimationStyles(
  CAPABILITIES.length,
  BOX_CHAIN_START_MS,
  BOX_ENTER_DURATION_MS,
  BOX_STAGGER_MS,
);

function Ilkook3() {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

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
    <>
      <section
        ref={sectionRef}
        className={`${styles.ilkook3} ${isVisible ? styles["is-visible"] : ""}`}
        style={{
          backgroundImage: "linear-gradient(180deg, #04102E 0%, #15388C 100%)",
        }}
      >
        <div className={styles.nav}>
          <Nav title="ILKOOK MARKETING" index={2} />
        </div>
        <div className={styles.content}>
          <div className={styles.top}>
            <div className={`${styles.left} ${styles.head}`}>
              <SectionHead label="WHAT WE DO" theme="on-dark" className="section-head--compact-mobile">
                <p>
                  4가지 핵심 역량으로
                  <br />
                  <span>고객의 마케팅</span>을 가속화합니다
                </p>
              </SectionHead>
            </div>
            <div className={styles.right}>
              <div className={styles.cta}>
                <button
                  type="button"
                  className="btn-pill btn-pill--hover-invert btn-pill--fluid-mobile"
                  onClick={() => setIsModalOpen(true)}
                >
                  퍼미션 DB 라인업 상세보기
                </button>
              </div>
            </div>
          </div>
          <div className={styles.bottom}>
            {CAPABILITIES.map((item, index) => (
              <div className={styles.box} key={item.tit} style={BOX_ANIMATION_STYLES[index]}>
                <div className={styles.img}>
                  <img src={item.image.src} alt={item.title} />
                </div>
                <div className={styles.text}>
                  <div className={styles.tit}>
                    <p>{item.tit}</p>
                  </div>
                  <div className={styles.title}>
                    <p>{item.title}</p>
                  </div>
                  <div className={styles.des}>
                    <p>{item.des}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Ilkook3Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}

export default Ilkook3;
