import { type Video } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Clock, HardDrive, Calendar } from "lucide-react";

interface VideoPlayerModalProps {
  video: Video;
  onClose: () => void;
}

export function VideoPlayerModal({ video, onClose }: VideoPlayerModalProps) {
  const formatDuration = (seconds: number | null) => {
    if (!seconds) return "—";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "—";
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("uz-UZ", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto" data-testid="modal-video-player">
        <DialogHeader>
          <DialogTitle className="pr-6" data-testid="text-video-title">
            {video.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
            {video.filePath ? (
              <video
                controls
                className="h-full w-full"
                src={`/api/videos/${video.id}/stream`}
                data-testid="video-player"
              >
                Sizning brauzeringiz video playbackni qo'llab-quvvatlamaydi.
              </video>
            ) : (
              <div className="flex h-full items-center justify-center text-white">
                Video hali tayyor emas
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
                Video ma'lumotlari
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {video.platform && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      Platforma:
                    </span>
                    <Badge variant="outline">{video.platform}</Badge>
                  </div>
                )}
                {video.duration && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      Davomiyligi: {formatDuration(video.duration)}
                    </span>
                  </div>
                )}
                {video.fileSize && (
                  <div className="flex items-center gap-2">
                    <HardDrive className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      Hajmi: {formatFileSize(video.fileSize)}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    Yuklangan: {formatDate(video.uploadedAt)}
                  </span>
                </div>
              </div>
            </div>

            {video.url && (
              <div>
                <h3 className="mb-2 text-sm font-semibold text-muted-foreground">
                  Asl URL
                </h3>
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block truncate text-sm text-primary hover:underline"
                  data-testid="link-original-url"
                >
                  {video.url}
                </a>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
