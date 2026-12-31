import { Storage } from './storage.js';
import { ActivityLog } from './activity-log.js';

export const NotesManager = (() => {
  async function list() {
    const rows = await Storage.getAll('notes');
    return rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
  async function saveNote(note, isNew = false) {
    const record = {
      id: note.id || ('note-' + Date.now()),
      title: (note.title || 'Untitled Note').trim(),
      category: note.category || 'Mobile Hardware',
      folderId: note.folderId || '',
      tags: Array.isArray(note.tags) ? note.tags : String(note.tags || '').split(',').map(s => s.trim()).filter(Boolean),
      description: note.description || '',
      htmlContent: note.htmlContent || '',
      favorite: !!note.favorite,
      updatedAt: new Date().toISOString()
    };
    await Storage.put('notes', record);
    await ActivityLog.log(isNew ? 'Note Created' : 'Note Edited', `${isNew ? 'Created' : 'Saved'} note "${record.title}"`);
    return record;
  }
  async function moveToTrash(id) {
    const note = await Storage.get('notes', id);
    if (!note) return;
    await Storage.put('trash', {
      id: 'trash-note-' + id,
      itemType: 'note',
      deletedAt: new Date().toISOString(),
      note
    });
    await Storage.remove('notes', id);
    await ActivityLog.log('Note Deleted', `Moved note "${note.title}" to Trash`);
  }
  return { list, saveNote, moveToTrash };
})();
