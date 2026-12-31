"use client";

import { useState } from "react";
import { LoopVideo, PauseButton } from "@/components/brand/LoopVideo";
import styles from "./landing.module.css";

/** Three dances side by side, with one pause button. Phones show, and download, only two. */
export function DanceFloor() {
  const [paused, setPaused] = useState(false);
  return <>
    <div className={styles.floor}>
      {["itaunas-pista", "inauguracao-pista", "roda-pista"].map((name) => <LoopVideo key={name} src={`/videos/${name}`} poster={`/images/marca/${name}.webp`} group={{ paused, setPaused }} />)}
    </div>
    <PauseButton paused={paused} setPaused={setPaused} label="bailes de forró" />
  </>;
}
