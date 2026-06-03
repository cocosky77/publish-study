import Nav from "./nav";
import styles from "../styles/pages/ilkook1.module.scss";
import { ilkook1Text, ilkook1Bg } from "../../../public/assets/images/index";

function Ilkook1() {
  return (
    <section
      className={styles.ilkook1}
      style={{
        backgroundImage: `url(${ilkook1Bg.src})`,
      }}
    >
      <div className={`${styles.nav} anim-nav-enter`}>
        <Nav title="ILKOOK MARKETING" index={0} />
      </div>
      <div className={styles.main}>
        <div className={styles.text}>
          <div className={`${styles.sub} anim-fade-up anim-delay-200`}>
            <p>일국마케팅은 데이터의 깊이로, 마케팅의 높이를 만듭니다</p>
          </div>
          <div className={`${styles.title} anim-fade-up anim-delay-450`}>
            {/* === 타이틀 메인 === */}
            <img src={ilkook1Text.src} alt="Ilkook Marketing" />
          </div>
        </div>
        <div className="anim-fade-up anim-delay-700">
          <div className="btn-pill btn-pill--bounce">
            <h1>View Details</h1>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Ilkook1;
