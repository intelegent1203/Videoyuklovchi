# Video Download & Hosting Platform - Design Guidelines

## Design Approach
**Selected Framework:** Material Design-inspired system with media-focused enhancements
**Rationale:** Balances utility-focused functionality with rich media presentation. Material Design provides robust patterns for dashboards, forms, and data display while allowing customization for video-centric features.

## Core Design Principles
1. **Efficiency First:** Minimize clicks to core actions (paste URL → download → view)
2. **Visual Feedback:** Clear progress indicators and status updates throughout workflows
3. **Media Prominence:** Downloaded videos are the hero content - showcase them effectively
4. **Responsive Foundation:** Mobile-first approach ensuring full functionality across devices

---

## Typography System

**Font Stack:** 
- Primary: 'Inter' (Google Fonts) - UI text, buttons, forms
- Display: 'Plus Jakarta Sans' (Google Fonts) - headings, section titles

**Hierarchy:**
- H1: text-4xl/text-5xl, font-bold - Page titles
- H2: text-2xl/text-3xl, font-semibold - Section headers  
- H3: text-xl, font-semibold - Card titles, subsections
- Body Large: text-base, font-medium - Primary actions, important info
- Body: text-sm - Standard content, form labels
- Small: text-xs - Metadata, timestamps, file sizes

---

## Layout System

**Spacing Primitives:** Tailwind units of **2, 4, 6, 8, 12, 16**
- Component padding: p-4 to p-6
- Section spacing: py-8 to py-12
- Card gaps: gap-4 to gap-6
- Element margins: m-2 to m-4

**Grid Structure:**
- Dashboard layout: 12-column grid
- Video cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4
- Form sections: max-w-2xl centered containers
- Full-width player: max-w-6xl

---

## Component Library

### 1. Navigation Header
- Fixed top bar, h-16, shadow-sm
- Logo/brand left, primary actions right
- Mobile: Hamburger menu with slide-out drawer
- Elements: Upload button (primary), library link, search icon

### 2. Upload Interface (Hero Component)
- Prominent placement on dashboard
- Large input field with paste functionality
- URL validation feedback (instant)
- Supported platforms badges (YouTube, Vimeo icons via Heroicons)
- Primary CTA: "Download Video" button, large, px-8 py-3
- Secondary info: "Supports 50+ video platforms"

### 3. Progress Indicator
- Full-width progress bar with percentage
- Status stages: "Fetching info" → "Downloading" → "Processing" → "Complete"
- File size and speed metrics display
- Cancel action button available during download

### 4. Video Card (Grid Item)
- Aspect ratio: 16:9 thumbnail preview
- Overlay gradient on hover revealing actions
- Metadata stack: Title (truncate), duration badge, file size, upload date
- Quick actions: Play, Download file, Delete (icon buttons)
- Card elevation: shadow-md, hover:shadow-xl transition

### 5. Video Player Modal
- Full-screen overlay (backdrop blur)
- Centered player: max-w-5xl
- Native HTML5 video controls
- Metadata sidebar: Title, description, technical details (resolution, format, size)
- Close button: top-right, large touch target

### 6. Dashboard Layout
**Left Sidebar (Desktop):**
- Width: w-64
- Navigation: All Videos, Recent, Favorites, Settings
- Storage usage indicator at bottom

**Main Content Area:**
- Search bar: sticky top, w-full md:w-96
- Filter chips: All, YouTube, Vimeo, etc.
- Sort dropdown: Date, Size, Duration
- Video grid below

### 7. Empty States
- Centered icon (from Heroicons, size-16)
- Heading: "No videos yet"
- Description + CTA to upload first video
- Illustration suggestion: Upload cloud icon

### 8. Forms (Settings/Filters)
- Label above input pattern
- Input fields: h-10, px-4, rounded-lg, border
- Select dropdowns: Native styled with custom arrow icon
- Toggle switches for boolean settings
- Submit buttons: Full-width on mobile, auto width on desktop

### 9. Toast Notifications
- Fixed bottom-right positioning
- Success: Check icon, "Video downloaded successfully"
- Error: Alert icon, specific error message
- Auto-dismiss after 5 seconds, manual close option

---

## Page Structures

### Dashboard/Home Page
1. Header (fixed)
2. Upload section (prominent, py-8)
3. Filters/Search bar (sticky, py-4)
4. Video grid (main content, py-6)
5. Pagination (if needed)

### Video Detail/Player View
- Full-screen modal overlay
- Video player centered
- Metadata panel (responsive: bottom on mobile, right on desktop)
- Related actions toolbar

---

## Responsive Breakpoints
- Mobile: < 768px - Single column, stacked navigation
- Tablet: 768px-1024px - 2-column grid, compact sidebar
- Desktop: > 1024px - Multi-column grid, full sidebar

---

## Interaction Patterns
- **Drag-and-drop zone** in upload area for video URLs
- **Skeleton loaders** while fetching video info/thumbnails
- **Infinite scroll** or pagination for large video libraries
- **Keyboard shortcuts:** Space to play/pause, Esc to close modals

---

## Images
**Thumbnails:** Auto-generated from downloaded videos (first frame or metadata thumbnail)
**Placeholder:** Generic video icon (from Heroicons) when thumbnail unavailable
**No hero image needed** - functionality is immediate with upload interface

---

## Accessibility
- Semantic HTML throughout (main, section, article tags)
- ARIA labels for icon-only buttons
- Keyboard navigation for all interactive elements
- Focus visible states on all interactive components
- Screen reader announcements for upload progress updates