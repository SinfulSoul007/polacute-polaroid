# ✨ PolaCute — Polaroid Photo Editor

> Turn any photo into a beautiful framed polaroid with captions, decorative borders, and pixel-perfect exports.

A modern, offline-first web app that lets you create stunning polaroid-style photos with customizable frames, captions, and filters. Built as a Progressive Web App with React, TypeScript, and Canvas API.

## 🎨 Features

### Photo Editing
- **📷 Auto-Start Camera** - Camera preview starts automatically on the upload page
- **🖼️ 16 Beautiful Frame Styles** - Including decorative patterns like marble, floral, and gold leaf
- **✍️ Customizable Captions** - Three font styles (handwriting, typewriter, clean) with size and alignment controls
- **🎚️ Photo Adjustments** - Zoom, pan, and position your photo perfectly within the frame
- **🌈 Color Filters** - Warm, cool, and black & white filters
- **🎨 Smart Text Colors** - Automatic text color adjustment for readability on dark backgrounds

### Frame Collection
**Solid Color Frames:**
- Classic White
- Soft Cream
- Charcoal (with light text)
- Pastel Mint
- Sunset Coral
- Midnight Indigo (with light text)
- Kraft Paper
- Lavender Dream
- Ocean Blue
- Rose Gold
- Vintage Sepia
- Neon Pop

**Decorative Pattern Frames:**
- Marble Blue (elegant swirled patterns)
- Floral Pink (delicate flower designs)
- Gold Leaf (luxurious golden accents)
- Vintage Floral (antique botanical style)

### Storage & Gallery
- **💾 Offline Gallery** - Save creations locally in IndexedDB
- **📱 Polaroid Wall** - Beautiful scattered layout with tape effects
- **🔄 Re-editable** - Open saved polaroids to edit and re-export
- **📊 Storage Management** - Track usage with visual progress bar

### Technical Features
- **🚀 Progressive Web App** - Install on any device, works offline
- **⚡ Fast & Responsive** - Canvas-based rendering for instant previews
- **💪 Zero Backend** - Everything runs in your browser
- **🔒 Private by Default** - Your photos never leave your device
- **📐 Multiple Export Sizes** - Small (1024px), Medium (2048px), Large (3072px)
- **🖼️ Format Options** - Export as PNG, JPG, or WebP

## 🛠️ Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 7.2
- **Styling:** Tailwind CSS 3.4
- **State Management:** Zustand 5.0 (with localStorage persistence)
- **Storage:** IndexedDB via `idb` 8.0
- **Image Processing:** Canvas API + exifr (for EXIF orientation)
- **PWA:** vite-plugin-pwa + Workbox
- **Routing:** React Router 7.9

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/[your-username]/polacute-polaroid.git
cd polacute-polaroid

# Install dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:5173` to see the app in action!

### Build for Production

```bash
# Type-check and build
npm run build

# Preview production build
npm run preview
```

## 📁 Project Structure

```
src/
├── components/         # React components
│   ├── AppHeader.tsx
│   ├── CanvasPreview.tsx
│   ├── CaptionControls.tsx
│   ├── ExportControls.tsx
│   ├── FramePicker.tsx
│   └── ...
├── data/
│   └── frames.ts      # Frame definitions and SVG patterns
├── hooks/
│   └── useCreations.ts
├── lib/
│   └── canvasRenderer.ts  # Canvas composition logic
├── screens/
│   ├── UploadScreen.tsx   # Camera/upload interface
│   ├── EditorScreen.tsx   # Main editing interface
│   └── SavedScreen.tsx    # Gallery view
├── services/
│   └── storage.ts     # IndexedDB operations
├── store/
│   └── editorStore.ts # Global state management
├── types/
│   └── polaroid.ts    # TypeScript type definitions
└── utils/
    ├── image.ts       # Image loading and EXIF handling
    ├── blob.ts        # Blob utilities
    └── download.ts    # File download helpers
```

## 🎯 Key Implementation Details

### Frame System
Frames are defined as SVG overlays with customizable:
- Background colors
- Border patterns
- Decorative designs (marble, floral, etc.)
- Text colors for captions
- Window and caption rectangles

### Canvas Rendering
The app uses HTML5 Canvas for compositing:
1. Background gradient
2. Frame background with shadows
3. Photo (cropped, scaled, filtered)
4. Decorative patterns (SVG patterns)
5. Paper texture overlay
6. Caption text with custom fonts

### Storage Architecture
- **IndexedDB Stores:**
  - `creations`: Metadata for saved polaroids
  - `blobs`: Original images and preview thumbnails
- **Storage Limit:** 200MB with usage tracking
- **Zustand Store:** Editor preferences (frame, caption style, export settings)

## 🌐 Deployment

### Deploy to Vercel
```bash
npm install -g vercel
vercel
```

### Deploy to Netlify
```bash
npm run build
# Drag and drop the 'dist' folder to Netlify
```

### Deploy to GitHub Pages
```bash
npm run build
# Use gh-pages or manual deployment of 'dist' folder
```

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🙏 Credits & Acknowledgments

This project was built with the assistance of:
- **[Claude Code](https://claude.ai/code)** by Anthropic - AI pair programming assistant that helped with architecture, implementation, and refinements
- **Codex** - Mentioned as requested
- Special thanks to the open-source community for the amazing tools and libraries

### Contributors
- **Manit** - Creator and Developer
- **Claude** - AI Development Assistant

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests
- Add more frame designs
- Improve documentation

## 📸 Screenshots

<!-- Add screenshots here -->

## 🗺️ Roadmap

- [ ] Custom frame creator (upload your own designs)
- [ ] More decorative patterns (geometric, nature, abstract)
- [ ] Sticker/emoji overlays
- [ ] Text effects (curved text, multiple text boxes)
- [ ] Batch processing
- [ ] Cloud sync option
- [ ] Share directly to social media
- [ ] Native iOS app with SwiftUI

## 💡 Inspiration

Inspired by the nostalgia of instant film photography and the desire to create a modern, privacy-focused photo editor that works entirely in the browser.

---

Made with ❤️ and ☕ | Built with Claude Code | [Report an Issue](https://github.com/[your-username]/polacute-polaroid/issues)
