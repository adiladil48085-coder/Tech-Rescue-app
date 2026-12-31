# TECH RESCUE — Desktop Teaching & Content Management System

A local-first, GitHub Pages-ready teaching and content management web application built around your **18 original HTML smartboard lessons** from `Tech Rescue.zip`.

## Original Materials Preserved
All 18 original HTML files are stored untouched under `materials/Tech Rescue/` and verified by SHA-256 checksums. Zero CSS, JS, SVG, or layout modifications were made to any original lesson.

## GitHub Pages Deployment
1. Upload the contents of `Tech-Rescue/` to a GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`.
4. Save and open the published URL.

## Key Features
- **5 Manual Color Themes**: Midnight Black, Arctic Light, Ocean Blue, Graphite Grey, Soft Sand.
- **Category-Based Folder Colors**: Independent of global theme selection.
- **Iframe Smartboard Viewer & TV Presentation Mode**: `Ctrl+Shift+P` to enter, `Esc` to exit.
- **Local-First Storage**: IndexedDB for folders, files, notes, blobs, trash, and activity; LocalStorage for preferences.
- **Advanced Notepad**: Rich-text formatting, search, and Markdown export.
- **Backup & Restore**: JSON configuration and metadata backup/restore.
- **PWA / Offline Support**: Service worker caches application shell assets; uploaded files persist locally in IndexedDB.
