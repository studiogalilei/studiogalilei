"use client";

/* eslint-disable @next/next/no-img-element -- same markup as the original page */
import { useState } from "react";
import { track } from "./tracking";

const YOUTUBE_ID = "mQbmB6kRgSw";
const LABEL = "Guarda il video di Cristiano, BeaVita Tours";

/** Cristiano's interview: its preview, replaced by the YouTube player (no-cookie) on click. */
export function InterviewVideo() {
  const [playing, setPlaying] = useState(false);
  if (playing)
    return (
      <iframe
        className="vf"
        title={LABEL}
        src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?autoplay=1&rel=0`}
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
      />
    );
  return (
    <button
      type="button"
      className="vplay"
      aria-label={LABEL}
      onClick={() => {
        setPlaying(true);
        track("video_play", { video: "beavita" });
      }}
    >
      <img
        loading="lazy"
        src="/images/gestionale-tour-operator/video-beavita.jpg"
        alt="Cristiano di BeaVita Tours intervistato a Venezia"
        width="1280"
        height="720"
      />
      <span className="play" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="#0621AC">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
    </button>
  );
}
