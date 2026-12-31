export const Navigation = (() => {
  const historyStack = [];
  let historyIndex = -1;

  function showView(viewId, pushHistory = true) {
    document.querySelectorAll('.view-section').forEach((el) => el.classList.remove('active'));
    const target = document.getElementById('view-' + viewId);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewId);
    });

    document.getElementById('sidebar')?.classList.remove('mobile-open');

    if (pushHistory) {
      historyStack.splice(historyIndex + 1);
      historyStack.push({ viewId });
      historyIndex = historyStack.length - 1;
    }
  }

  function back() {
    if (historyIndex > 0) {
      historyIndex--;
      showView(historyStack[historyIndex].viewId, false);
    }
  }

  function forward() {
    if (historyIndex < historyStack.length - 1) {
      historyIndex++;
      showView(historyStack[historyIndex].viewId, false);
    }
  }

  return { showView, back, forward };
})();
