"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import styles from "../styles/components/ilkook3Modal.module.scss";

const INTRO_TEXT =
  "퍼미션 DB는 보장분석에 대한 고객의 사전 동의와 2회의 콜 검증을 통해 생성된,<br /><span>방문 상담까지 가능한 보험 상담 전용 DB입니다.</span>";

const REGION_LINES = ["전국 모든 지역 고객 데이터 포함", "지역별 맞춤 마케팅 전략 수립 가능"];

const LINEUP_ITEMS = [
  {
    id: "general",
    title: "일반 퍼미션 DB",
    ageTitle: "가능 연령대",
    ageLines: ["64년생 - 95년생", "30대 후반부터 60대까지 폭넓은 연령층"],
  },
  {
    id: "senior",
    title: "시니어(실버) 퍼미션 DB",
    ageTitle: "가능 연령대",
    ageLines: ["55년생 - 63년생", "60대 중반부터 70대 초반 타겟"],
  },
  {
    id: "female",
    title: "일반(여성) 퍼미션 DB",
    ageTitle: "가능 연령대",
    ageLines: ["30 - 40대", "만 1~3세 자녀가 있는 여성 대상"],
  },
];

/** SCSS $modal-dim 과 동일하게 유지 */
const MODAL_DIM_COLOR = "rgba(0, 0, 0, 0.5)";

const EASE_OUT = [0.22, 1, 0.36, 1];

/** 딤: opacity가 아니라 backgroundColor만 변경 (겹쳐서 색이 안 먹는 문제 방지) */
const rootVariants = {
  hidden: { backgroundColor: "rgba(0, 0, 0, 0)" },
  visible: { backgroundColor: MODAL_DIM_COLOR },
  exit: { backgroundColor: "rgba(0, 0, 0, 0)" },
};

const panelVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 12 },
};

function Ilkook3Modal({ isOpen, onClose }) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    document.body.classList.toggle("modal-open", isOpen);

    return () => {
      document.body.classList.remove("modal-open");
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (typeof document === "undefined") {
    return null;
  }

  const rootTransition = prefersReducedMotion ? { duration: 0 } : { duration: 0.25, ease: EASE_OUT };

  const panelTransition = prefersReducedMotion ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT };

  return createPortal(
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          key="ilkook3-modal-root"
          className={styles.root}
          role="presentation"
          variants={rootVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={rootTransition}
          onClick={onClose}
        >
          <motion.div
            id="ilkook3-modal"
            className={styles.ilkook3Modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ilkook3-modal-title"
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={panelTransition}
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.header}>
              <div className={styles.heading}>
                <p className={styles.brand}>일국마케팅</p>
                <h2 id="ilkook3-modal-title" className={styles.subtitle}>
                  퍼미션 DB 라인업
                </h2>
              </div>
              <button type="button" className={styles.close} onClick={onClose} aria-label="닫기">
                <span aria-hidden="true">×</span>
              </button>
            </header>

            <div className={styles.body}>
              <div className={styles.intro}>
                <p dangerouslySetInnerHTML={{ __html: INTRO_TEXT }} />
              </div>

              <ul className={styles.cards}>
                {LINEUP_ITEMS.map((item) => (
                  <li key={item.id} className={styles.card}>
                    <h3 className={styles.cardTitle}>{item.title}</h3>
                    <div className={styles.cardDivider} />
                    <div className={styles.cardGrid}>
                      <div className={styles.col}>
                        <strong>{item.ageTitle}</strong>
                        {item.ageLines.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                      </div>
                      <div className={styles.col}>
                        <strong>전국 지역 대상</strong>
                        {REGION_LINES.map((line) => (
                          <p key={`${item.id}-${line}`}>{line}</p>
                        ))}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

export default Ilkook3Modal;
