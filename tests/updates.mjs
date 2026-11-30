import assert from 'node:assert/strict';
import {startAppUpdates} from '../dist/updates.js';

export async function checkAppUpdates() {
  const oldWorker = new EventTarget();
  const newWorker = new EventTarget();
  newWorker.state = 'installing';
  const messages = [];
  newWorker.postMessage = message => messages.push(message);
  let checks = 0;
  let reloads = 0;
  const registration = {
    waiting: null,
    installing: null,
    update: async () => {
      checks++;
      registration.installing = newWorker;
    }
  };
  const workers = Object.assign(new EventTarget(), {
    controller: oldWorker,
    getRegistration: async () => registration
  });
  const browser = {serviceWorker: workers, onLine: false};
  const page = Object.assign(new EventTarget(), {hidden: false});
  let deferredApply;
  let periodicCheck;
  const window = Object.assign(new EventTarget(), {
    location: {reload: () => reloads++},
    setTimeout: callback => {deferredApply = callback; return 1;},
    clearTimeout: () => {deferredApply = undefined;},
    setInterval: callback => {periodicCheck = callback;}
  });
  const globals = {navigator: browser, document: page, window};
  const prior = Object.fromEntries(Object.keys(globals).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  const flush = () => new Promise(resolve => setImmediate(resolve));
  try {
    for (const [key, value] of Object.entries(globals)) {
      Object.defineProperty(globalThis, key, {configurable: true, value});
    }
    let idle = false;
    const check = startAppUpdates(() => idle);
    assert.match(await check(), /Go online/);
    assert.equal(checks, 0);

    browser.onLine = true;
    window.dispatchEvent(new Event('online'));
    await flush();
    assert.equal(checks, 1);
    assert.deepEqual(messages, []);

    registration.installing = null;
    registration.waiting = newWorker;
    newWorker.state = 'installed';
    newWorker.dispatchEvent(new Event('statechange'));
    await flush();
    assert.deepEqual(messages, []); // Idle check rejected the update while the app was busy.
    assert.equal(typeof periodicCheck, 'function');
    assert.equal(typeof deferredApply, 'function');
    idle = true;
    deferredApply();
    assert.deepEqual(messages, ['activate-update']);

    // If play resumes before activation finishes, leave the live page alone.
    page.hidden = true;
    registration.waiting = null;
    workers.controller = newWorker;
    workers.dispatchEvent(new Event('controllerchange'));
    assert.equal(reloads, 0);

    // On a later idle visit, even offline, the already cached update can load.
    idle = true;
    browser.onLine = false;
    page.hidden = false;
    page.dispatchEvent(new Event('visibilitychange'));
    await flush();
    assert.equal(reloads, 1);
    assert.equal(checks, 1);
  } finally {
    for (const [key, descriptor] of Object.entries(prior)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
}
