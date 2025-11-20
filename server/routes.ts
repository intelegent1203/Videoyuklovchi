import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertVideoSchema } from "@shared/schema";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import fs from "fs/promises";
import { createReadStream, existsSync } from "fs";

const execAsync = promisify(exec);

const DOWNLOADS_DIR = path.join(process.cwd(), "downloads");

async function ensureDownloadsDir() {
  try {
    await fs.mkdir(DOWNLOADS_DIR, { recursive: true });
  } catch (error) {
    console.error("Error creating downloads directory:", error);
  }
}

async function downloadVideo(url: string, videoId: string) {
  await ensureDownloadsDir();
  
  const outputTemplate = path.join(DOWNLOADS_DIR, `${videoId}.%(ext)s`);
  
  try {
    const command = `yt-dlp --no-playlist --format "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best" --merge-output-format mp4 --write-thumbnail --print-to-file "%(title)s" "${DOWNLOADS_DIR}/${videoId}_title.txt" --print-to-file "%(duration)s" "${DOWNLOADS_DIR}/${videoId}_duration.txt" --print-to-file "%(filesize,filesize_approx)s" "${DOWNLOADS_DIR}/${videoId}_size.txt" --print-to-file "%(extractor)s" "${DOWNLOADS_DIR}/${videoId}_platform.txt" -o "${outputTemplate}" "${url}"`;
    
    await execAsync(command);
    
    const title = (await fs.readFile(path.join(DOWNLOADS_DIR, `${videoId}_title.txt`), "utf-8")).trim() || "Video";
    const durationStr = (await fs.readFile(path.join(DOWNLOADS_DIR, `${videoId}_duration.txt`), "utf-8")).trim();
    const duration = durationStr && !isNaN(parseInt(durationStr)) ? parseInt(durationStr) : null;
    const fileSizeStr = (await fs.readFile(path.join(DOWNLOADS_DIR, `${videoId}_size.txt`), "utf-8")).trim();
    const fileSize = fileSizeStr && !isNaN(parseInt(fileSizeStr)) ? parseInt(fileSizeStr) : null;
    const platform = (await fs.readFile(path.join(DOWNLOADS_DIR, `${videoId}_platform.txt`), "utf-8")).trim() || null;
    
    await fs.unlink(path.join(DOWNLOADS_DIR, `${videoId}_title.txt`)).catch(() => {});
    await fs.unlink(path.join(DOWNLOADS_DIR, `${videoId}_duration.txt`)).catch(() => {});
    await fs.unlink(path.join(DOWNLOADS_DIR, `${videoId}_size.txt`)).catch(() => {});
    await fs.unlink(path.join(DOWNLOADS_DIR, `${videoId}_platform.txt`)).catch(() => {});
    
    const videoPath = path.join(DOWNLOADS_DIR, `${videoId}.mp4`);
    let thumbnailPath: string | null = null;
    
    const thumbnailExtensions = [".jpg", ".jpeg", ".png", ".webp"];
    for (const ext of thumbnailExtensions) {
      const thumbPath = path.join(DOWNLOADS_DIR, `${videoId}${ext}`);
      if (existsSync(thumbPath)) {
        thumbnailPath = `/api/videos/${videoId}/thumbnail${ext}`;
        break;
      }
    }
    
    if (!fileSize && existsSync(videoPath)) {
      const stats = await fs.stat(videoPath);
      return {
        title,
        duration,
        fileSize: stats.size,
        platform,
        filePath: videoPath,
        thumbnail: thumbnailPath,
      };
    }
    
    return {
      title,
      duration,
      fileSize,
      platform,
      filePath: videoPath,
      thumbnail: thumbnailPath,
    };
  } catch (error: any) {
    console.error("Download error:", error);
    throw new Error(error.message || "Video yuklashda xatolik yuz berdi");
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  await ensureDownloadsDir();

  app.get("/api/videos", async (_req, res) => {
    try {
      const videos = await storage.getAllVideos();
      res.json(videos);
    } catch (error) {
      res.status(500).json({ message: "Videolarni olishda xatolik" });
    }
  });

  app.get("/api/videos/:id", async (req, res) => {
    try {
      const video = await storage.getVideo(req.params.id);
      if (!video) {
        return res.status(404).json({ message: "Video topilmadi" });
      }
      res.json(video);
    } catch (error) {
      res.status(500).json({ message: "Videoni olishda xatolik" });
    }
  });

  app.post("/api/download", async (req, res) => {
    try {
      const validatedData = insertVideoSchema.parse(req.body);
      
      const video = await storage.createVideo({
        ...validatedData,
        status: "downloading",
        title: "Yuklanmoqda...",
        thumbnail: null,
        duration: null,
        fileSize: null,
        filePath: null,
        platform: null,
      });

      res.json(video);

      (async () => {
        try {
          console.log(`Starting download for video ${video.id}: ${validatedData.url}`);
          const metadata = await downloadVideo(validatedData.url, video.id);
          console.log(`Download completed for video ${video.id}:`, metadata);
          
          const updatedVideo = await storage.updateVideo(video.id, {
            ...metadata,
            status: "completed",
          });
          console.log(`Storage updated for video ${video.id}:`, updatedVideo);
        } catch (error) {
          console.error(`Download failed for video ${video.id}:`, error);
          await storage.updateVideo(video.id, {
            status: "failed",
            title: "Yuklashda xatolik",
          });
        }
      })();
    } catch (error: any) {
      console.error("Validation error:", error);
      res.status(400).json({ 
        message: error.errors?.[0]?.message || "Noto'g'ri ma'lumot yuborildi" 
      });
    }
  });

  app.delete("/api/videos/:id", async (req, res) => {
    try {
      const video = await storage.getVideo(req.params.id);
      if (!video) {
        return res.status(404).json({ message: "Video topilmadi" });
      }

      if (video.filePath && existsSync(video.filePath)) {
        await fs.unlink(video.filePath).catch(() => {});
      }

      const thumbnailExtensions = [".jpg", ".jpeg", ".png", ".webp"];
      for (const ext of thumbnailExtensions) {
        const thumbPath = path.join(DOWNLOADS_DIR, `${req.params.id}${ext}`);
        if (existsSync(thumbPath)) {
          await fs.unlink(thumbPath).catch(() => {});
        }
      }

      await storage.deleteVideo(req.params.id);
      res.json({ message: "Video o'chirildi" });
    } catch (error) {
      res.status(500).json({ message: "Videoni o'chirishda xatolik" });
    }
  });

  app.get("/api/videos/:id/stream", async (req, res) => {
    try {
      const video = await storage.getVideo(req.params.id);
      if (!video || !video.filePath) {
        return res.status(404).json({ message: "Video topilmadi" });
      }

      if (!existsSync(video.filePath)) {
        return res.status(404).json({ message: "Video fayl topilmadi" });
      }

      const stat = await fs.stat(video.filePath);
      const fileSize = stat.size;
      const range = req.headers.range;

      if (range) {
        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
        const chunksize = end - start + 1;
        const stream = createReadStream(video.filePath, { start, end });
        
        res.writeHead(206, {
          "Content-Range": `bytes ${start}-${end}/${fileSize}`,
          "Accept-Ranges": "bytes",
          "Content-Length": chunksize,
          "Content-Type": "video/mp4",
        });
        
        stream.pipe(res);
      } else {
        res.writeHead(200, {
          "Content-Length": fileSize,
          "Content-Type": "video/mp4",
        });
        createReadStream(video.filePath).pipe(res);
      }
    } catch (error) {
      console.error("Stream error:", error);
      res.status(500).json({ message: "Video stream qilishda xatolik" });
    }
  });

  app.get("/api/videos/:id/thumbnail:ext", async (req, res) => {
    try {
      const { id } = req.params;
      const video = storage.getVideo(id);
      
      if (!video || !video.thumbnail) {
        return res.status(404).json({ message: "Thumbnail topilmadi" });
      }

      const thumbnailPath = path.join(DOWNLOADS_DIR, `${id}${req.params.ext}`);
      
      if (!existsSync(thumbnailPath)) {
        return res.status(404).json({ message: "Thumbnail fayl topilmadi" });
      }

      const contentType = req.params.ext.includes("png") ? "image/png" : "image/jpeg";
      res.setHeader("Content-Type", contentType);
      res.setHeader("Cache-Control", "public, max-age=31536000");
      createReadStream(thumbnailPath).pipe(res);
    } catch (error) {
      console.error("Thumbnail error:", error);
      res.status(500).json({ message: "Thumbnail yuklashda xatolik" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
