import { Storage } from './storage.js';
import { ActivityLog } from './activity-log.js';

export const DashboardEditor = (() => {
  const DEFAULTS = {
    title: 'TECH RESCUE Teaching Command Center',
    subtitle: 'Chip-Level Mobile Repairing Curriculum & Smartboard Library',
    welcomeMessage: 'Welcome back, Instructor. All 18 original smartboard HTML lessons are preserved intact.',
    description: 'Select any lesson, folder, document, or note below to teach on laptops, monitors, or TV projectors.',
    headerText: 'Smartboard Teaching Workspace',
    bannerVisible: true,
    widgets: [
      { id: 'w-kpis', title: 'Overview Metrics', visible: true },
      { id: 'w-shortcuts', title: 'Quick Access Shortcuts', visible: true },
      { id: 'w-recent', title: 'Recently Opened Lessons', visible: true },
      { id: 'w-favorites', title: 'Favorite Materials', visible: true },
      { id: 'w-sections', title: 'Curriculum Sections', visible: true },
      { id: 'w-activity', title: 'Recent Activity', visible: true }
    ],
    customSections: []
  };

  function getConfig() {
    const saved = Storage.getPref('dashboard_config', null);
    return saved ? { ...DEFAULTS, ...saved } : structuredClone(DEFAULTS);
  }

  async function saveConfig(cfg) {
    Storage.setPref('dashboard_config', cfg);
    await ActivityLog.log('Dashboard Customized', 'Saved dashboard home screen configuration');
    return getConfig();
  }

  async function resetConfig() {
    Storage.setPref('dashboard_config', DEFAULTS);
    await ActivityLog.log('Dashboard Reset', 'Restored default dashboard configuration');
    return structuredClone(DEFAULTS);
  }

  return { DEFAULTS, getConfig, saveConfig, resetConfig };
})();
