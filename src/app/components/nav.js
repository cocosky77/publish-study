import styles from "../styles/pages/nav.module.scss";

function Nav({ title = "ILKOOK MARKETING", index = 0 }) {
  const displayNumber = String(index + 1).padStart(2, "0");
  const isActiveTone = index === 0 || index === 2;

  return (
    <div className={`${styles.nav} ${isActiveTone ? "" : styles.inactive}`}>
      <p className={styles.title}>{title}</p>
      <p className={styles.number}>{displayNumber}</p>
    </div>
  );
}

export default Nav;
