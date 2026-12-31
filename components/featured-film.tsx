"use client";

import { useEffect, useRef, useState } from "react";

const TRAILER_SRC = "/media/agam-trailer.mp4";
const TRAILER_POSTER = "/media/agam-trailer-poster.webp";
const DRIVE_URL = "https://drive.google.com/file/d/12sE59_Nx-dq7OweHw0eL5VEFagL2eb-9/view";

export default function FeaturedFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const userMutedRef = useRef(false);
  const [muted, setMuted] = useState(false);
  const [awaitingAudioClick, setAwaitingAudioClick] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let active = true;

    function unlockAudio() {
      const current = videoRef.current;
      if (!active || !current || userMutedRef.current) return;
      current.muted = false;
      current.volume = 1;
      current.play().catch(() => {});
      setMuted(false);
      setAwaitingAudioClick(false);
    }

    function syncVolume() {
      const current = videoRef.current;
      if (!active || !current) return;
      const isEffectivelyMuted = current.muted || current.volume === 0;
      setMuted(isEffectivelyMuted);
      if (!isEffectivelyMuted) {
        setAwaitingAudioClick(false);
      }
    }

    async function startLoopingPlayback() {
      const current = videoRef.current;
      if (!active || !current) return;
      current.loop = true;
      current.volume = 1;
      current.muted = false;
      try {
        await current.play();
        if (!active) return;
        setMuted(false);
        setAwaitingAudioClick(false);
      } catch {
        if (!active) return;
        // Browsers block unmuted autoplay before interaction; start muted loop and unmute on first interaction.
        current.muted = true;
        setMuted(true);
        setAwaitingAudioClick(true);
        current.play().catch(() => {});
        window.addEventListener("pointerdown", unlockAudio, { once: true });
        window.addEventListener("keydown", unlockAudio, { once: true });
      }
    }

    video.addEventListener("volumechange", syncVolume);
    startLoopingPlayback();

    return () => {
      active = false;
      video.removeEventListener("volumechange", syncVolume);
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, []);

  function toggleAudio() {
    const video = videoRef.current;
    if (!video) return;
    if (video.muted || video.volume === 0) {
      userMutedRef.current = false;
      video.muted = false;
      if (video.volume === 0) video.volume = 1;
      video.play().catch(() => {});
      setMuted(false);
      setAwaitingAudioClick(false);
    } else {
      userMutedRef.current = true;
      video.muted = true;
      setMuted(true);
      setAwaitingAudioClick(false);
    }
  }

  return <section className="section featured-film-section" id="featured-film">
    <div className="wrap featured-film-grid">
      <div className="featured-film-copy">
        <p className="eyebrow">Featured Trailer · Coming Soon</p>
        <h2><em>AGAM</em></h2>
        <p className="featured-film-quote">
          “Kitabon mein duniya dhundi aur duniya mein khud ko… Kaun hoon main. Main Agam hoon.”
        </p>
        <p className="featured-film-summary">
          Ratnagam Talkies presents <strong>AGAM</strong>, in collaboration with Naye Rahi — an upcoming narrative production uniting live-action performance with AI cinematography.
        </p>
        <dl className="entry-meta featured-film-meta">
          <div><dt>Written, Produced &amp; Directed</dt><dd>Agam Anand</dd></div>
          <div><dt>AI Cinematography &amp; Editing</dt><dd>Jatin Baranwal</dd></div>
          <div><dt>Collaboration</dt><dd>Naye Rahi</dd></div>
        </dl>
        <div className="featured-film-actions">
          <button
            type="button"
            className="button solid"
            aria-pressed={!muted}
            onClick={toggleAudio}
          >
            {muted ? "Enable Sound" : "Mute Audio"}
          </button>
          <a className="button outline" href={DRIVE_URL} target="_blank" rel="noreferrer">Watch Full Version</a>
          <a className="text-link" href="/author">Meet the Team</a>
        </div>
        {awaitingAudioClick && <p className="featured-film-note" role="status">Your browser muted initial playback — click anywhere or press Enable Sound to hear audio.</p>}
      </div>
      <div className="featured-film-media">
        <div className="featured-film-player">
          <video
            ref={videoRef}
            src={TRAILER_SRC}
            poster={TRAILER_POSTER}
            autoPlay
            loop
            playsInline
            controls
            preload="auto"
            aria-label="AGAM — Ratnagam Talkies Trailer"
          />
        </div>
      </div>
    </div>
  </section>;
}
