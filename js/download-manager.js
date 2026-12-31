import { Storage } from './storage.js';

export const DownloadManager = (() => {
  async function downloadUploadedFile(fileMeta) {
    const blobRec = await Storage.get('blobs', 'blob-' + fileMeta.id);
    if (!blobRec || !blobRec.data) return false;
    const blob = new Blob([blobRec.data], { type: fileMeta.type || 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileMeta.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return true;
  }

  function downloadText(filename, content, mimeType = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  return { downloadUploadedFile, downloadText };
})();
