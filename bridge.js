(function () {
  const DEFAULT_MAP = {
    F1: 0.0833,
    F2: 0.25,
    F3: 0.4167,
    F4: 0.5833,
    F5: 0.75,
    F6: 0.9167
  };

  function pushConfig(keyMap) {
    window.postMessage({ type: "__WHEEL_CTRL_CONFIG__", keyMap }, "*");
  }

  function loadAndPush() {
    chrome.storage.local.get(["keyMap"], (res) => {
      pushConfig(res.keyMap || DEFAULT_MAP);
    });
  }

  window.addEventListener("message", (event) => {
    if (event.source !== window || !event.data) return;
    if (event.data.type === "__WHEEL_CTRL_REQ__") {
      loadAndPush();
    }
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.keyMap) {
      pushConfig(changes.keyMap.newValue || {});
    }
  });

  loadAndPush();
})();