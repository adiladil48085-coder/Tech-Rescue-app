import { Storage } from './storage.js';
import { ActivityLog } from './activity-log.js';

export const FileManager = (() => {
  async function list() {
    const rows = await Storage.getAll('files');
    return rows.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
  }
  async function renameFile(id, newName) {
    const f = await Storage.get('files', id);
    if (!f) return null;
    f.name = newName.trim();
    f.ext = (f.name.split('.').pop() || '').toLowerCase();
    await Storage.put('files', f);
    await ActivityLog.log('File Renamed', `Renamed file to "${f.name}"`);
    return f;
  }
  async function moveFile(id, folderId) {
    const f = await Storage.get('files', id);
    if (!f) return null;
    f.folderId = folderId;
    await Storage.put('files', f);
    return f;
  }
  async function moveToTrash(id) {
    const f = await Storage.get('files', id);
    if (!f) return;
    await Storage.put('trash', {
      id: 'trash-file-' + id,
      itemType: 'file',
      deletedAt: new Date().toISOString(),
      file: f
    });
    await Storage.remove('files', id);
    await ActivityLog.log('File Deleted', `Moved "${f.name}" to Trash`);
  }
  return { list, renameFile, moveFile, moveToTrash };
})();
