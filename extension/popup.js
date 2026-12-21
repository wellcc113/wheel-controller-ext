const DEFAULT_MAP = {
  F1: 0.0833,
  F2: 0.25,
  F3: 0.4167,
  F4: 0.5833,
  F5: 0.75,
  F6: 0.9167
};

const listEl = document.getElementById("list");
const statusEl = document.getElementById("status");
const segCountEl = document.getElementById("segCount");
const inputs = {};

function showStatus(msg) {
  statusEl.textContent = msg;
  setTimeout(() => { statusEl.textContent = ""; }, 1800);
}

for (let i = 1; i <= 12; i++) {
  const key = `F${i}`;
  const row = document.createElement("div");
  row.className = "row";

  const label = document.createElement("span");
  label.className = "key-label";
  label.textContent = key;

  const input = document.createElement("input");
  input.type = "number";
  input.step = "0.001";
  input.min = "0";
  input.max = "0.999999";
  input.placeholder = "留空不綁定";

  const tip = document.createElement("span");
  tip.className = "range-tip";
  tip.textContent = "--";

  input.addEventListener("input", () => {
    const v = parseFloat(input.value);
    tip.textContent = Number.isNaN(v) ? "--" : `${Math.round(v * 360)}°`;
  });

  row.append(label, input, tip);
  listEl.appendChild(row);
  inputs[key] = { input, tip };
}

function applyToUI(map) {
  for (let i = 1; i <= 12; i++) {
    const key = `F${i}`;
    const val = map[key];
    inputs[key].input.value = val !== undefined && val !== null ? val : "";
    inputs[key].tip.textContent =
      val !== undefined && val !== null ? `${Math.round(val * 360)}°` : "--";
  }
}

function saveFromUI() {
  const keyMap = {};
  for (let i = 1; i <= 12; i++) {
    const key = `F${i}`;
    const raw = inputs[key].input.value.trim();
    if (raw !== "") {
      const num = parseFloat(raw);
      if (!Number.isNaN(num)) {
        keyMap[key] = Math.min(0.999999, Math.max(0, num));
      }
    }
  }
  chrome.storage.local.set({ keyMap }, () => showStatus("已即時套用"));
}

chrome.storage.local.get(["keyMap"], (res) => {
  applyToUI(res.keyMap || DEFAULT_MAP);
});

document.getElementById("autoFill").addEventListener("click", () => {
  const n = Math.min(12, Math.max(2, parseInt(segCountEl.value, 10) || 6));
  const newMap = {};
  for (let idx = 0; idx < n; idx++) {
    newMap[`F${idx + 1}`] = Number(((idx + 0.5) / n).toFixed(4));
  }
  applyToUI(newMap);
  saveFromUI();
});

document.getElementById("clearAll").addEventListener("click", () => {
  applyToUI({});
  saveFromUI();
});

document.getElementById("saveBtn").addEventListener("click", saveFromUI);