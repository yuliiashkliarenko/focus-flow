// ---- Constants ----
const RING_RADIUS = 108;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const STORAGE_KEY = "focusFlow.v1";
const MODE_COLORS = { focus: "#7c9bff", short: "#6fe3b4", long: "#c99bff" };
const MODE_LABELS = { focus: "Focus", short: "Short Break", long: "Long Break" };

// ---- Elements ----
const el = {
  modeSwitch: document.getElementById("modeSwitch"),
  ringProgress: document.getElementById("ringProgress"),
  timeDisplay: document.getElementById("timeDisplay"),
  currentTaskLabel: document.getElementById("currentTaskLabel"),
  startPauseBtn: document.getElementById("startPauseBtn"),
  resetBtn: document.getElementById("resetBtn"),
  skipBtn: document.getElementById("skipBtn"),
  sessionCounter: document.getElementById("sessionCounter"),
  taskForm: document.getElementById("taskForm"),
  taskInput: document.getElementById("taskInput"),
  taskList: document.getElementById("taskList"),
  emptyState: document.getElementById("emptyState"),
  settingsToggle: document.getElementById("settingsToggle"),
  settingsPanel: document.getElementById("settingsPanel"),
  focusMinutes: document.getElementById("focusMinutes"),
  shortMinutes: document.getElementById("shortMinutes"),
  longMinutes: document.getElementById("longMinutes"),
  soundToggle: document.getElementById("soundToggle"),
  applySettings: document.getElementById("applySettings"),
};

el.ringProgress.style.strokeDasharray = RING_CIRCUMFERENCE;

// ---- State ----
let state = {
  mode: "focus",
  durations: { focus: 25, short: 5, long: 15 }, // minutes
  secondsLeft: 25 * 60,
  running: false,
  focusSessionsCompleted: 0, // resets every 4
  soundOn: true,
  tasks: [], // { id, text, done, activeTaskId pomos }
  activeTaskId: null,
};

let tickInterval = null;

// ---- Persistence ----
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    state.durations = saved.durations || state.durations;
    state.soundOn = saved.soundOn ?? true;
    state.tasks = saved.tasks || [];
    state.activeTaskId = saved.activeTaskId ?? null;
    state.focusSessionsCompleted = saved.focusSessionsCompleted || 0;
  } catch (e) {
    console.warn("Could not load saved state", e);
  }
}

function saveState() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      durations: state.durations,
      soundOn: state.soundOn,
      tasks: state.tasks,
      activeTaskId: state.activeTaskId,
      focusSessionsCompleted: state.focusSessionsCompleted,
    })
  );
}

// ---- Timer rendering ----
function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const s = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

function renderRing() {
  const total = state.durations[state.mode] * 60;
  const fraction = total > 0 ? state.secondsLeft / total : 0;
  const offset = RING_CIRCUMFERENCE * (1 - fraction);
  el.ringProgress.style.strokeDashoffset = offset;
  el.ringProgress.style.stroke = MODE_COLORS[state.mode];
}

function renderTime() {
  el.timeDisplay.textContent = formatTime(state.secondsLeft);
  document.title = `${formatTime(state.secondsLeft)} · ${MODE_LABELS[state.mode]} · Focus Flow`;
}

function renderSessionCounter() {
  const n = (state.focusSessionsCompleted % 4) + 1;
  el.sessionCounter.textContent = `Session ${n} of 4`;
}

function renderCurrentTask() {
  const task = state.tasks.find((t) => t.id === state.activeTaskId);
  el.currentTaskLabel.textContent = task ? task.text : "No task selected";
}

function renderModeSwitch() {
  [...el.modeSwitch.children].forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === state.mode);
  });
}

function renderStartPause() {
  el.startPauseBtn.textContent = state.running ? "Pause" : "Start";
}

function renderTasks() {
  el.taskList.innerHTML = "";
  el.emptyState.style.display = state.tasks.length === 0 ? "block" : "none";

  state.tasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task-item" + (task.done ? " done" : "") + (task.id === state.activeTaskId ? " active" : "");
    li.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("click", (e) => e.stopPropagation());
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveState();
      renderTasks();
    });

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const pomos = document.createElement("span");
    pomos.className = "task-pomos";
    pomos.textContent = task.pomos > 0 ? `🍅 ${task.pomos}` : "";

    const del = document.createElement("button");
    del.className = "task-delete";
    del.textContent = "✕";
    del.title = "Delete task";
    del.addEventListener("click", (e) => {
      e.stopPropagation();
      state.tasks = state.tasks.filter((t) => t.id !== task.id);
      if (state.activeTaskId === task.id) state.activeTaskId = null;
      saveState();
      renderTasks();
      renderCurrentTask();
    });

    li.addEventListener("click", () => {
      state.activeTaskId = task.id;
      saveState();
      renderTasks();
      renderCurrentTask();
    });

    li.append(checkbox, text, pomos, del);
    el.taskList.appendChild(li);
  });
}

function renderAll() {
  renderRing();
  renderTime();
  renderSessionCounter();
  renderCurrentTask();
  renderModeSwitch();
  renderStartPause();
  renderTasks();
}

// ---- Timer logic ----
function switchMode(mode, { autoStart = false } = {}) {
  state.mode = mode;
  state.secondsLeft = state.durations[mode] * 60;
  stopTicking();
  renderAll();
  if (autoStart) startTimer();
}

function startTimer() {
  if (state.running) return;
  state.running = true;
  renderStartPause();
  tickInterval = setInterval(tick, 1000);
}

function pauseTimer() {
  state.running = false;
  renderStartPause();
  stopTicking();
}

function stopTicking() {
  if (tickInterval) {
    clearInterval(tickInterval);
    tickInterval = null;
  }
}

function tick() {
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    completeSession();
    return;
  }
  renderRing();
  renderTime();
}

function resetTimer() {
  state.secondsLeft = state.durations[state.mode] * 60;
  pauseTimer();
  renderRing();
  renderTime();
}

function completeSession() {
  pauseTimer();
  playChime();

  if (state.mode === "focus") {
    state.focusSessionsCompleted += 1;
    const task = state.tasks.find((t) => t.id === state.activeTaskId);
    if (task) {
      task.pomos = (task.pomos || 0) + 1;
      saveState();
      renderTasks();
    }
    const nextMode = state.focusSessionsCompleted % 4 === 0 ? "long" : "short";
    switchMode(nextMode);
  } else {
    switchMode("focus");
  }
  saveState();
  renderSessionCounter();
}

// ---- Sound ----
let audioCtx = null;
function playChime() {
  if (!state.soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, now + i * 0.12);
      gain.gain.linearRampToValueAtTime(0.18, now + i * 0.12 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.6);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.65);
    });
  } catch (e) {
    console.warn("Audio playback failed", e);
  }
}

// ---- Task management ----
function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  const task = { id: crypto.randomUUID(), text: trimmed, done: false, pomos: 0 };
  state.tasks.push(task);
  if (!state.activeTaskId) state.activeTaskId = task.id;
  saveState();
  renderTasks();
  renderCurrentTask();
}

// ---- Settings ----
function applySettings() {
  const focus = clamp(parseInt(el.focusMinutes.value, 10) || 25, 1, 120);
  const short = clamp(parseInt(el.shortMinutes.value, 10) || 5, 1, 60);
  const long = clamp(parseInt(el.longMinutes.value, 10) || 15, 1, 90);
  state.durations = { focus, short, long };
  state.soundOn = el.soundToggle.checked;
  saveState();
  resetTimer();
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

// ---- Event listeners ----
el.modeSwitch.addEventListener("click", (e) => {
  const btn = e.target.closest(".mode-btn");
  if (!btn) return;
  switchMode(btn.dataset.mode);
});

el.startPauseBtn.addEventListener("click", () => {
  state.running ? pauseTimer() : startTimer();
});

el.resetBtn.addEventListener("click", resetTimer);

el.skipBtn.addEventListener("click", () => {
  pauseTimer();
  if (state.mode === "focus") {
    const nextMode = (state.focusSessionsCompleted + 0) % 4 === 3 ? "long" : "short";
    switchMode(nextMode);
  } else {
    switchMode("focus");
  }
});

el.taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  addTask(el.taskInput.value);
  el.taskInput.value = "";
  el.taskInput.focus();
});

el.settingsToggle.addEventListener("click", () => {
  el.settingsPanel.classList.toggle("open");
});

el.applySettings.addEventListener("click", applySettings);

// ---- Init ----
function init() {
  loadState();
  el.focusMinutes.value = state.durations.focus;
  el.shortMinutes.value = state.durations.short;
  el.longMinutes.value = state.durations.long;
  el.soundToggle.checked = state.soundOn;
  state.secondsLeft = state.durations[state.mode] * 60;
  renderAll();
}

init();
