import { Storage } from './storage.js';
import { ActivityLog } from './activity-log.js';

export const BrandingManager = (() => {
  const DEFAULTS = {
    appName: 'TECH RESCUE',
    subtitle: 'Desktop Teaching & Management System',
    description: 'Mobile Phone Repairing, Chip-Level Diagnostics & Technical Training',
    pageTitle: 'TECH RESCUE — Desktop Teaching & Management System',
    logoDataUrl: '',
    faviconDataUrl: ''
  };

  async function getBranding() {
    const blob = await Storage.get('blobs', 'branding-assets');
    const prefs = Storage.getPref('branding', {});
    return {
      ...DEFAULTS,
      ...prefs,
      logoDataUrl: blob?.logoDataUrl || '',
      faviconDataUrl: blob?.faviconDataUrl || ''
    };
  }

  async function saveBranding(data) {
    const prefs = {
      appName: (data.appName || DEFAULTS.appName).trim(),
      subtitle: (data.subtitle || DEFAULTS.subtitle).trim(),
      description: (data.description || DEFAULTS.description).trim(),
      pageTitle: (data.pageTitle || `${data.appName || DEFAULTS.appName} — Teaching System`).trim()
    };
    Storage.setPref('branding', prefs);
    await Storage.put('blobs', {
      id: 'branding-assets',
      logoDataUrl: data.logoDataUrl || '',
      faviconDataUrl: data.faviconDataUrl || ''
    });
    await ActivityLog.log('Branding Updated', `Updated app branding to ${prefs.appName}`);
    return await getBranding();
  }

  async function resetBranding() {
    Storage.setPref('branding', DEFAULTS);
    await Storage.remove('blobs', 'branding-assets');
    await ActivityLog.log('Branding Reset', 'Restored default TECH RESCUE branding');
    return { ...DEFAULTS };
  }

  function applyToDOM(b) {
    document.title = b.pageTitle || DEFAULTS.pageTitle;
    const nameEl = document.getElementById('sidebarBrandName');
    const subEl = document.getElementById('sidebarBrandSub');
    const logoEl = document.getElementById('sidebarBrandLogo');
    const favEl = document.getElementById('appFavicon');
    if (nameEl) nameEl.textContent = b.appName;
    if (subEl) subEl.textContent = b.subtitle;
    if (logoEl) logoEl.src = b.logoDataUrl || 'assets/icons/tr-logo.svg';
    if (favEl) favEl.href = b.faviconDataUrl || 'assets/icons/tr-logo.svg';
  }

  return { DEFAULTS, getBranding, saveBranding, resetBranding, applyToDOM };
})();
