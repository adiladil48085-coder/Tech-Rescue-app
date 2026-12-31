import { Storage } from './storage.js';
import { DownloadManager } from './download-manager.js';

export const BackupManager = (() => {
  async function exportJSON() {
    const [folders, files, notes, activity] = await Promise.all([
      Storage.getAll('folders'),
      Storage.getAll('files'),
      Storage.getAll('notes'),
      Storage.getAll('activity')
    ]);
    const payload = {
      app: 'TECH RESCUE',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      prefs: {
        theme: Storage.getPref('theme'),
        branding: Storage.getPref('branding'),
        profile: Storage.getPref('profile'),
        dashboard_config: Storage.getPref('dashboard_config'),
        web_shortcuts: Storage.getPref('web_shortcuts'),
        keybinds: Storage.getPref('keybinds'),
        favorites: Storage.getPref('favorites', []),
        recent: Storage.getPref('recent', [])
      },
      data: { folders, files, notes, activity }
    };
    const json = JSON.stringify(payload, null, 2);
    DownloadManager.downloadText(`tech-rescue-backup-${Date.now()}.json`, json, 'application/json');
    return payload;
  }

  async function importJSON(jsonText, mode = 'merge') {
    const parsed = JSON.parse(jsonText);
    if (!parsed || parsed.app !== 'TECH RESCUE' || !parsed.data) {
      throw new Error('Invalid TECH RESCUE backup structure.');
    }
    if (mode === 'overwrite') {
      await Storage.clearStore('folders');
      await Storage.clearStore('files');
      await Storage.clearStore('notes');
    }
    for (const f of (parsed.data.folders || [])) await Storage.put('folders', f);
    for (const f of (parsed.data.files || [])) await Storage.put('files', f);
    for (const n of (parsed.data.notes || [])) await Storage.put('notes', n);

    if (parsed.prefs) {
      for (const [k, v] of Object.entries(parsed.prefs)) {
        if (v !== null && v !== undefined) Storage.setPref(k, v);
      }
    }
    return true;
  }

  return { exportJSON, importJSON };
})();
