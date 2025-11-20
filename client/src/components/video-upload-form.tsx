import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertVideoSchema, type InsertVideo } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Download, Youtube, Video as VideoIcon } from "lucide-react";
import { SiVimeo } from "react-icons/si";
import { DownloadProgress } from "./download-progress";

export function VideoUploadForm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [downloadingVideoId, setDownloadingVideoId] = useState<string | null>(
    null
  );
  const [progress, setProgress] = useState(0);

  const form = useForm<InsertVideo>({
    resolver: zodResolver(insertVideoSchema),
    defaultValues: {
      url: "",
    },
  });

  const downloadMutation = useMutation({
    mutationFn: async (data: InsertVideo) => {
      const response = await apiRequest("POST", "/api/download", data);
      return response;
    },
    onSuccess: (data) => {
      setDownloadingVideoId(data.id);
      toast({
        title: "Video yuklash boshlandi",
        description: "Video yuklanayotgani haqida sizni xabardor qilamiz",
      });
      form.reset();
      
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            return prev;
          }
          return prev + Math.random() * 10;
        });
      }, 800);

      const checkInterval = setInterval(async () => {
        queryClient.invalidateQueries({ queryKey: ["/api/videos"] });
        
        try {
          const video = await fetch(`/api/videos/${data.id}`).then(r => r.json());
          
          if (video.status === "completed") {
            clearInterval(interval);
            clearInterval(checkInterval);
            setProgress(100);
            setTimeout(() => {
              setDownloadingVideoId(null);
              setProgress(0);
              queryClient.invalidateQueries({ queryKey: ["/api/videos"] });
              toast({
                title: "Video muvaffaqiyatli yuklandi!",
                description: "Endi videoni ko'rishingiz mumkin",
              });
            }, 1000);
          } else if (video.status === "failed") {
            clearInterval(interval);
            clearInterval(checkInterval);
            setDownloadingVideoId(null);
            setProgress(0);
            toast({
              title: "Video yuklashda xatolik",
              description: "Video yuklanmadi. Qaytadan urinib ko'ring.",
              variant: "destructive",
            });
          }
        } catch (error) {
          console.error("Error checking video status:", error);
        }
      }, 2000);

      setTimeout(() => {
        clearInterval(interval);
        clearInterval(checkInterval);
        if (downloadingVideoId) {
          setDownloadingVideoId(null);
          setProgress(0);
          queryClient.invalidateQueries({ queryKey: ["/api/videos"] });
        }
      }, 60000);
    },
    onError: (error: any) => {
      toast({
        title: "Xatolik yuz berdi",
        description: error.message || "Video yuklanmadi. Qaytadan urinib ko'ring.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertVideo) => {
    downloadMutation.mutate(data);
  };

  return (
    <div className="w-full">
      <Card className="border-2">
        <CardContent className="p-6 sm:p-8">
          <div className="mb-6 text-center">
            <h2 className="text-3xl font-bold mb-2 sm:text-4xl font-heading" data-testid="text-form-title">
              Video yuklash
            </h2>
            <p className="text-muted-foreground" data-testid="text-form-description">
              Video URL manzilini kiriting va yuklab oling
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Video URL</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://youtube.com/watch?v=..."
                        {...field}
                        className="h-12 text-base"
                        data-testid="input-video-url"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={downloadMutation.isPending}
                data-testid="button-download"
              >
                <Download className="mr-2 h-5 w-5" />
                {downloadMutation.isPending ? "Yuklanmoqda..." : "Video yuklash"}
              </Button>
            </form>
          </Form>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground" data-testid="section-supported-platforms">
            <span data-testid="text-platforms-label">Qo'llab-quvvatlanadigan platformalar:</span>
            <div className="flex gap-3">
              <div className="flex items-center gap-1.5" data-testid="platform-youtube">
                <Youtube className="h-5 w-5 text-red-600" />
                <span>YouTube</span>
              </div>
              <div className="flex items-center gap-1.5" data-testid="platform-vimeo">
                <SiVimeo className="h-5 w-5 text-blue-500" />
                <span>Vimeo</span>
              </div>
              <div className="flex items-center gap-1.5" data-testid="platform-others">
                <VideoIcon className="h-5 w-5" />
                <span>va boshqalar</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {downloadingVideoId && (
        <div className="mt-6">
          <DownloadProgress progress={progress} />
        </div>
      )}
    </div>
  );
}
