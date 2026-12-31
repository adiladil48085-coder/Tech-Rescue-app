import { Storage } from './storage.js';
import { ActivityLog } from './activity-log.js';

export const ThemeManager = (() => {
  const THEMES = [
    { id: 'midnight-black', name: 'Midnight Black', desc: 'Dark charcoal sidebar, cyan blue accents', colors: ['#0b0d10', '#12161c', '#06b6d4', '#f1f5f9'] },
    { id: 'arctic-light', name: 'Arctic Light', desc: 'Clean white workspace, professional blue accents', colors: ['#f8fafc', '#eef2f6', '#2563eb', '#0f172a'] },
    { id: 'ocean-blue', name: 'Ocean Blue', desc: 'Deep navy canvas, electric cyan accents', colors: ['#071324', '#0c1d36', '#38bdf8', '#f0f9ff'] },
    { id: 'graphite-grey', name: 'Graphite Grey', desc: 'Slate surface, teal & silver accents', colors: ['#181a1d', '#202328', '#14b8a6', '#e5e7eb'] },
    { id: 'soft-sand', name: 'Soft Sand', desc: 'Warm off-white paper, amber accents', colors: ['#f6f2ea', '#ebe4d7', '#d97706', '#292524'] }
  ];

  function getActiveTheme() {
    return Storage.getPref('theme', 'midnight-black');
  }

  async function applyTheme(themeId, recordActivity = false) {
    const valid = THEMES.some((t) => t.id === themeId) ? themeId : 'midnight-black';
    document.documentElement.setAttribute('data-theme', valid);
    Storage.setPref('theme', valid);
    if (recordActivity) {
      await ActivityLog.log('Theme Changed', `Switched theme to ${valid}`);
    }
    return valid;
  }

  return { THEMES, getActiveTheme, applyTheme };
})();
