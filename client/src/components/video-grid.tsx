import { type Video } from "@shared/schema";
import { VideoCard } from "./video-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Video as VideoIcon, Loader2 } from "lucide-react";

interface VideoGridProps {
  videos: Video[];
  isLoading: boolean;
  onVideoSelect: (video: Video) => void;
}

export function VideoGrid({ videos, isLoading, onVideoSelect }: VideoGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-video w-full rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center" data-testid="empty-state">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <VideoIcon className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="mb-2 text-xl font-semibold">Hali videolar yo'q</h3>
        <p className="text-muted-foreground max-w-md">
          Birinchi videoni yuklash uchun yuqoridagi formadan foydalaning
        </p>
      </div>
    );
  }

  const completedVideos = videos.filter(v => v.status === "completed");
  const downloadingVideos = videos.filter(v => v.status === "downloading");
  const failedVideos = videos.filter(v => v.status === "failed");

  return (
    <div className="space-y-8">
      {downloadingVideos.length > 0 && (
        <div>
          <div className="mb-4 flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <h3 className="font-semibold" data-testid="text-downloading-section">
              Yuklanmoqda ({downloadingVideos.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-testid="grid-downloading">
            {downloadingVideos.map((video) => (
              <VideoCard key={video.id} video={video} onSelect={onVideoSelect} />
            ))}
          </div>
        </div>
      )}

      {completedVideos.length > 0 && (
        <div>
          {downloadingVideos.length > 0 && (
            <h3 className="mb-4 font-semibold" data-testid="text-completed-section">
              Tayyor videolar ({completedVideos.length})
            </h3>
          )}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-testid="video-grid">
            {completedVideos.map((video) => (
              <VideoCard key={video.id} video={video} onSelect={onVideoSelect} />
            ))}
          </div>
        </div>
      )}

      {failedVideos.length > 0 && (
        <div>
          <div className="mb-4 flex items-center gap-2">
            <Badge variant="destructive" data-testid="badge-failed-section">
              Xato
            </Badge>
            <h3 className="font-semibold">
              Yuklash muvaffaqiyatsiz ({failedVideos.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-testid="grid-failed">
            {failedVideos.map((video) => (
              <VideoCard key={video.id} video={video} onSelect={onVideoSelect} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
