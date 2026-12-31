import { Storage } from './storage.js';

export const ShortcutsManager = (() => {
  const DEFAULT_WEB_SHORTCUTS = [
    { id: 'sc-1', name: 'GitHub', url: 'https://github.com', category: 'Reference', icon: '🐙', description: 'Repository & releases' },
    { id: 'sc-2', name: 'YouTube', url: 'https://youtube.com', category: 'Training', icon: '▶️', description: 'Repair video lectures' },
    { id: 'sc-3', name: 'Google', url: 'https://google.com', category: 'Search', icon: '🔍', description: 'Datasheet lookup' }
  ];

  const DEFAULT_KEYBINDS = [
    { id: 'kb-search', action: 'search', label: 'Global Search', combo: 'Ctrl+K' },
    { id: 'kb-home', action: 'home', label: 'Dashboard Home', combo: 'Ctrl+H' },
    { id: 'kb-sidebar', action: 'sidebar', label: 'Toggle Sidebar', combo: 'Ctrl+B' },
    { id: 'kb-save', action: 'save', label: 'Save Current Editable Item', combo: 'Ctrl+S' },
    { id: 'kb-note', action: 'note', label: 'New Note', combo: 'Ctrl+N' },
    { id: 'kb-present', action: 'present', label: 'TV Presentation Mode', combo: 'Ctrl+Shift+P' },
    { id: 'kb-exit-present', action: 'exitPresent', label: 'Exit Presentation Mode', combo: 'Escape' }
  ];

  function getWebShortcuts() {
    return Storage.getPref('web_shortcuts', DEFAULT_WEB_SHORTCUTS);
  }
  function saveWebShortcuts(list) {
    Storage.setPref('web_shortcuts', list);
  }
  function getKeybinds() {
    return Storage.getPref('keybinds', DEFAULT_KEYBINDS);
  }
  function saveKeybinds(list) {
    Storage.setPref('keybinds', list);
  }
  function hasConflict(keybinds, combo, ignoreId = null) {
    const norm = combo.trim().toLowerCase();
    return keybinds.some((k) => k.id !== ignoreId && k.combo.trim().toLowerCase() === norm);
  }
  return { DEFAULT_WEB_SHORTCUTS, DEFAULT_KEYBINDS, getWebShortcuts, saveWebShortcuts, getKeybinds, saveKeybinds, hasConflict };
})();
