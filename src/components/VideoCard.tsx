"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { Play } from "lucide-react";
import type { VideoItem } from "@/types/video";
import ActionButtons from "./ActionButtons";

interface VideoCardProps {
  video: VideoItem;
  scrollRootRef?: RefObject<HTMLDivElement | null>;
}

const TAP_MOVE_THRESHOLD = 30;
const TAP_DEBOUNCE_MS = 350;
const PAUSE_COOLDOWN_MS = 700;

export default function VideoCard({ video, scrollRootRef }: VideoCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const userPausedRef = useRef(false);
  const wasInViewRef = useRef(false);
  const lastTapAtRef = useRef(0);
  const pauseCooldownUntilRef = useRef(0);
  const suppressClickUntilRef = useRef(0);
  const pointerRef = useRef({
    id: -1,
    x: 0,
    y: 0,
    tracking: false,
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [showPlayIcon, setShowPlayIcon] = useState(false);

  const pause = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    el.pause();
    setIsPlaying(false);
  }, []);

  const play = useCallback(async () => {
    if (userPausedRef.current) return;
    if (Date.now() < pauseCooldownUntilRef.current) return;
    const el = videoRef.current;
    if (!el) return;
    try {
      await el.play();
      if (userPausedRef.current) {
        el.pause();
        setIsPlaying(false);
        return;
      }
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  }, []);

  const runToggle = useCallback(() => {
    const now = Date.now();
    if (now - lastTapAtRef.current < TAP_DEBOUNCE_MS) return;
    lastTapAtRef.current = now;

    if (userPausedRef.current) {
      userPausedRef.current = false;
      void play();
    } else {
      userPausedRef.current = true;
      pauseCooldownUntilRef.current = Date.now() + PAUSE_COOLDOWN_MS;
      pause();
      requestAnimationFrame(() => {
        if (userPausedRef.current) videoRef.current?.pause();
      });
    }
    setShowPlayIcon(true);
    setTimeout(() => setShowPlayIcon(false), 450);
  }, [play, pause]);

  const isActionButtonTarget = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y);
    return Boolean(el?.closest("[data-action-btn]"));
  };

  /**
   * Chrome Android: dùng Pointer Events + setPointerCapture.
   * Chặn ghost click (touchend pause → click 300ms sau play lại).
   */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const isCoarsePointer = () =>
      window.matchMedia("(pointer: coarse)").matches;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      pointerRef.current = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        tracking: true,
      };
      try {
        section.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const p = pointerRef.current;
      if (!p.tracking || e.pointerId !== p.id) return;
      p.tracking = false;

      try {
        section.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }

      const dx = Math.abs(e.clientX - p.x);
      const dy = Math.abs(e.clientY - p.y);
      if (dx > TAP_MOVE_THRESHOLD || dy > TAP_MOVE_THRESHOLD) return;
      if (isActionButtonTarget(e.clientX, e.clientY)) return;

      suppressClickUntilRef.current = Date.now() + 500;
      runToggle();
    };

    const onPointerCancel = (e: PointerEvent) => {
      if (e.pointerId === pointerRef.current.id) {
        pointerRef.current.tracking = false;
      }
    };

    const onClick = (e: MouseEvent) => {
      if (isCoarsePointer()) {
        if (Date.now() < suppressClickUntilRef.current) {
          e.preventDefault();
          e.stopPropagation();
        }
        return;
      }
      if (e.detail === 0) return;
      if (isActionButtonTarget(e.clientX, e.clientY)) return;
      runToggle();
    };

    section.addEventListener("pointerdown", onPointerDown);
    section.addEventListener("pointerup", onPointerUp);
    section.addEventListener("pointercancel", onPointerCancel);
    section.addEventListener("click", onClick, true);

    return () => {
      section.removeEventListener("pointerdown", onPointerDown);
      section.removeEventListener("pointerup", onPointerUp);
      section.removeEventListener("pointercancel", onPointerCancel);
      section.removeEventListener("click", onClick, true);
    };
  }, [runToggle]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    const onPlay = () => {
      if (userPausedRef.current) {
        el.pause();
        setIsPlaying(false);
      }
    };

    el.addEventListener("play", onPlay);
    return () => el.removeEventListener("play", onPlay);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const root = scrollRootRef?.current ?? null;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const inView =
            entry.isIntersecting && entry.intersectionRatio >= 0.5;

          if (inView) {
            if (
              !wasInViewRef.current &&
              !userPausedRef.current &&
              Date.now() >= pauseCooldownUntilRef.current
            ) {
              void play();
            }
            wasInViewRef.current = true;
          } else {
            wasInViewRef.current = false;
            userPausedRef.current = false;
            pause();
          }
        });
      },
      { root, threshold: [0, 0.5, 0.75] }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [play, pause, scrollRootRef]);

  return (
    <section
      ref={sectionRef}
      className="video-snap-item relative flex h-[100dvh] w-full shrink-0 snap-start snap-always cursor-pointer items-center justify-center bg-black"
      style={{ touchAction: "manipulation" }}
    >
      <div className="video-frame-9-16 relative overflow-hidden lg:rounded-xl">
        <video
          ref={videoRef}
          src={video.videoUrl}
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover"
          loop
          playsInline
          muted
          preload="metadata"
          controls={false}
          disablePictureInPicture
        />

        <div
          className={`pointer-events-none absolute inset-0 z-[1] flex items-center justify-center transition-opacity duration-300 ${
            showPlayIcon && !isPlaying ? "opacity-100" : "opacity-0"
          }`}
        >
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-black/50 backdrop-blur-sm">
            <Play className="h-10 w-10 fill-white text-white" />
          </span>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 pb-20 pr-20 lg:rounded-b-lg lg:pb-6">
          <p className="text-base font-bold text-white drop-shadow">
            {video.authorName}
          </p>
          <p className="mt-1 line-clamp-2 text-sm text-zinc-200 drop-shadow">
            {video.description}
          </p>
        </div>
      </div>

      {/* Nút tương tác — nằm trên section, không bị che */}
      <div
        data-action-btn
        className="pointer-events-auto absolute right-3 bottom-28 z-50 flex flex-col lg:bottom-24"
      >
        <ActionButtons initialLikes={video.likesCount} />
      </div>
    </section>
  );
}
