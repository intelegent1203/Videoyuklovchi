import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Video } from "@shared/schema";
import { VideoUploadForm } from "@/components/video-upload-form";
import { VideoGrid } from "@/components/video-grid";
import { VideoPlayerModal } from "@/components/video-player-modal";
import { ThemeToggle } from "@/components/theme-toggle";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Download } from "lucide-react";

export default function Home() {
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterPlatform, setFilterPlatform] = useState<string>("all");

  const { data: videos = [], isLoading } = useQuery<Video[]>({
    queryKey: ["/api/videos"],
    refetchInterval: 3000,
  });

  const filteredVideos = videos.filter((video) => {
    const matchesSearch = video.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesPlatform =
      filterPlatform === "all" || video.platform === filterPlatform;
    return matchesSearch && matchesPlatform;
  });

  const platforms = Array.from(
    new Set(videos.map((v) => v.platform).filter(Boolean))
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary">
                <Download className="h-6 w-6 text-primary-foreground" data-testid="icon-logo" />
              </div>
              <h1 className="text-xl font-bold font-heading" data-testid="text-app-title">
                Video Downloader
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <p className="hidden text-sm text-muted-foreground sm:block" data-testid="text-platform-count">
                50+ platformani qo'llab-quvvatlaydi
              </p>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <VideoUploadForm />

        {videos.length > 0 && (
          <div className="mt-12">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-2xl font-semibold font-heading" data-testid="text-library-title">
                Mening videolarim
              </h2>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1 sm:w-96">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Videolarni qidirish..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search"
                  />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  <Button
                    variant={filterPlatform === "all" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterPlatform("all")}
                    data-testid="button-filter-all"
                  >
                    Hammasi
                  </Button>
                  {platforms.map((platform) => (
                    <Button
                      key={platform}
                      variant={
                        filterPlatform === platform ? "default" : "outline"
                      }
                      size="sm"
                      onClick={() => setFilterPlatform(platform!)}
                      data-testid={`button-filter-${platform}`}
                    >
                      {platform}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            <VideoGrid
              videos={filteredVideos}
              isLoading={isLoading}
              onVideoSelect={setSelectedVideo}
            />
          </div>
        )}
      </main>

      {selectedVideo && (
        <VideoPlayerModal
          video={selectedVideo}
          onClose={() => setSelectedVideo(null)}
        />
      )}
    </div>
  );
}
