"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  CheckIcon,
  GaugeIcon,
  Loader2Icon,
  MaximizeIcon,
  MinimizeIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  RotateCwIcon,
  Volume1Icon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react";
import type { ImageAlign } from "@/components/site/content-image";
import { cn } from "@/lib/utils";
import styles from "./media-player.module.css";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
// how long the controls stay after the pointer stops (or a tap brings them back), while it plays
const IDLE_MS = 2500;
// narrower than this, a video would be stretched to run edge to edge on a phone, so it stays in the column
const BLEED_MIN_WIDTH = 640;

/** 75 → "1:15", 3725 → "1:02:05". */
function clock(t: number) {
  if (!Number.isFinite(t) || t < 0) t = 0;
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = String(Math.floor(t % 60)).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

// true only in the browser after hydration, so media events can't fire before React's handlers exist
const useHydrated = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

type Flash = { id: number; icon?: React.ReactNode; text: string };

/**
 * The big play mark's triangle: sharper than lucide's play icon, whose path rounds each corner, only a little round
 * from its stroke, and placed so its middle (not its box's) is the middle, so it looks centred in its circle.
 */
function PlayMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden data-mark-triangle>
      <path d="M7.5 3.5 21 12 7.5 20.5Z" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * A video with the site's own controls, drawn straight over the picture with no panel behind them: a dark shade
 * rises from the bottom and darkens the edges while they show. Until it plays, the site's play mark in the middle.
 * Then a seek bar across the bottom, played in the site's blue, and under it play, ten seconds back and forward,
 * volume and the time, with speed and fullscreen at the end. They fade while it plays and the pointer is still, and
 * stay while a key has focus in them. With a finger, as on runeshift's player, a tap on a playing video shows or hides
 * them, with pause in the middle while they show, so a tap never stops it by accident. Keys, once it has focus: space or k
 * plays, ← → five seconds, j l ten, ↑ ↓ volume, m mutes, f fullscreen, , . speed, 0 to 9 a tenth of the way each.
 *
 * Sized like an image: its own width at most, the column's at least, holding its shape from `width` and `height`
 * (a library file's) before it loads; on a phone, a large one runs edge to edge (data-bleed). `align` places a narrower
 * one. Somewhere it must fit a height too (the lightbox), an ancestor sets --player-max-height, and the player keeps
 * narrow enough that its shape fits in it.
 */
export function MediaPlayer({
  src,
  poster,
  width,
  height,
  loop,
  align = "center",
  label = "Video",
  className,
}: {
  src: string;
  /** A picture shown until it plays */
  poster?: string;
  width?: number;
  height?: number;
  /** Starts again at the end */
  loop?: boolean;
  /** Where one narrower than the column sits in it, as for an image */
  align?: ImageAlign;
  /** What the video is, for a screen reader: its alt text */
  label?: string;
  className?: string;
}) {
  const playerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrubRef = useRef<HTMLDivElement>(null);
  const volumeRef = useRef<HTMLDivElement>(null);
  const idleTimer = useRef<number | undefined>(undefined);
  const flashId = useRef(0);
  const scrubbingRef = useRef(false);

  const [size, setSize] = useState(width && height ? { width, height } : null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  // whether it has ever played: until then the controls aren't shown, only the play mark (unlike started, the end
  // doesn't reset it)
  const [played, setPlayed] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(1);
  const [idle, setIdle] = useState(false);
  const [scrubbing, setScrubbing] = useState(false);
  const [draggingVolume, setDraggingVolume] = useState(false);
  const [hover, setHover] = useState<{ x: number; t: number } | null>(null);
  const [speedOpen, setSpeedOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [flash, setFlash] = useState<Flash | null>(null);
  // in fullscreen, the play or pause that just happened, shown for a moment in place of the play mark
  const [pulse, setPulse] = useState<{ id: number; playing: boolean } | null>(null);
  // whether the last press was a finger (or a pen), which taps behave for
  const [touch, setTouch] = useState(false);
  const hydrated = useHydrated();

  // where it's got to, written to the player as --progress every frame while it plays, without a render
  const paint = () => {
    const v = videoRef.current;
    if (v?.duration) playerRef.current?.style.setProperty("--progress", `${(v.currentTime / v.duration) * 100}%`);
  };

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const tick = () => {
      if (!scrubbingRef.current) paint();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  // the controls fade once it's played a while with the pointer still
  const wake = () => {
    setIdle(false);
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => {
      const v = videoRef.current;
      if (v && !v.paused && !scrubbingRef.current) setIdle(true);
    }, IDLE_MS);
  };
  useEffect(() => () => window.clearTimeout(idleTimer.current), []);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === playerRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const show = (text: string, icon?: React.ReactNode) => setFlash({ id: ++flashId.current, text, icon });

  // the play mark unmounts once it plays, so focus moves to the player, where the keys work
  const keepFocus = () =>
    requestAnimationFrame(() => {
      const el = playerRef.current;
      if (el && !el.contains(document.activeElement)) el.focus({ preventScroll: true });
    });

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
    keepFocus();
    wake();
  };

  const seekBy = (seconds: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.min(Math.max(0, v.currentTime + seconds), v.duration || 0);
    paint();
    show(`${seconds > 0 ? "+" : "−"}${Math.abs(seconds)}s`, seconds > 0 ? <RotateCwIcon /> : <RotateCcwIcon />);
    wake();
  };

  const applyVolume = (next: number, announce = false) => {
    const v = videoRef.current;
    if (!v) return;
    const level = Math.min(1, Math.max(0, next));
    v.volume = level;
    v.muted = level === 0;
    setVolume(level);
    setMuted(level === 0);
    if (announce) show(`${Math.round(level * 100)}%`, <Volume2Icon />);
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted && v.volume === 0) applyVolume(0.6);
    show(v.muted ? "Muted" : "Sound on", v.muted ? <VolumeXIcon /> : <Volume2Icon />);
  };

  const setSpeed = (next: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = next;
    setRate(next);
    setSpeedOpen(false);
    show(`${next}×`, <GaugeIcon />);
  };

  // the player itself goes fullscreen, controls and all; an iPhone can only take the video into its own player
  const toggleFullscreen = () => {
    const el = playerRef.current;
    const v = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!el || !v) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else v.webkitEnterFullscreen?.();
  };

  // the seek bar: a position under the pointer as a time
  const timeAt = (clientX: number) => {
    const el = scrubRef.current;
    const v = videoRef.current;
    if (!el || !v?.duration) return { x: 0, t: 0, ratio: 0 };
    const box = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - box.left) / box.width));
    return { x: ratio * box.width, t: ratio * v.duration, ratio };
  };

  const scrubTo = (clientX: number) => {
    const v = videoRef.current;
    if (!v) return;
    const { t, ratio, x } = timeAt(clientX);
    v.currentTime = t;
    playerRef.current?.style.setProperty("--progress", `${ratio * 100}%`);
    setCurrent(t);
    setHover({ x, t });
  };

  const endScrub = () => {
    scrubbingRef.current = false;
    setScrubbing(false);
    wake();
  };

  const volumeAt = (clientX: number) => {
    const el = volumeRef.current;
    if (!el) return volume;
    const box = el.getBoundingClientRect();
    return (clientX - box.left) / box.width;
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v || e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key.toLowerCase();
    if (key === " " || key === "k") {
      // a focused button's own space press is the button's
      if (key === " " && e.target instanceof HTMLButtonElement) return;
      togglePlay();
    } else if (key === "arrowleft") seekBy(-5);
    else if (key === "arrowright") seekBy(5);
    else if (key === "j") seekBy(-10);
    else if (key === "l") seekBy(10);
    else if (key === "arrowup") applyVolume((v.muted ? 0 : v.volume) + 0.1, true);
    else if (key === "arrowdown") applyVolume(v.volume - 0.1, true);
    else if (key === "m") toggleMute();
    else if (key === "f") toggleFullscreen();
    else if (key === "escape" && speedOpen) setSpeedOpen(false);
    else if (key === "," || key === ".") {
      const i = SPEEDS.indexOf(rate) + (key === "." ? 1 : -1);
      if (i >= 0 && i < SPEEDS.length) setSpeed(SPEEDS[i]);
    } else if (/^[0-9]$/.test(key) && v.duration) {
      v.currentTime = (Number(key) / 10) * v.duration;
      paint();
      show(`${Number(key) * 10}%`);
    } else return;
    e.preventDefault();
    wake();
  };

  const VolumeIcon = muted || volume === 0 ? VolumeXIcon : volume < 0.5 ? Volume1Icon : Volume2Icon;
  // the controls never fade from under a drag
  const hidden = idle && playing && !speedOpen && !scrubbing && !draggingVolume;
  const large = size ? size.width >= BLEED_MIN_WIDTH : false;

  return (
    <div
      ref={playerRef}
      className={cn(styles.player, className)}
      // the video's shape and width, so it holds its space before it loads and is never drawn past its own size
      style={
        size
          ? ({
              "--ratio": `${size.width} / ${size.height}`,
              "--aspect": size.width / size.height,
              "--width": `${size.width}px`,
            } as React.CSSProperties)
          : undefined
      }
      data-align={align}
      data-bleed={large ? "" : undefined}
      data-hidden={hidden || undefined}
      data-paused={!playing || undefined}
      data-unplayed={!played || undefined}
      data-scrubbing={scrubbing || undefined}
      tabIndex={0}
      role="group"
      aria-label={label}
      onKeyDown={onKeyDown}
      onPointerDown={(e) => setTouch(e.pointerType !== "mouse")}
      onPointerMove={(e) => e.pointerType === "mouse" && wake()}
      onPointerLeave={(e) => e.pointerType === "mouse" && playing && setIdle(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setSpeedOpen(false)}
    >
      <video
        ref={videoRef}
        className={styles.video}
        src={hydrated ? src : undefined}
        poster={poster}
        loop={loop}
        playsInline
        preload="metadata"
        // a click plays or pauses; with a finger, a tap on a playing video shows or hides the controls instead (pause is
        // the button in the middle while they show), as on a phone's own player
        onClick={() => {
          if (!touch || !playing) togglePlay();
          else if (hidden) wake();
          else setIdle(true);
        }}
        onPlay={() => {
          setPlaying(true);
          setStarted(true);
          setPlayed(true);
          // the first play takes the play mark away, which says enough; a resume pulses
          if (started) setPulse({ id: ++flashId.current, playing: true });
          wake();
        }}
        onPause={(e) => {
          setPlaying(false);
          setIdle(false);
          // reaching the end pauses it too, but nobody paused it, so nothing pulses
          if (!e.currentTarget.ended) setPulse({ id: ++flashId.current, playing: false });
        }}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onCanPlay={() => setWaiting(false)}
        onLoadedMetadata={(e) => {
          const v = e.currentTarget;
          setDuration(v.duration);
          if (!size && v.videoWidth) setSize({ width: v.videoWidth, height: v.videoHeight });
        }}
        onTimeUpdate={(e) => {
          setCurrent(e.currentTarget.currentTime);
          if (e.currentTarget.paused && !scrubbingRef.current) paint();
        }}
        onProgress={(e) => {
          const v = e.currentTarget;
          if (v.buffered.length && v.duration) setBuffered(v.buffered.end(v.buffered.length - 1) / v.duration);
        }}
        onEnded={() => {
          setPlaying(false);
          setIdle(false);
          // at the end it's as it was before it played: the play mark comes back
          setStarted(false);
        }}
      />

      {/* the middle: the play mark until it first plays (and again at the end), a spinner while it waits, what a play or
          pause just did for a moment (so a paused frame can be seen), pause while a tap shows the controls, what a key
          just did */}
      <div className={styles.center}>
        {waiting && playing ? (
          <Loader2Icon className={styles.spinner} />
        ) : pulse ? (
          <span key={pulse.id} className={styles.pulse} onAnimationEnd={() => setPulse(null)} aria-hidden>
            {pulse.playing ? <PlayMark /> : <PauseIcon />}
          </span>
        ) : !playing && !started ? (
          <button
            type="button"
            className={styles.bigPlay}
            onClick={() => {
              // the mark goes as it plays, so the player takes the focus and the keys keep working
              playerRef.current?.focus();
              togglePlay();
            }}
            aria-label="Play"
          >
            <PlayMark />
          </button>
        ) : touch && !hidden ? (
          <button type="button" className={styles.bigPlay} onClick={togglePlay} aria-label="Pause">
            <PauseIcon />
          </button>
        ) : flash ? (
          <span key={flash.id} className={styles.flash} onAnimationEnd={() => setFlash(null)}>
            {flash.icon}
            {flash.text}
          </span>
        ) : null}
      </div>

      {/* until it first plays, the controls are out of reach of the keys too */}
      {/* data-no-swipe: a drag on the controls (the seek bar, the volume) is theirs, never a swipe of a strip the player
          sits in (the lightbox's) */}
      <div className={styles.controls} inert={!played} data-no-swipe="">
        <div
          ref={scrubRef}
          className={styles.scrubber}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            scrubbingRef.current = true;
            setScrubbing(true);
            scrubTo(e.clientX);
          }}
          onPointerMove={(e) => (scrubbingRef.current ? scrubTo(e.clientX) : setHover(timeAt(e.clientX)))}
          onPointerUp={endScrub}
          onPointerCancel={endScrub}
          // however the drag loses the pointer (the controls fading under it, a scroll, the window losing focus), it ends
          onLostPointerCapture={() => scrubbingRef.current && endScrub()}
          onPointerLeave={() => !scrubbingRef.current && setHover(null)}
          role="slider"
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(current)}
          aria-valuetext={`${clock(current)} of ${clock(duration)}`}
        >
          <div className={styles.track}>
            <div className={styles.buffered} style={{ "--amount": `${buffered * 100}%` } as React.CSSProperties} />
            {hover && <div className={styles.ahead} style={{ "--amount": `${hover.x}px` } as React.CSSProperties} />}
            <div className={styles.played} />
          </div>
          <div className={styles.knob} />
          {hover && (
            <div className={styles.tooltip} style={{ "--at": `${hover.x}px` } as React.CSSProperties}>
              {clock(hover.t)}
            </div>
          )}
        </div>

        <div className={styles.row}>
          <button type="button" className={styles.button} onClick={togglePlay} aria-label={playing ? "Pause" : "Play"}>
            {playing ? <PauseIcon data-filled /> : <PlayIcon data-filled />}
          </button>
          <button type="button" className={styles.button} data-skip onClick={() => seekBy(-10)} aria-label="Back 10 seconds">
            <RotateCcwIcon />
          </button>
          <button type="button" className={styles.button} data-skip onClick={() => seekBy(10)} aria-label="Forward 10 seconds">
            <RotateCwIcon />
          </button>

          <div className={styles.volume}>
            <button type="button" className={styles.button} onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"}>
              <VolumeIcon />
            </button>
            <div
              ref={volumeRef}
              className={styles.volumeSlider}
              data-dragging={draggingVolume || undefined}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDraggingVolume(true);
                applyVolume(volumeAt(e.clientX));
              }}
              onPointerMove={(e) => draggingVolume && applyVolume(volumeAt(e.clientX))}
              onPointerUp={() => setDraggingVolume(false)}
              onPointerCancel={() => setDraggingVolume(false)}
              onLostPointerCapture={() => setDraggingVolume(false)}
              role="slider"
              aria-label="Volume"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round((muted ? 0 : volume) * 100)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                e.stopPropagation();
                e.preventDefault();
                applyVolume(volume + (e.key === "ArrowRight" ? 0.05 : -0.05));
              }}
            >
              <div className={styles.volumeTrack}>
                <div
                  className={styles.volumeFill}
                  style={{ "--amount": `${(muted ? 0 : volume) * 100}%` } as React.CSSProperties}
                />
              </div>
            </div>
          </div>

          <div className={styles.time}>
            {clock(current)} <span>/ {clock(duration)}</span>
          </div>

          <div className={styles.end}>
            <div className={styles.speed}>
              <button
                type="button"
                className={styles.button}
                data-wide={rate !== 1 || undefined}
                onClick={() => setSpeedOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={speedOpen}
                aria-label="Playback speed"
              >
                {rate === 1 ? <GaugeIcon /> : `${rate}×`}
              </button>
              {speedOpen && (
                <div className={styles.menu} role="menu" aria-label="Playback speed">
                  {SPEEDS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      role="menuitemradio"
                      aria-checked={s === rate}
                      className={styles.menuItem}
                      onClick={() => setSpeed(s)}
                    >
                      {s === 1 ? "Normal" : `${s}×`}
                      {s === rate && <CheckIcon />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              className={styles.button}
              onClick={toggleFullscreen}
              aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
            >
              {fullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
