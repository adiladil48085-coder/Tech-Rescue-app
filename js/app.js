import { Storage } from './storage.js';
import { ActivityLog } from './activity-log.js';
import { ThemeManager } from './theme-manager.js';
import { BrandingManager } from './branding.js';
import { ProfileManager } from './profile.js';
import { DashboardEditor } from './dashboard-editor.js';
import { FolderManager } from './folder-manager.js';
import { UploadManager } from './upload-manager.js';
import { DownloadManager } from './download-manager.js';
import { FileManager } from './file-manager.js';
import { NotesManager } from './notes-manager.js';
import { ShortcutsManager } from './shortcuts.js';
import { SearchEngine } from './search.js';
import { PresentationMode } from './presentation.js';
import { BackupManager } from './backup.js';
import { Navigation } from './navigation.js';

let materialsData = [];
let currentLesson = null;
let currentNoteId = null;
let activePreviewBlobUrl = null;

function toast(msg) {
  const wrap = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

function updateSaveIndicator(label = 'Saved') {
  const el = document.getElementById('saveStatusText');
  if (el) el.textContent = `${label} · ${new Date().toLocaleTimeString()}`;
}

function getFavorites() {
  return Storage.getPref('favorites', []);
}
function toggleFavorite(item) {
  const favs = getFavorites();
  const idx = favs.findIndex((x) => x.id === item.id);
  if (idx >= 0) favs.splice(idx, 1);
  else favs.unshift(item);
  Storage.setPref('favorites', favs.slice(0, 50));
  renderDashboard();
  toast(idx >= 0 ? 'Removed from favorites' : 'Added to favorites');
}

function recordRecent(item) {
  const recent = Storage.getPref('recent', []).filter((x) => x.id !== item.id);
  recent.unshift({ ...item, openedAt: new Date().toISOString() });
  Storage.setPref('recent', recent.slice(0, 20));
  renderDashboard();
}

async function loadMaterialsManifest() {
  try {
    const res = await fetch('./materials.json');
    const json = await res.json();
    materialsData = json.materials || [];
  } catch {
    materialsData = [];
  }
}

async function renderDashboard() {
  const cfg = DashboardEditor.getConfig();
  const [folders, files, notes, activity] = await Promise.all([
    FolderManager.list(),
    FileManager.list(),
    NotesManager.list(),
    ActivityLog.list()
  ]);
  const profile = await ProfileManager.getProfile();
  const favs = getFavorites();
  const recent = Storage.getPref('recent', []);
  const shortcuts = ShortcutsManager.getWebShortcuts();

  document.getElementById('dashTitle').textContent = cfg.title;
  document.getElementById('dashSubtitle').textContent = cfg.subtitle;
  const banner = document.getElementById('dashBanner');
  banner.style.display = cfg.bannerVisible ? 'block' : 'none';
  document.getElementById('dashWelcome').textContent = cfg.welcomeMessage;
  document.getElementById('dashDescription').textContent = cfg.description;
  document.getElementById('dashProfilePreview').textContent = `${profile.displayName} — ${profile.title}`;

  document.getElementById('kpiCategories').textContent = folders.length;
  document.getElementById('kpiLessons').textContent = materialsData.length;
  document.getElementById('kpiFiles').textContent = files.length;
  document.getElementById('kpiNotes').textContent = notes.length;

  // Quick shortcuts
  const scWrap = document.getElementById('dashShortcutsList');
  scWrap.innerHTML = shortcuts.map((s) => `
    <a class="btn" href="${s.url}" target="_blank" rel="noopener noreferrer">${s.icon || '🔗'} ${s.name}</a>
  `).join('') || '<span class="pill">No shortcuts configured</span>';

  // Recent
  const recWrap = document.getElementById('dashRecentList');
  recWrap.innerHTML = recent.slice(0, 6).map((r) => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--border-subtle);">
      <span>${r.title}</span>
      <button class="btn btn-sm" data-open-lesson="${r.id}">Open</button>
    </div>
  `).join('') || '<span class="pill">No recent lessons yet</span>';

  // Favorites
  const favWrap = document.getElementById('dashFavoritesList');
  favWrap.innerHTML = favs.slice(0, 6).map((f) => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--border-subtle);">
      <span>★ ${f.title}</span>
      <button class="btn btn-sm" data-open-lesson="${f.id}">Open</button>
    </div>
  `).join('') || '<span class="pill">No favorites yet</span>';

  // Sections
  const secWrap = document.getElementById('dashSectionsList');
  const sections = [...new Set(materialsData.map((m) => m.section))];
  secWrap.innerHTML = sections.map((sec) => {
    const count = materialsData.filter((m) => m.section === sec).length;
    return `<button class="btn" data-filter-section="${sec}">${sec} (${count})</button>`;
  }).join('');

  // Activity
  const actWrap = document.getElementById('dashActivityList');
  actWrap.innerHTML = activity.slice(0, 8).map((a) => `
    <div style="font-size:0.82rem;padding:5px 0;border-bottom:1px solid var(--border-subtle);">
      <strong>${a.type}</strong>: ${a.description} <span class="pill">${new Date(a.timestamp).toLocaleTimeString()}</span>
    </div>
  `).join('') || '<span class="pill">No activity yet</span>';

  // Widget visibility
  (cfg.widgets || []).forEach((w) => {
    const el = document.getElementById(w.id);
    if (el) {
      el.style.display = w.visible ? '' : 'none';
      const titleEl = el.querySelector('.widget-title');
      if (titleEl) titleEl.textContent = w.title;
    }
  });
}

function renderLessons(sectionFilter = '') {
  const select = document.getElementById('lessonSectionFilter');
  const sections = [...new Set(materialsData.map((m) => m.section))];
  if (select && select.options.length <= 1) {
    sections.forEach((s) => {
      const opt = document.createElement('option');
      opt.value = s;
      opt.textContent = s;
      select.appendChild(opt);
    });
  }
  const list = sectionFilter ? materialsData.filter((m) => m.section === sectionFilter) : materialsData;
  const grid = document.getElementById('lessonsGrid');
  grid.innerHTML = list.map((m) => `
    <div class="card folder-card cat-color-cyan">
      <div class="folder-badge">HTML Smartboard</div>
      <strong>${m.title}</strong>
      <div style="font-size:0.8rem;color:var(--text-secondary);">${m.section} · ${(m.size / 1024).toFixed(1)} KB</div>
      <div style="display:flex;gap:8px;margin-top:6px;">
        <button class="btn btn-primary btn-sm" data-open-lesson="${m.id}">Open in Viewer</button>
        <button class="btn btn-sm" data-fav-lesson="${m.id}">★ Favorite</button>
      </div>
    </div>
  `).join('');
}

function openLesson(lessonId) {
  const m = materialsData.find((x) => x.id === lessonId);
  if (!m) return;
  currentLesson = m;
  Storage.setPref('last_lesson_id', m.id);
  document.getElementById('viewerTitle').textContent = m.title;
  document.getElementById('viewerCategory').textContent = m.section;
  document.getElementById('viewerBreadcrumbs').textContent = `Tech Rescue / ${m.section} / ${m.filename}`;
  const frame = document.getElementById('lessonIframe');
  frame.src = encodeURI('./' + m.path);
  recordRecent({ id: m.id, title: m.title, kind: 'lesson' });
  Navigation.showView('viewer');
}

async function renderFolders() {
  const folders = await FolderManager.list();
  const files = await FileManager.list();
  const grid = document.getElementById('foldersGrid');
  grid.innerHTML = folders.map((f) => {
    const count = files.filter((x) => x.folderId === f.id).length;
    return `
      <div class="card folder-card ${f.colorClass || 'cat-color-cyan'}">
        <div class="folder-badge">${f.icon || '📁'} ${f.name}</div>
        <div style="font-size:0.82rem;color:var(--text-secondary);">${f.description || 'Category folder'}</div>
        <div style="font-size:0.78rem;">${count} uploaded file(s)</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
          <button class="btn btn-sm" data-rename-folder="${f.id}">Rename</button>
          <button class="btn btn-sm btn-danger" data-del-folder="${f.id}">Delete</button>
        </div>
      </div>
    `;
  }).join('');

  const sel = document.getElementById('uploadFolderSelect');
  if (sel) {
    sel.innerHTML = folders.map((f) => `<option value="${f.id}">${f.name}</option>`).join('');
  }
}

async function renderFiles() {
  const files = await FileManager.list();
  const folders = await FolderManager.list();
  const fMap = Object.fromEntries(folders.map((f) => [f.id, f.name]));
  const tbody = document.getElementById('filesTableBody');
  tbody.innerHTML = files.map((f) => `
    <tr>
      <td><strong>${f.name}</strong></td>
      <td><span class="pill">${f.ext || 'file'}</span></td>
      <td>${fMap[f.folderId] || 'General'}</td>
      <td>${(f.size / 1024).toFixed(1)} KB</td>
      <td>${new Date(f.uploadedAt).toLocaleDateString()}</td>
      <td style="display:flex;gap:6px;">
        <button class="btn btn-sm" data-preview-file="${f.id}">Preview</button>
        <button class="btn btn-sm" data-download-file="${f.id}">Download</button>
        <button class="btn btn-sm" data-rename-file="${f.id}">Rename</button>
        <button class="btn btn-sm btn-danger" data-del-file="${f.id}">Delete</button>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="6">No uploaded files yet.</td></tr>';
}

async function previewUploadedFile(fileId) {
  const f = await Storage.get('files', fileId);
  const blobRec = await Storage.get('blobs', 'blob-' + fileId);
  if (!f || !blobRec) return toast('File blob not found');
  if (activePreviewBlobUrl) URL.revokeObjectURL(activePreviewBlobUrl);
  const blob = new Blob([blobRec.data], { type: f.type || 'application/octet-stream' });
  activePreviewBlobUrl = URL.createObjectURL(blob);
  const box = document.getElementById('docPreviewContainer');
  if (f.ext === 'pdf' || f.ext === 'html' || f.ext === 'htm') {
    const sandboxAttr = (f.ext === 'html' || f.ext === 'htm') ? 'sandbox="allow-scripts"' : '';
    box.innerHTML = `<iframe src="${activePreviewBlobUrl}" ${sandboxAttr} style="width:100%;height:520px;border:none;border-radius:8px;background:#fff;"></iframe>`;
  } else if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(f.ext)) {
    box.innerHTML = `<img src="${activePreviewBlobUrl}" alt="${f.name}" style="max-width:100%;max-height:520px;border-radius:8px;" />`;
  } else if (['txt', 'md', 'json', 'csv', 'log'].includes(f.ext)) {
    const txt = await blob.text();
    box.innerHTML = `<pre style="white-space:pre-wrap;background:var(--bg-surface-2);padding:14px;border-radius:8px;">${txt.slice(0, 50000)}</pre>`;
  } else {
    box.innerHTML = `<p>Preview not natively supported for <strong>.${f.ext}</strong>. Use Download to open locally.</p>`;
  }
  Navigation.showView('doc-viewer');
}

async function renderNotes() {
  const notes = await NotesManager.list();
  const q = (document.getElementById('noteSearchInput')?.value || '').toLowerCase();
  const filtered = notes.filter((n) => !q || n.title.toLowerCase().includes(q) || n.category.toLowerCase().includes(q));
  const listEl = document.getElementById('notesList');
  listEl.innerHTML = filtered.map((n) => `
    <div class="card" style="margin-bottom:10px;cursor:pointer;" data-edit-note="${n.id}">
      <strong>${n.title}</strong>
      <div style="font-size:0.78rem;color:var(--text-secondary);">${n.category} · ${new Date(n.updatedAt).toLocaleString()}</div>
    </div>
  `).join('') || '<span class="pill">No notes yet</span>';
}

function renderThemes() {
  const active = ThemeManager.getActiveTheme();
  const grid = document.getElementById('themesGrid');
  grid.innerHTML = ThemeManager.THEMES.map((t) => `
    <div class="card theme-card ${t.id === active ? 'active' : ''}" data-select-theme="${t.id}">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong>${t.name}</strong>
        ${t.id === active ? '<span class="pill">Active</span>' : ''}
      </div>
      <div style="font-size:0.82rem;color:var(--text-secondary);margin-top:4px;">${t.desc}</div>
      <div class="theme-swatches">
        ${t.colors.map((c) => `<div class="swatch" style="background:${c}"></div>`).join('')}
      </div>
    </div>
  `).join('');
}

async function renderTrash() {
  const rows = await Storage.getAll('trash');
  const wrap = document.getElementById('trashList');
  wrap.innerHTML = rows.map((r) => {
    const label = r.folder?.name || r.file?.name || r.note?.title || r.id;
    return `
      <div class="card" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <div><strong>${label}</strong> <span class="pill">${r.itemType}</span></div>
        <div style="display:flex;gap:6px;">
          <button class="btn btn-sm btn-primary" data-restore-trash="${r.id}">Restore</button>
          <button class="btn btn-sm btn-danger" data-purge-trash="${r.id}">Delete Forever</button>
        </div>
      </div>
    `;
  }).join('') || '<span class="pill">Trash is empty</span>';
}

async function renderActivity() {
  const rows = await ActivityLog.list();
  document.getElementById('activityTableBody').innerHTML = rows.map((r) => `
    <tr>
      <td>${new Date(r.timestamp).toLocaleString()}</td>
      <td><span class="pill">${r.type}</span></td>
      <td>${r.description}</td>
    </tr>
  `).join('') || '<tr><td colspan="3">No activity recorded.</td></tr>';
}

function renderShortcutsView() {
  const web = ShortcutsManager.getWebShortcuts();
  document.getElementById('webShortcutsList').innerHTML = web.map((s, idx) => `
    <div class="card" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <div><strong>${s.icon || '🔗'} ${s.name}</strong> — <a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.url}</a></div>
      <button class="btn btn-sm btn-danger" data-del-shortcut="${idx}">Delete</button>
    </div>
  `).join('');

  const kbs = ShortcutsManager.getKeybinds();
  document.getElementById('keybindsTableBody').innerHTML = kbs.map((k) => `
    <tr><td>${k.label}</td><td><span class="pill">${k.combo}</span></td></tr>
  `).join('');
}

async function initProfileForm() {
  const p = await ProfileManager.getProfile();
  document.getElementById('profFullName').value = p.fullName || '';
  document.getElementById('profDisplayName').value = p.displayName || '';
  document.getElementById('profTitle').value = p.title || '';
  document.getElementById('profMobile').value = p.mobile || '';
  document.getElementById('profWhatsapp').value = p.whatsapp || '';
  document.getElementById('profEmail').value = p.email || '';
  document.getElementById('profBio').value = p.bio || '';
  document.getElementById('profExtra').value = p.extraInfo || '';
  document.getElementById('profLocalOnly').checked = p.keepLocalOnly !== false;
  const img = document.getElementById('profPhotoPreview');
  img.src = p.photoDataUrl || 'assets/icons/tr-logo.svg';
  img.dataset.photo = p.photoDataUrl || '';
}

async function initBrandingForm() {
  const b = await BrandingManager.getBranding();
  document.getElementById('brandAppName').value = b.appName;
  document.getElementById('brandSubtitle').value = b.subtitle;
  document.getElementById('brandDescription').value = b.description;
  document.getElementById('brandPageTitle').value = b.pageTitle;
  const logoImg = document.getElementById('brandLogoPreview');
  logoImg.src = b.logoDataUrl || 'assets/icons/tr-logo.svg';
  logoImg.dataset.logo = b.logoDataUrl || '';
}

async function initDashboardEditorForm() {
  const cfg = DashboardEditor.getConfig();
  document.getElementById('editDashTitle').value = cfg.title;
  document.getElementById('editDashSubtitle').value = cfg.subtitle;
  document.getElementById('editDashWelcome').value = cfg.welcomeMessage;
  document.getElementById('editDashDesc').value = cfg.description;
  document.getElementById('editDashBanner').checked = cfg.bannerVisible;
}

function readImageFile(input, callback) {
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => callback(reader.result);
  reader.readAsDataURL(file);
}

function bindEvents() {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => Navigation.showView(btn.dataset.view));
  });

  document.getElementById('btnToggleSidebar').addEventListener('click', () => {
    const sb = document.getElementById('sidebar');
    if (window.innerWidth <= 960) sb.classList.toggle('mobile-open');
    else sb.classList.toggle('collapsed');
  });

  document.getElementById('btnNavBack').addEventListener('click', () => Navigation.back());
  document.getElementById('btnNavForward').addEventListener('click', () => Navigation.forward());
  document.getElementById('btnPresentTop').addEventListener('click', () => PresentationMode.toggle());
  document.getElementById('btnExitPresentation').addEventListener('click', () => PresentationMode.exit());

  // Global search
  const runGlobalSearch = async () => {
    const q = document.getElementById('globalSearchInput').value;
    const cat = document.getElementById('searchCategoryFilter').value;
    const type = document.getElementById('searchTypeFilter').value;
    const [folders, files, notes] = await Promise.all([FolderManager.list(), FileManager.list(), NotesManager.list()]);
    const results = SearchEngine.run(q, {
      materials: materialsData,
      folders,
      files,
      notes,
      shortcuts: ShortcutsManager.getWebShortcuts(),
      category: cat,
      type
    });
    const wrap = document.getElementById('searchResultsList');
    wrap.innerHTML = results.map((r) => `
      <div class="card" style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;">
        <div><strong>${r.title}</strong> <span class="pill">${r.kind}</span> <span style="color:var(--text-secondary);font-size:0.8rem;">${r.subtitle}</span></div>
        <button class="btn btn-sm btn-primary" data-search-open="${r.kind}:${r.id}">Open</button>
      </div>
    `).join('') || '<p>No matching items found.</p>';
    Navigation.showView('search');
  };
  document.getElementById('globalSearchInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') runGlobalSearch();
  });
  document.getElementById('btnRunSearch').addEventListener('click', runGlobalSearch);

  // Delegated clicks
  document.body.addEventListener('click', async (e) => {
    const t = e.target.closest('button, div[data-select-theme]');
    if (!t) return;
    if (t.dataset.openLesson) openLesson(t.dataset.openLesson);
    if (t.dataset.favLesson) {
      const m = materialsData.find((x) => x.id === t.dataset.favLesson);
      if (m) toggleFavorite({ id: m.id, title: m.title, kind: 'lesson' });
    }
    if (t.dataset.filterSection) {
      renderLessons(t.dataset.filterSection);
      Navigation.showView('lessons');
    }
    if (t.dataset.selectTheme) {
      await ThemeManager.applyTheme(t.dataset.selectTheme, true);
      renderThemes();
      updateSaveIndicator('Theme saved');
      toast('Theme applied');
    }
    if (t.dataset.renameFolder) {
      const name = prompt('New folder name:');
      if (name) { await FolderManager.updateFolder(t.dataset.renameFolder, { name }); renderFolders(); renderDashboard(); }
    }
    if (t.dataset.delFolder) {
      if (confirm('Move folder and its files to Trash?')) { await FolderManager.moveToTrash(t.dataset.delFolder); renderFolders(); renderFiles(); renderTrash(); }
    }
    if (t.dataset.previewFile) previewUploadedFile(t.dataset.previewFile);
    if (t.dataset.downloadFile) {
      const f = await Storage.get('files', t.dataset.downloadFile);
      if (f) await DownloadManager.downloadUploadedFile(f);
    }
    if (t.dataset.renameFile) {
      const name = prompt('New file name:');
      if (name) { await FileManager.renameFile(t.dataset.renameFile, name); renderFiles(); }
    }
    if (t.dataset.delFile) {
      if (confirm('Move file to Trash?')) { await FileManager.moveToTrash(t.dataset.delFile); renderFiles(); renderTrash(); }
    }
    if (t.dataset.editNote) {
      const n = await Storage.get('notes', t.dataset.editNote);
      if (n) {
        currentNoteId = n.id;
        document.getElementById('noteTitle').value = n.title;
        document.getElementById('noteCategory').value = n.category;
        document.getElementById('noteTags').value = (n.tags || []).join(', ');
        document.getElementById('noteEditor').innerHTML = n.htmlContent || '';
      }
    }
    if (t.dataset.delShortcut !== undefined) {
      const idx = Number(t.dataset.delShortcut);
      const list = ShortcutsManager.getWebShortcuts();
      list.splice(idx, 1);
      ShortcutsManager.saveWebShortcuts(list);
      renderShortcutsView();
      renderDashboard();
    }
    if (t.dataset.restoreTrash) {
      const rec = await Storage.get('trash', t.dataset.restoreTrash);
      if (rec) {
        if (rec.itemType === 'folder') {
          await Storage.put('folders', rec.folder);
          for (const cf of (rec.childFiles || [])) await Storage.put('files', cf);
        } else if (rec.itemType === 'file') {
          await Storage.put('files', rec.file);
        } else if (rec.itemType === 'note') {
          await Storage.put('notes', rec.note);
        }
        await Storage.remove('trash', rec.id);
        renderTrash(); renderFolders(); renderFiles(); renderNotes();
        toast('Restored from Trash');
      }
    }
    if (t.dataset.purgeTrash) {
      if (confirm('Permanently delete this item?')) {
        await Storage.remove('trash', t.dataset.purgeTrash);
        renderTrash();
      }
    }
    if (t.dataset.searchOpen) {
      const [kind, id] = t.dataset.searchOpen.split(':');
      if (kind === 'lesson') openLesson(id);
      else if (kind === 'file') previewUploadedFile(id);
      else if (kind === 'note') { Navigation.showView('notes'); }
      else if (kind === 'folder') { Navigation.showView('folders'); }
    }
  });

  // Viewer toolbar
  document.getElementById('btnViewerReload').addEventListener('click', () => {
    const frame = document.getElementById('lessonIframe');
    if (frame.src) frame.src = frame.src;
  });
  document.getElementById('btnViewerPresent').addEventListener('click', () => PresentationMode.enter());
  document.getElementById('btnViewerHome').addEventListener('click', () => Navigation.showView('dashboard'));

  // Folders
  document.getElementById('btnCreateFolder').addEventListener('click', async () => {
    const name = document.getElementById('newFolderName').value.trim();
    if (!name) return toast('Enter a folder name');
    await FolderManager.createFolder({
      name,
      colorClass: document.getElementById('newFolderColor').value,
      icon: document.getElementById('newFolderIcon').value || '📁',
      description: document.getElementById('newFolderDesc').value
    });
    document.getElementById('newFolderName').value = '';
    renderFolders();
    renderDashboard();
    toast('Folder created');
  });

  // Upload dropzone
  const dropzone = document.getElementById('uploadDropzone');
  const fileInput = document.getElementById('fileUploadInput');
  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
  dropzone.addEventListener('drop', async (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    const folderId = document.getElementById('uploadFolderSelect').value;
    await UploadManager.uploadFiles(e.dataTransfer.files, folderId, (p) => {
      document.getElementById('uploadProgressBar').value = p;
    });
    renderFiles();
    renderFolders();
    renderDashboard();
    toast('Files uploaded locally');
  });
  fileInput.addEventListener('change', async () => {
    const folderId = document.getElementById('uploadFolderSelect').value;
    await UploadManager.uploadFiles(fileInput.files, folderId, (p) => {
      document.getElementById('uploadProgressBar').value = p;
    });
    fileInput.value = '';
    renderFiles();
    renderFolders();
    renderDashboard();
    toast('Files uploaded locally');
  });

  // Notes
  document.querySelectorAll('[data-cmd]').forEach((btn) => {
    btn.addEventListener('click', () => document.execCommand(btn.dataset.cmd, false, null));
  });
  document.getElementById('btnNewNote').addEventListener('click', () => {
    currentNoteId = null;
    document.getElementById('noteTitle').value = '';
    document.getElementById('noteTags').value = '';
    document.getElementById('noteEditor').innerHTML = '';
  });
  document.getElementById('btnSaveNote').addEventListener('click', async () => {
    const saved = await NotesManager.saveNote({
      id: currentNoteId,
      title: document.getElementById('noteTitle').value,
      category: document.getElementById('noteCategory').value,
      tags: document.getElementById('noteTags').value,
      htmlContent: document.getElementById('noteEditor').innerHTML
    }, !currentNoteId);
    currentNoteId = saved.id;
    renderNotes();
    renderDashboard();
    updateSaveIndicator('Note saved');
    toast('Note saved');
  });
  document.getElementById('btnExportNoteMd').addEventListener('click', () => {
    const title = document.getElementById('noteTitle').value || 'note';
    const text = document.getElementById('noteEditor').innerText || '';
    DownloadManager.downloadText(`${title}.md`, `# ${title}

${text}`, 'text/markdown');
  });
  document.getElementById('noteSearchInput').addEventListener('input', renderNotes);

  // Profile
  document.getElementById('profPhotoInput').addEventListener('change', (e) => {
    readImageFile(e.target, (dataUrl) => {
      const img = document.getElementById('profPhotoPreview');
      img.src = dataUrl;
      img.dataset.photo = dataUrl;
    });
  });
  document.getElementById('btnSaveProfile').addEventListener('click', async () => {
    await ProfileManager.saveProfile({
      fullName: document.getElementById('profFullName').value,
      displayName: document.getElementById('profDisplayName').value,
      title: document.getElementById('profTitle').value,
      mobile: document.getElementById('profMobile').value,
      whatsapp: document.getElementById('profWhatsapp').value,
      email: document.getElementById('profEmail').value,
      bio: document.getElementById('profBio').value,
      extraInfo: document.getElementById('profExtra').value,
      keepLocalOnly: document.getElementById('profLocalOnly').checked,
      photoDataUrl: document.getElementById('profPhotoPreview').dataset.photo || ''
    });
    renderDashboard();
    updateSaveIndicator('Profile saved');
    toast('Profile saved locally');
  });
  document.getElementById('btnResetProfile').addEventListener('click', async () => {
    await ProfileManager.resetProfile();
    await initProfileForm();
    renderDashboard();
    toast('Profile reset');
  });

  // Branding
  document.getElementById('brandLogoInput').addEventListener('change', (e) => {
    readImageFile(e.target, (dataUrl) => {
      const img = document.getElementById('brandLogoPreview');
      img.src = dataUrl;
      img.dataset.logo = dataUrl;
    });
  });
  document.getElementById('btnSaveBranding').addEventListener('click', async () => {
    const b = await BrandingManager.saveBranding({
      appName: document.getElementById('brandAppName').value,
      subtitle: document.getElementById('brandSubtitle').value,
      description: document.getElementById('brandDescription').value,
      pageTitle: document.getElementById('brandPageTitle').value,
      logoDataUrl: document.getElementById('brandLogoPreview').dataset.logo || ''
    });
    BrandingManager.applyToDOM(b);
    updateSaveIndicator('Branding saved');
    toast('Branding saved');
  });
  document.getElementById('btnResetBranding').addEventListener('click', async () => {
    const b = await BrandingManager.resetBranding();
    BrandingManager.applyToDOM(b);
    await initBrandingForm();
    toast('Branding restored to default');
  });

  // Dashboard Editor
  document.getElementById('btnSaveDashEditor').addEventListener('click', async () => {
    const cfg = DashboardEditor.getConfig();
    cfg.title = document.getElementById('editDashTitle').value;
    cfg.subtitle = document.getElementById('editDashSubtitle').value;
    cfg.welcomeMessage = document.getElementById('editDashWelcome').value;
    cfg.description = document.getElementById('editDashDesc').value;
    cfg.bannerVisible = document.getElementById('editDashBanner').checked;
    await DashboardEditor.saveConfig(cfg);
    renderDashboard();
    updateSaveIndicator('Dashboard saved');
    toast('Dashboard layout saved');
  });
  document.getElementById('btnResetDashEditor').addEventListener('click', async () => {
    await DashboardEditor.resetConfig();
    await initDashboardEditorForm();
    renderDashboard();
    toast('Dashboard restored');
  });

  // Web Shortcuts
  document.getElementById('btnAddShortcut').addEventListener('click', () => {
    const name = document.getElementById('scName').value.trim();
    const url = document.getElementById('scUrl').value.trim();
    if (!name || !url) return toast('Enter shortcut name and URL');
    const list = ShortcutsManager.getWebShortcuts();
    list.push({
      id: 'sc-' + Date.now(),
      name,
      url,
      icon: document.getElementById('scIcon').value || '🔗',
      description: document.getElementById('scDesc').value || ''
    });
    ShortcutsManager.saveWebShortcuts(list);
    document.getElementById('scName').value = '';
    document.getElementById('scUrl').value = '';
    renderShortcutsView();
    renderDashboard();
    toast('Shortcut added');
  });

  // Backup & Restore
  document.getElementById('btnExportBackup').addEventListener('click', async () => {
    await BackupManager.exportJSON();
    toast('Backup JSON exported');
  });
  document.getElementById('btnImportBackup').addEventListener('click', () => {
    document.getElementById('backupFileInput').click();
  });
  document.getElementById('backupFileInput').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await BackupManager.importJSON(text, 'merge');
      await Promise.all([renderFolders(), renderFiles(), renderNotes(), renderDashboard()]);
      toast('Backup restored (merged)');
    } catch (err) {
      toast('Restore failed: ' + err.message);
    }
  });

  document.getElementById('btnClearActivity').addEventListener('click', async () => {
    await ActivityLog.clear();
    renderActivity();
    renderDashboard();
  });

  // Keyboard shortcuts (ignore inside iframe)
  document.addEventListener('keydown', (e) => {
    if (document.activeElement?.tagName === 'IFRAME') return;
    if (e.key === 'Escape' && PresentationMode.isActive()) {
      PresentationMode.exit();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      document.getElementById('globalSearchInput').focus();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'h') {
      e.preventDefault();
      Navigation.showView('dashboard');
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      document.getElementById('sidebar').classList.toggle('collapsed');
    } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      PresentationMode.toggle();
    }
  });

  // Online / Offline indicator
  const updateNet = () => {
    const dot = document.getElementById('netDot');
    const txt = document.getElementById('netText');
    const online = navigator.onLine;
    dot.classList.toggle('offline', !online);
    txt.textContent = online ? 'Online (Local-First)' : 'Offline Mode';
  };
  window.addEventListener('online', updateNet);
  window.addEventListener('offline', updateNet);
  updateNet();
}

async function boot() {
  await Storage.openDB();
  await ThemeManager.applyTheme(ThemeManager.getActiveTheme(), false);
  const branding = await BrandingManager.getBranding();
  BrandingManager.applyToDOM(branding);
  await FolderManager.ensureDefaults();
  await loadMaterialsManifest();

  bindEvents();
  renderLessons();
  renderThemes();
  await Promise.all([
    renderDashboard(),
    renderFolders(),
    renderFiles(),
    renderNotes(),
    renderTrash(),
    renderActivity(),
    initProfileForm(),
    initBrandingForm(),
    initDashboardEditorForm()
  ]);
  renderShortcutsView();
  updateSaveIndicator('Ready');

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  }
}

boot();
