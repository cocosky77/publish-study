import Ilkook1 from "./components/ilkook1";
import Ilkook2 from "./components/ilkook2";
import Ilkook3 from "./components/ilkook3";
import Ilkook4 from "./components/ilkook4";
import Ilkook5 from "./components/ilkook5";
import styles from "./page.module.scss";

export default function Home() {
  return (
    <div className={styles.home}>
      <Ilkook1 />
      <Ilkook2 />
      <Ilkook3 />
      <Ilkook4 />
      <Ilkook5 />
    </div>
  );
}
