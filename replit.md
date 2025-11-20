# Video Download & Hosting Platform

## Overview

This is a video download and hosting platform that allows users to download videos from 50+ platforms (including YouTube, Vimeo, and others) by simply pasting a URL. The application provides a streamlined workflow for downloading, processing, and viewing videos with a media-focused user interface.

**Core Functionality:**
- URL-based video downloading using yt-dlp
- Video hosting and playback
- Platform detection and metadata extraction
- Progress tracking for downloads
- Video library management with search and filtering

**Target Platforms:** YouTube, Vimeo, and 50+ other video platforms supported by yt-dlp

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework:** React with TypeScript and Vite build system

**UI Component Library:** shadcn/ui (Radix UI primitives) with custom Material Design-inspired styling
- Extensive use of Radix UI components for accessible, composable UI primitives
- Custom theme system supporting light/dark modes
- Tailwind CSS for utility-first styling with custom design tokens

**State Management:**
- TanStack Query (React Query) for server state management and caching
- React Hook Form with Zod validation for form state
- React Context for theme management
- Local component state for UI interactions

**Routing:** Wouter for lightweight client-side routing

**Key Design Decisions:**
- Mobile-first responsive design approach
- Efficiency-focused UX minimizing clicks to core actions
- Real-time progress feedback during video downloads (3-second polling interval)
- Visual prominence given to video content as the hero element

### Backend Architecture

**Runtime:** Node.js with Express.js framework

**API Pattern:** RESTful API with JSON responses
- `/api/download` - POST endpoint for initiating video downloads
- `/api/videos` - GET endpoint for fetching video library
- `/api/videos/:id` - GET/DELETE endpoints for individual video operations
- `/downloads/:filename` - Static file serving for downloaded videos

**Video Processing:**
- yt-dlp integration via child_process for video downloads
- Automatic format selection prioritizing MP4 with best quality
- Metadata extraction (title, duration, file size, platform, thumbnails)
- File system storage in local `downloads/` directory

**Storage Strategy:**
- In-memory storage using Map data structures for development (MemStorage class)
- Prepared for database migration with abstracted IStorage interface
- File-based storage for actual video files and thumbnails

**Key Design Decisions:**
- Separation of storage interface allows easy migration to persistent database
- Asynchronous video processing with status tracking
- Middleware for request logging and JSON body parsing
- Development-only Vite integration for HMR

### Data Schema

**Video Model:**
```typescript
{
  id: string (UUID)
  url: string (source URL)
  title: string
  thumbnail: string | null
  duration: number | null (seconds)
  fileSize: number | null (bytes)
  filePath: string | null
  status: "pending" | "downloading" | "completed" | "failed"
  platform: string | null
  uploadedAt: timestamp
}
```

**User Model:**
```typescript
{
  id: string (UUID)
  username: string (unique)
  password: string
}
```

**Validation:** Zod schemas derived from Drizzle ORM table definitions for type-safe validation

### External Dependencies

**Video Processing:**
- yt-dlp (external CLI tool) - Core video downloading functionality supporting 50+ platforms
  - Handles URL parsing, video extraction, format selection, and metadata retrieval
  - Must be installed on the system separately

**Database (Configured but not actively used):**
- PostgreSQL via Neon serverless driver (@neondatabase/serverless)
- Drizzle ORM for type-safe database queries and schema management
- Connection pooling with connect-pg-simple for session management

**UI Component Libraries:**
- Radix UI - Headless accessible component primitives
- Lucide React - Icon library
- react-icons - Additional icons (SiVimeo for platform branding)
- embla-carousel-react - Carousel/slider functionality
- vaul - Drawer component

**Form & Validation:**
- React Hook Form - Form state management
- Zod - Schema validation
- @hookform/resolvers - Integration between RHF and Zod

**Utilities:**
- date-fns - Date formatting and manipulation
- clsx & tailwind-merge - Conditional class name utilities
- class-variance-authority - Type-safe variant styling

**Development Tools:**
- Vite plugins for Replit integration (cartographer, dev-banner, runtime-error-modal)
- tsx - TypeScript execution
- esbuild - Production bundling

**Font Resources:**
- Google Fonts: Inter (UI text) and Plus Jakarta Sans (headings/display)

**Key Integration Notes:**
- yt-dlp must be available in system PATH
- Video files stored in local filesystem at `downloads/` directory
- Database schema defined but application currently uses in-memory storage
- Frontend polls backend every 3 seconds for video status updates during downloads