"use client";

import { mockVideos } from "@/data/mockVideos";
import VideoCard from "./VideoCard";

export default function VideoFeed() {
  return (
    <div className="video-feed h-full min-h-0 w-full overflow-y-auto overflow-x-hidden">
      {mockVideos.map((video) => (
        <VideoCard key={video.id} video={video} />
      ))}
    </div>
  );
}
