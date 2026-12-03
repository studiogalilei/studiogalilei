"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "./tracking";

/** The "in 40 secondi" video: plays muted while it is on screen, with its own audio button. */
export function DayVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const v = video.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (es) => (es[0].isIntersecting ? v.play().catch(() => {}) : v.pause()),
      { threshold: 0.5 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const v = video.current!;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted) {
      v.currentTime = 0;
      v.play().catch(() => {});
      track("video_unmute");
    }
  };

  return (
    <>
      <video
        ref={video}
        className="vf"
        src="/images/gestionale-tour-operator/tappee-40-secondi.mp4"
        poster="/images/gestionale-tour-operator/tappee-40-secondi.jpg"
        muted
        loop
        playsInline
        preload="auto"
        controls
        aria-label="Video: come funziona Touris"
        // the native controls can unmute too: the button follows
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
      />
      <button type="button" className="unmute" aria-pressed={!muted} onClick={toggle}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          aria-hidden="true"
        >
          <path d="M11 5L6 9H3v6h3l5 4z" />
          <path d="M16 9a5 5 0 010 6M19 6a9 9 0 010 12" />
        </svg>
        <span>{muted ? "Attiva audio" : "Disattiva audio"}</span>
      </button>
    </>
  );
}
