(function () {
  if (window.__WHEEL_CTRL_INSTALLED__) return;
  window.__WHEEL_CTRL_INSTALLED__ = true;

  const originalRandom = Math.random;
  let forcedValue = null;

  let keyMap = {
    F1: 0.0833,
    F2: 0.25,
    F3: 0.4167,
    F4: 0.5833,
    F5: 0.75,
    F6: 0.9167
  };

  Math.random = function () {
    return forcedValue !== null ? forcedValue : originalRandom.apply(this, arguments);
  };

  window.addEventListener("message", (event) => {
    if (event.source !== window || !event.data) return;
    if (event.data.type === "__WHEEL_CTRL_CONFIG__") {
      keyMap = event.data.keyMap || {};
    }
  });

  window.postMessage({ type: "__WHEEL_CTRL_REQ__" }, "*");

  function blockAndHandle(e) {
    if (e.key === "Escape") {
      forcedValue = null;
      return;
    }

    const code = e.code || e.key;
    if (!e.altKey && !e.ctrlKey && !e.metaKey && /^F([1-9]|1[0-2])$/.test(code)) {
      const val = keyMap[code];
      if (val !== undefined && val !== null && !Number.isNaN(Number(val))) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        if (e.type === "keydown") {
          forcedValue = Math.min(0.999999, Math.max(0, Number(val)));
        }
      }
    }
  }

  ["keydown", "keyup", "keypress"].forEach((evt) => {
    window.addEventListener(evt, blockAndHandle, { capture: true, passive: false });
  });
  window.addEventListener("help", (e) => {
    e.preventDefault();
    e.stopPropagation();
  }, true);
})();