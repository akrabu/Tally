const UPDATE_INTERVAL_MS = 5 * 60 * 1000;
const RETRY_DELAY_MS = 1000;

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
  let retryTimer;
  let checking;
  let registration;

  function applyWhenSafe(button) {
    const waiting = registration?.waiting;
    if (document.hidden || (!waiting && !reloadPending)) return false;
    if (!canReload(button)) {
      retryTimer ??= window.setTimeout(() => {
        retryTimer = undefined;
        applyWhenSafe();
      }, RETRY_DELAY_MS);
      return false;
    }
    window.clearTimeout(retryTimer);
    retryTimer = undefined;
    if (reloadPending) {
      reloadPending = false;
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
      applyWhenSafe(updateButton);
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
  }

  async function checkForAppUpdate(button) {
    try {
      if (!reloadPending) await (checking ??= findUpdate().finally(() => { checking = null; }));
      if (registration?.waiting || reloadPending) {
        return applyWhenSafe(button)
          ? 'Applying the update…'
          : 'Update ready. It will apply when you return to the scoreboard with timers stopped.';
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
  window.addEventListener('pageshow', event => { if (event.persisted) checkOnReturn(); });
  window.setInterval(checkOnReturn, UPDATE_INTERVAL_MS);
  checkOnReturn();
  return checkForAppUpdate;
}
