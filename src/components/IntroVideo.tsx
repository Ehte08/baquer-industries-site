import { useCallback, useEffect, useRef, useState } from "react";
import { markIntroSeen } from "@/lib/intro";

/**
 * Full-screen promo video shown once in front of the site.
 *
 * The site itself is not mounted until this finishes (see main.tsx), so its
 * own loader and reveal animations play after the video instead of behind it.
 * The video is muted, which is what lets phones start it without a tap. If a
 * browser blocks it anyway, a tap-to-play button appears, and if the file
 * cannot play at all the visitor is passed straight through to the site.
 */
interface IntroVideoProps {
  onDone: () => void;
}

/** If playback has not begun by now, stop waiting and show the site. */
const START_TIMEOUT_MS = 6000;
/** Fade out when the video ends or is skipped. */
const FADE_MS = 450;

export function IntroVideo({ onDone }: IntroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);
  const leavingRef = useRef(false);
  const [leaving, setLeaving] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);

  const finish = useCallback(() => {
    if (leavingRef.current) return;
    leavingRef.current = true;
    setLeaving(true);
    window.setTimeout(onDone, FADE_MS);
  }, [onDone]);

  useEffect(() => {
    markIntroSeen();

    // The three.js chunk is the heaviest part of the site. Fetch it while the
    // video plays so the loader that follows has nothing left to wait for.
    void import("@/three/SceneCanvas").catch(() => undefined);

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    window.addEventListener("keydown", onKey);

    const timer = window.setTimeout(() => {
      if (!startedRef.current) finish();
    }, START_TIMEOUT_MS);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [finish]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    const p = v.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => setNeedsTap(true));
    }
  }, []);

  return (
    <div
      role="dialog"
      aria-label="Baquer Industries intro video"
      className="fixed inset-0 z-[100] bg-canvas text-ink"
      style={{
        opacity: leaving ? 0 : 1,
        transition: `opacity ${FADE_MS}ms ease`,
      }}
    >
      <video
        ref={videoRef}
        src="/intro/intro.mp4"
        poster="/intro/poster.jpg"
        muted
        playsInline
        autoPlay
        preload="auto"
        className="block h-full w-full object-contain"
        onPlaying={() => {
          startedRef.current = true;
          setNeedsTap(false);
        }}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (barRef.current && el.duration) {
            barRef.current.style.width = `${(el.currentTime / el.duration) * 100}%`;
          }
        }}
        onEnded={finish}
        onError={finish}
      />

      <button
        type="button"
        onClick={finish}
        autoFocus
        className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-10 rounded-full border border-white/30 bg-canvas/70 px-4 py-2.5 text-[12px] font-bold uppercase tracking-[1.2px] text-ink backdrop-blur transition-colors hover:bg-brand active:bg-brand md:right-8 md:top-8"
      >
        Skip to website
      </button>

      {needsTap && (
        <button
          type="button"
          onClick={() => {
            setNeedsTap(false);
            videoRef.current?.play().catch(finish);
          }}
          className="absolute inset-0 z-[5] flex flex-col items-center justify-center gap-3 bg-canvas/55"
          aria-label="Play video"
        >
          <span className="rounded bg-brand px-7 py-4 text-[14px] font-bold uppercase tracking-[1.4px] text-ink">
            Tap to play
          </span>
        </button>
      )}

      <div
        ref={barRef}
        className="absolute bottom-0 left-0 z-10 h-[3px] w-0 bg-brand"
        aria-hidden="true"
      />
    </div>
  );
}
