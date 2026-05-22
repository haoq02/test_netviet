"use client";

import { useState } from "react";
import { Heart, MessageCircle, Share2 } from "lucide-react";

interface ActionButtonsProps {
  initialLikes: number;
}

function formatCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return String(count);
}

export default function ActionButtons({ initialLikes }: ActionButtonsProps) {
  const [likeState, setLikeState] = useState({
    liked: false,
    count: initialLikes,
  });

  const toggleLike = () => {
    setLikeState((s) => ({
      liked: !s.liked,
      count: s.liked ? s.count - 1 : s.count + 1,
    }));
  };

  const { liked, count: likesCount } = likeState;

  return (
    <div className="flex flex-col items-center gap-5">
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          toggleLike();
        }}
        className="flex flex-col items-center gap-1 transition-transform active:scale-90"
        aria-label={liked ? "Bỏ thích" : "Thích"}
        aria-pressed={liked}
      >
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-full bg-black/40 backdrop-blur-sm ${
            liked ? "text-red-500" : "text-white"
          }`}
        >
          <Heart
            className={`h-7 w-7 ${liked ? "fill-red-500 stroke-red-500" : ""}`}
          />
        </span>
        <span className="text-xs font-semibold text-white drop-shadow">
          {formatCount(likesCount)}
        </span>
      </button>

      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col items-center gap-1 text-white transition-transform active:scale-90"
        aria-label="Bình luận"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/40 backdrop-blur-sm">
          <MessageCircle className="h-7 w-7" />
        </span>
        <span className="text-xs font-semibold drop-shadow">Bình luận</span>
      </button>

      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col items-center gap-1 text-white transition-transform active:scale-90"
        aria-label="Chia sẻ"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/40 backdrop-blur-sm">
          <Share2 className="h-7 w-7" />
        </span>
        <span className="text-xs font-semibold drop-shadow">Chia sẻ</span>
      </button>
    </div>
  );
}
