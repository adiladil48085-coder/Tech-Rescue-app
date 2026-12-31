import { Storage } from './storage.js';
export const ActivityLog = (() => {
  async function log(type, description) {
    const entry = {
      id: 'act-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      type,
      description,
      timestamp: new Date().toISOString()
    };
    await Storage.put('activity', entry);
    return entry;
  }
  async function list() {
    const rows = await Storage.getAll('activity');
    return rows.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }
  async function clear() {
    await Storage.clearStore('activity');
  }
  return { log, list, clear };
})();
