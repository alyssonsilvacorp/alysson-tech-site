"use client";
import { useState } from "react";
import styles from "./DeboraMultilink.module.css";
const scenes = ["house", "interior", "car", "car-interior", "motorcycle", "motorcycle-detail"] as const;
export default function DeboraBackground() {
  const [paused, setPaused] = useState(false);
  return <>
    <div className={`${styles.backdrop} ${paused ? styles.paused : ""}`} aria-hidden="true">
      {scenes.map((scene) => <span key={scene} className={styles.scene} style={{ backgroundImage: `url("/debora/cinematic/${scene}.webp")` }} />)}
    </div>
    <button type="button" className={styles.motionButton} aria-label={paused ? "Reproduzir fundo animado" : "Pausar fundo animado"} aria-pressed={paused} onClick={() => setPaused((value) => !value)} title={paused ? "Reproduzir fundo animado" : "Pausar fundo animado"}>
      <span aria-hidden="true" className={paused ? styles.playIcon : styles.pauseIcon} />
    </button>
  </>;
}
