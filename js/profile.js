import { Storage } from './storage.js';
import { ActivityLog } from './activity-log.js';

export const ProfileManager = (() => {
  const DEFAULTS = {
    fullName: 'Lead Instructor',
    displayName: 'Tech Rescue Trainer',
    title: 'Chip-Level Mobile Repair Educator',
    mobile: '',
    whatsapp: '',
    email: '',
    bio: 'Local-first teaching profile. Stored locally in your browser.',
    extraInfo: '',
    keepLocalOnly: true
  };

  async function getProfile() {
    const prefs = Storage.getPref('profile', DEFAULTS);
    const photo = await Storage.get('blobs', 'profile-photo');
    return { ...DEFAULTS, ...prefs, photoDataUrl: photo?.dataUrl || '' };
  }

  async function saveProfile(profileData) {
    const { photoDataUrl, ...meta } = profileData;
    Storage.setPref('profile', { ...DEFAULTS, ...meta });
    if (photoDataUrl) {
      await Storage.put('blobs', { id: 'profile-photo', dataUrl: photoDataUrl });
    } else {
      await Storage.remove('blobs', 'profile-photo');
    }
    await ActivityLog.log('Profile Updated', `Saved profile for ${meta.displayName || meta.fullName}`);
    return await getProfile();
  }

  async function resetProfile() {
    Storage.setPref('profile', DEFAULTS);
    await Storage.remove('blobs', 'profile-photo');
    await ActivityLog.log('Profile Reset', 'Reset user profile to defaults');
    return await getProfile();
  }

  return { DEFAULTS, getProfile, saveProfile, resetProfile };
})();
