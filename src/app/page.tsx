import Navigation from "@/components/Navigation";
import VideoFeed from "@/components/VideoFeed";

export default function Home() {
  return (
    <div className="flex h-[100dvh] max-h-[100dvh] overflow-hidden bg-black">
      <Navigation />
      <main className="relative min-h-0 flex-1 w-full overflow-hidden lg:ml-20">
        <VideoFeed />
      </main>
    </div>
  );
}
