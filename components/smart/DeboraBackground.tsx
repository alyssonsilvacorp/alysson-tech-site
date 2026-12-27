import styles from "./DeboraMultilink.module.css";
const scenes = ["house", "interior", "car", "car-interior", "motorcycle", "motorcycle-detail"] as const;
export default function DeboraBackground() {
  return <div className={styles.backdrop} aria-hidden="true">
    {scenes.map((scene) => <span key={scene} className={styles.scene} style={{ backgroundImage: `url("/debora/cinematic/${scene}.webp")` }} />)}
  </div>;
}
