import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Download, Loader2 } from "lucide-react";

interface DownloadProgressProps {
  progress: number;
}

export function DownloadProgress({ progress }: DownloadProgressProps) {
  const getStatus = () => {
    if (progress < 25) return "Ma'lumotlar olinmoqda...";
    if (progress < 50) return "Video yuklanmoqda...";
    if (progress < 75) return "Video qayta ishlanmoqda...";
    if (progress < 100) return "Yakunlanmoqda...";
    return "Tayyor!";
  };

  const isComplete = progress >= 100;

  return (
    <Card data-testid="card-download-progress">
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0">
            {isComplete ? (
              <CheckCircle2 className="h-8 w-8 text-green-500" data-testid="icon-complete" />
            ) : (
              <Loader2 className="h-8 w-8 animate-spin text-primary" data-testid="icon-loading" />
            )}
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium" data-testid="text-status">
                {getStatus()}
              </span>
              <span className="text-sm text-muted-foreground" data-testid="text-progress">
                {Math.round(progress)}%
              </span>
            </div>
            <Progress value={progress} className="h-2" data-testid="progress-bar" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
