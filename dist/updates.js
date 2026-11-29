function waitForInstallation(worker) {
  if (!worker) return;
  return new Promise((resolve, reject) => {
    function onStateChange() {
      if (worker.state === 'parsed' || worker.state === 'installing') return;
      worker.removeEventListener('statechange', onStateChange);
      if (worker.state === 'redundant') reject(new Error('The update could not be cached.'));
      else resolve();
    }
    worker.addEventListener('statechange', onStateChange);
    onStateChange();
  });
}

export function startAppUpdates(canReload) {
  const workers = navigator.serviceWorker;
  if (!workers) return async () => 'Update checks are unavailable in this browser.';

  let controller = workers.controller;
  let reloadPending = false;
  let activating;
  let updateButton;
  let checking;
  let registration;

  function applyWhenSafe(waiting, button) {
    if (document.hidden || !canReload(button)) return false;
    if (reloadPending) {
      window.location.reload();
    } else if (waiting !== activating) {
      waiting.postMessage('activate-update');
      activating = waiting;
      updateButton = button;
    }
    return true;
  }

  workers.addEventListener('controllerchange', () => {
    const previous = controller;
    controller = workers.controller;
    if (controller && previous && controller !== previous) {
      reloadPending = true;
      applyWhenSafe(null, updateButton);
    }
    updateButton = null;
    activating = null;
  });

  async function findUpdate() {
    registration ??= await workers.getRegistration();
    if (!registration && navigator.onLine) {
      registration = await workers.register('./sw.js', {updateViaCache: 'none'});
    }
    if (!registration) return null;
    if (navigator.onLine && !registration.waiting && !registration.installing) await registration.update();
    await waitForInstallation(registration.installing);
    return registration.waiting;
  }

  async function checkForAppUpdate(button) {
    try {
      const waiting = reloadPending ? null : await (checking ??= findUpdate().finally(() => { checking = null; }));
      if (waiting || reloadPending) {
        return applyWhenSafe(waiting, button)
          ? 'Applying the update…'
          : 'Update ready. Finish scoring or pause your timers, then check again.';
      }
      return navigator.onLine ? 'Tally is up to date.' : 'Go online to check for updates.';
    } catch {
      return navigator.onLine ? 'Could not check for updates. Try again shortly.' : 'Go online to check for updates.';
    }
  }

  function checkOnReturn() {
    if (!document.hidden) void checkForAppUpdate();
  }
  document.addEventListener('visibilitychange', checkOnReturn);
  window.addEventListener('online', checkOnReturn);
  checkOnReturn();
  return checkForAppUpdate;
}
