import { Storage } from './storage.js';
import { ActivityLog } from './activity-log.js';

export const UploadManager = (() => {
  const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB local safety guard

  async function uploadFiles(fileList, folderId = 'fld-charging', onProgress = null) {
    const files = Array.from(fileList || []);
    const results = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (f.size > MAX_FILE_BYTES) {
        results.push({ ok: false, name: f.name, reason: 'Exceeds 50MB local limit' });
        continue;
      }
      const id = 'file-' + Date.now() + '-' + i + '-' + Math.random().toString(36).slice(2, 6);
      const buffer = await f.arrayBuffer();
      await Storage.put('blobs', { id: 'blob-' + id, mimeType: f.type || 'application/octet-stream', data: buffer });
      const meta = {
        id,
        name: f.name,
        size: f.size,
        type: f.type || 'application/octet-stream',
        ext: (f.name.split('.').pop() || '').toLowerCase(),
        folderId,
        uploadedAt: new Date().toISOString(),
        source: 'local-upload'
      };
      await Storage.put('files', meta);
      await ActivityLog.log('File Uploaded', `Uploaded "${f.name}"`);
      results.push({ ok: true, file: meta });
      if (onProgress) onProgress(Math.round(((i + 1) / files.length) * 100));
    }
    return results;
  }

  return { uploadFiles, MAX_FILE_BYTES };
})();
