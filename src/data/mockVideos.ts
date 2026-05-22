import type { VideoItem } from "@/types/video";

export const mockVideos: VideoItem[] = [
  {
    id: "1",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    authorName: "@big_buck_bunny",
    description: "Big Buck Bunny — clip demo từ W3Schools",
    likesCount: 1,
  },
  {
    id: "2",
    videoUrl:
      "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/friday.mp4",
    authorName: "@mdn_friday",
    description: "Friday vibes — video mẫu từ MDN",
    likesCount: 10,
  },
  {
    id: "3",
    videoUrl: "https://media.w3.org/2010/05/sintel/trailer.mp4",
    authorName: "@sintel_studio",
    description: "Sintel trailer — hoạt hình 3D ngắn",
    likesCount: 0,
  },
  {
    id: "4",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    authorName: "@creative_lab",
    description: "Behind the scenes — quay phim thiên nhiên",
    likesCount: 0,
  },
  {
    id: "5",
    videoUrl:
      "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/friday.mp4",
    authorName: "@weekend_vibes",
    description: "Cuối tuần chill cùng nhạc và hoàng hôn",
    likesCount: 0,
  },
];
