"use client";

import { useEffect, useRef, useState } from "react";
import Nav from "./nav";
import styles from "../styles/pages/ilkook5.module.scss";
import { ilkook5Bg, ilkook5Text, ilkook5ExportIcon, ilkook5QR } from "../../../public/assets/images/index";

const CONTACTS = [
  {
    id: "office",
    label: "HEAD OFFICE",
    children: <p className={styles.cardText}>서울 영등포구 양산로 91 리드원센터 414호</p>,
  },
  {
    id: "mail",
    label: "PARTNERSHIP MAIL",
    children: (
      <a className={styles.cardLink} href="mailto:ilkook2207@gmail.com">
        ilkook2207@gmail.com
      </a>
    ),
  },
  {
    id: "kakao",
    label: "KAKAO CHANNEL",
    hasQr: true,
    children: (
      <a className={styles.cardLink} href="https://pf.kakao.com/_MWFTX" target="_blank" rel="noopener noreferrer">
        카카오 채널 이동
        <img src={ilkook5ExportIcon.src} alt="" className={styles.exportIcon} width={24} height={24} aria-hidden />
      </a>
    ),
  },
  {
    id: "phone",
    label: "PHONE",
    children: (
      <p className={styles.cardText}>
        <span className={styles.phoneNumber}>02 - 6958 - 9333</span>
        <span className={styles.phoneHours}> · 평일 09:00 - 18:00</span>
      </p>
    ),
  },
];

const CARD_CHAIN_START_MS = 550;
const CARD_STAGGER_MS = 280;
const CARD_ENTER_DURATION_MS = 900;

function buildCardTimelineStyles(count, startMs, durationMs, staggerMs) {
  return Array.from({ length: count }, (_, index) => ({
    "--card-enter-duration": `${durationMs}ms`,
    "--card-enter-delay": `${startMs + index * staggerMs}ms`,
  }));
}

const CARD_TIMELINE_STYLES = buildCardTimelineStyles(
  CONTACTS.length,
  CARD_CHAIN_START_MS,
  CARD_ENTER_DURATION_MS,
  CARD_STAGGER_MS,
);

function Ilkook5() {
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
    <section
      ref={sectionRef}
      className={`${styles.ilkook5} ${isVisible ? styles["is-visible"] : ""}`}
      style={{
        backgroundImage: `url(${ilkook5Bg.src})`,
      }}
    >
      <div className={styles.nav}>
        <Nav title="ILKOOK MARKETING" index={4} />
      </div>

      <div className={styles.content}>
        <div className={styles.hero}>
          <div className={styles.title}>
            <img src={ilkook5Text.src} alt="Let's build the next chapter together." />
          </div>
          <p className={styles.des}>일국마케팅과 함께, 데이터 마케팅의 다음 페이지를 만들어 갑니다.</p>
        </div>

        <ul className={styles.cards}>
          {CONTACTS.map((item, index) => (
            <li
              key={item.id}
              className={`${styles.card} ${item.hasQr ? styles.cardWithQr : ""}`}
              style={CARD_TIMELINE_STYLES[index]}
            >
              <div className={styles.cardMain}>
                <p className={styles.cardLabel}>{item.label}</p>
                <div className={styles.cardBody}>{item.children}</div>
              </div>
              {item.hasQr ? (
                <div className={styles.qrBox}>
                  <img src={ilkook5QR.src} alt="카카오 채널 QR" className={styles.qr} />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default Ilkook5;
