"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import type { VideoItem } from "@/types/video";
import ActionButtons from "./ActionButtons";

interface VideoCardProps {
  video: VideoItem;
}

export default function VideoCard({ video }: VideoCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showPlayIcon, setShowPlayIcon] = useState(false);

  const play = useCallback(async () => {
    const el = videoRef.current;
    if (!el) return;
    try {
      await el.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  }, []);

  const pause = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    el.pause();
    setIsPlaying(false);
  }, []);

  const togglePlayPause = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void play();
      setShowPlayIcon(true);
      setTimeout(() => setShowPlayIcon(false), 400);
    } else {
      pause();
      setShowPlayIcon(true);
      setTimeout(() => setShowPlayIcon(false), 400);
    }
  }, [play, pause]);

  /** Tap = play/pause; vuốt dọc = cuộn feed (không chặn scroll mobile) */
  const handleTap = useCallback(
    (clientY: number, clientX: number) => {
      const target = document.elementFromPoint(clientX, clientY);
      if (target?.closest("[data-action-btn]")) return;
      togglePlayPause();
    },
    [togglePlayPause]
  );

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !t) return;
    const dx = Math.abs(t.clientX - start.x);
    const dy = Math.abs(t.clientY - start.y);
    if (dx < 12 && dy < 12) {
      handleTap(t.clientY, t.clientX);
    }
  };

  useEffect(() => {
    const section = sectionRef.current;
    const el = videoRef.current;
    if (!section || !el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            void play();
          } else {
            pause();
          }
        });
      },
      { threshold: [0, 0.6, 1] }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [play, pause]);

  return (
    <section
      ref={sectionRef}
      className="video-snap-item relative flex h-[100dvh] w-full shrink-0 snap-start snap-always touch-pan-y items-center justify-center bg-black"
    >
      {/* Khung 9:16 — rộng:cao = 9:16, scale vừa màn hình */}
      <div
        className="video-frame-9-16 relative cursor-pointer overflow-hidden lg:rounded-xl"
        onClick={(e) => {
          if (e.detail === 0) return;
          handleTap(e.clientY, e.clientX);
        }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            togglePlayPause();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={isPlaying ? "Tạm dừng video" : "Phát video"}
      >
        <video
          ref={videoRef}
          src={video.videoUrl}
          className="absolute inset-0 h-full w-full object-cover"
          loop
          playsInline
          muted
          preload="metadata"
        />

        {/* Play icon overlay khi pause / sau click */}
        <div
          className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
            showPlayIcon && !isPlaying ? "opacity-100" : "opacity-0"
          }`}
        >
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-black/50 backdrop-blur-sm">
            <Play className="h-10 w-10 fill-white text-white" />
          </span>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 pb-20 pr-20 lg:rounded-b-lg lg:pb-6">
          <p className="text-base font-bold text-white drop-shadow">
            {video.authorName}
          </p>
          <p className="mt-1 line-clamp-2 text-sm text-zinc-200 drop-shadow">
            {video.description}
          </p>
        </div>

        <div className="pointer-events-auto">
          <ActionButtons initialLikes={video.likesCount} />
        </div>
      </div>
    </section>
  );
}
