import { Storage } from './storage.js';
import { ActivityLog } from './activity-log.js';

export const FolderManager = (() => {
  const DEFAULT_FOLDERS = [
    { id: 'fld-charging', name: 'Charging Section', parentId: null, colorClass: 'cat-color-cyan', icon: '⚡', description: 'VBUS, OVP, BQ 25890H & Charging Flow' },
    { id: 'fld-power', name: 'Power Section', parentId: null, colorClass: 'cat-color-blue', icon: '🔋', description: 'Qualcomm PMIC, MT6358W & MediaTek Power IC' },
    { id: 'fld-display', name: 'Display Section', parentId: null, colorClass: 'cat-color-purple', icon: '🖥️', description: 'LCD Graphic & Backlight PMI 8952 / 8937' },
    { id: 'fld-network', name: 'Network Section', parentId: null, colorClass: 'cat-color-green', icon: '📡', description: 'WTR2965 RF IC, APT IC, SPDT & SP3T Switches' },
    { id: 'fld-comm', name: 'Communication Protocol', parentId: null, colorClass: 'cat-color-teal', icon: '🔌', description: 'I2C, RFFE & SPI Smartboard Lessons' },
    { id: 'fld-onoff', name: 'ON - OFF Section', parentId: null, colorClass: 'cat-color-yellow', icon: '🔘', description: 'Boot sequence & power key diagnostics' },
    { id: 'fld-audio', name: 'Audio Section', parentId: null, colorClass: 'cat-color-orange', icon: '🔊', description: 'Codec, speaker & mic troubleshooting' },
    { id: 'fld-camera', name: 'Camera Section', parentId: null, colorClass: 'cat-color-pink', icon: '📷', description: 'MIPI lanes & camera LDO rails' },
    { id: 'fld-software', name: 'Mobile Software', parentId: null, colorClass: 'cat-color-red', icon: '💾', description: 'Firmware, flashing & partition notes' }
  ];

  async function ensureDefaults() {
    const existing = await Storage.getAll('folders');
    if (existing.length === 0) {
      for (let i = 0; i < DEFAULT_FOLDERS.length; i++) {
        await Storage.put('folders', { ...DEFAULT_FOLDERS[i], order: i });
      }
    }
    return await list();
  }

  async function list() {
    const rows = await Storage.getAll('folders');
    return rows.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }

  async function createFolder({ name, parentId = null, colorClass = 'cat-color-cyan', icon = '📁', description = '' }) {
    const rows = await list();
    const folder = {
      id: 'fld-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      name: name.trim(),
      parentId: parentId || null,
      colorClass,
      icon,
      description,
      order: rows.length
    };
    await Storage.put('folders', folder);
    await ActivityLog.log('Folder Created', `Created folder "${folder.name}"`);
    return folder;
  }

  async function updateFolder(id, patch) {
    const current = await Storage.get('folders', id);
    if (!current) return null;
    const updated = { ...current, ...patch };
    await Storage.put('folders', updated);
    await ActivityLog.log('Folder Renamed', `Updated folder "${updated.name}"`);
    return updated;
  }

  async function moveToTrash(id) {
    const folder = await Storage.get('folders', id);
    if (!folder) return;
    const allFiles = await Storage.getAll('files');
    const childFiles = allFiles.filter((f) => f.folderId === id);
    await Storage.put('trash', {
      id: 'trash-fld-' + id,
      itemType: 'folder',
      deletedAt: new Date().toISOString(),
      folder,
      childFiles
    });
    for (const f of childFiles) {
      await Storage.remove('files', f.id);
    }
    await Storage.remove('folders', id);
    await ActivityLog.log('Folder Deleted', `Moved folder "${folder.name}" to Trash`);
  }

  return { DEFAULT_FOLDERS, ensureDefaults, list, createFolder, updateFolder, moveToTrash };
})();
