import { type Video } from "@shared/schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Play, Download, Trash2, Clock, HardDrive } from "lucide-react";
import { useState } from "react";

interface VideoCardProps {
  video: Video;
  onSelect: (video: Video) => void;
}

export function VideoCard({ video, onSelect }: VideoCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isHovered, setIsHovered] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/videos/${video.id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/videos"] });
      toast({
        title: "Video o'chirildi",
        description: "Video muvaffaqiyatli o'chirildi",
      });
    },
    onError: () => {
      toast({
        title: "Xatolik",
        description: "Video o'chirishda xatolik yuz berdi",
        variant: "destructive",
      });
    },
  });

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return "—";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "—";
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("uz-UZ", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <Card
      className="group overflow-hidden hover-elevate active-elevate-2 cursor-pointer transition-all"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid={`card-video-${video.id}`}
    >
      <div className="relative aspect-video overflow-hidden bg-muted">
        {video.thumbnail ? (
          <img
            src={video.thumbnail}
            alt={video.title}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Play className="h-12 w-12 text-muted-foreground" />
          </div>
        )}
        
        <div
          className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity ${
            isHovered ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(video);
                }}
                className="flex-1"
                data-testid={`button-play-${video.id}`}
              >
                <Play className="mr-1 h-4 w-4" />
                Ko'rish
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteMutation.mutate();
                }}
                data-testid={`button-delete-${video.id}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {video.duration && (
          <Badge
            variant="secondary"
            className="absolute right-2 top-2 bg-black/70 text-white hover:bg-black/70"
          >
            <Clock className="mr-1 h-3 w-3" />
            {formatDuration(video.duration)}
          </Badge>
        )}
      </div>

      <CardContent className="p-4">
        <h3 className="mb-2 line-clamp-2 font-semibold leading-tight" data-testid={`text-title-${video.id}`}>
          {video.title}
        </h3>
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {video.platform && (
            <Badge variant="outline" className="text-xs">
              {video.platform}
            </Badge>
          )}
          {video.fileSize && (
            <span className="flex items-center gap-1">
              <HardDrive className="h-3 w-3" />
              {formatFileSize(video.fileSize)}
            </span>
          )}
          <span>{formatDate(video.uploadedAt)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
