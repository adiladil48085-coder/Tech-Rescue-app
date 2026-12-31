export const PresentationMode = (() => {
  function isActive() {
    return document.body.classList.contains('presentation-mode');
  }
  async function enter() {
    document.body.classList.add('presentation-mode');
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
    } catch { /* fallback to CSS presentation mode */ }
  }
  async function exit() {
    document.body.classList.remove('presentation-mode');
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch { /* ignore */ }
  }
  async function toggle() {
    if (isActive()) await exit();
    else await enter();
  }
  return { isActive, enter, exit, toggle };
})();
