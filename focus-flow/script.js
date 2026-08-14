// ---- Constants ----
const RING_RADIUS = 108;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const PROFILES_KEY = "focusFlow.profiles";
const DATA_KEY_PREFIX = "focusFlow.data.";
const LEGACY_KEY = "focusFlow.v1"; // pre-profiles single-user save

const MODE_COLORS = { focus: "#7c9bff", short: "#6fe3b4", long: "#c99bff" };
const MODE_LABELS = { focus: "Focus", short: "Short Break", long: "Long Break" };

const AVATAR_OPTIONS = ["🦊", "🐼", "🐸", "🦄", "🐨", "🐵", "🐧", "🐯", "🐰", "🐳"];
const COLOR_OPTIONS = ["#7c9bff", "#6fe3b4", "#ff9f7c", "#c99bff", "#ff6b9c", "#ffd166", "#4dd0e1", "#f0716b"];

const LABELS = {
  parent: { start: "Start", pause: "Pause", reset: "↺ Reset", skip: "Skip ⏭" },
  kid: { start: "Go! 🚀", pause: "Wait ✋", reset: "↺ Restart", skip: "Skip ⏭" },
};

const DEFAULT_DURATIONS = { focus: 25, short: 5, long: 15 };

// ---- Elements ----
const el = {
  app: document.getElementById("app"),
  headerRight: document.getElementById("headerRight"),
  switchProfileBtn: document.getElementById("switchProfileBtn"),
  headerAvatar: document.getElementById("headerAvatar"),
  headerName: document.getElementById("headerName"),
  sessionCounter: document.getElementById("sessionCounter"),

  pickerView: document.getElementById("pickerView"),
  timerView: document.getElementById("timerView"),
  manageView: document.getElementById("manageView"),

  profileGrid: document.getElementById("profileGrid"),
  pickerEmpty: document.getElementById("pickerEmpty"),
  manageLink: document.getElementById("manageLink"),

  modeSwitch: document.getElementById("modeSwitch"),
  ringWrap: document.getElementById("ringWrap"),
  ringProgress: document.getElementById("ringProgress"),
  timeDisplay: document.getElementById("timeDisplay"),
  currentTaskLabel: document.getElementById("currentTaskLabel"),
  startPauseBtn: document.getElementById("startPauseBtn"),
  resetBtn: document.getElementById("resetBtn"),
  skipBtn: document.getElementById("skipBtn"),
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

  manageBackBtn: document.getElementById("manageBackBtn"),
  profileList: document.getElementById("profileList"),
  profileForm: document.getElementById("profileForm"),
  profileFormTitle: document.getElementById("profileFormTitle"),
  profileName: document.getElementById("profileName"),
  avatarPicker: document.getElementById("avatarPicker"),
  colorPicker: document.getElementById("colorPicker"),
  roleToggle: document.getElementById("roleToggle"),
  profileFormSubmit: document.getElementById("profileFormSubmit"),
  profileFormCancel: document.getElementById("profileFormCancel"),

  pinStatusText: document.getElementById("pinStatusText"),
  pinForm: document.getElementById("pinForm"),
  pinInput: document.getElementById("pinInput"),
  removePinBtn: document.getElementById("removePinBtn"),

  pinModalOverlay: document.getElementById("pinModalOverlay"),
  pinCheckForm: document.getElementById("pinCheckForm"),
  pinCheckInput: document.getElementById("pinCheckInput"),
  pinError: document.getElementById("pinError"),
  pinCancelBtn: document.getElementById("pinCancelBtn"),
};

el.ringProgress.style.strokeDasharray = RING_CIRCUMFERENCE;

// ---- App-level state (profiles) ----
let app = {
  profiles: [], // { id, name, avatar, color, role }
  activeProfileId: null,
  pin: null,
  view: "picker",
};

// ---- Active profile's timer/task session (mirrors old single-user state) ----
let session = null;
let tickInterval = null;

// ---- Profile form transient selection state ----
let editingProfileId = null;
let pickerAvatar = AVATAR_OPTIONS[0];
let pickerColor = COLOR_OPTIONS[0];
let pickerRole = "kid";

// ---- PIN modal transient state ----
let pendingPinAction = null;

// ---- Persistence: profiles ----
function loadApp() {
  const raw = localStorage.getItem(PROFILES_KEY);
  if (raw) {
    try {
      const saved = JSON.parse(raw);
      app.profiles = saved.profiles || [];
      app.activeProfileId = saved.activeProfileId ?? null;
      app.pin = saved.pin ?? null;
    } catch (e) {
      console.warn("Could not load saved profiles", e);
    }
    return false;
  }
  return migrateLegacyState();
}

function saveApp() {
  localStorage.setItem(
    PROFILES_KEY,
    JSON.stringify({ profiles: app.profiles, activeProfileId: app.activeProfileId, pin: app.pin })
  );
}

function migrateLegacyState() {
  const raw = localStorage.getItem(LEGACY_KEY);
  if (!raw) return false;
  try {
    const legacy = JSON.parse(raw);
    const id = crypto.randomUUID();
    app.profiles = [{ id, name: "You", avatar: "🙂", color: "#7c9bff", role: "parent" }];
    app.activeProfileId = id;
    app.pin = null;
    saveApp();
    saveSession(id, {
      durations: legacy.durations || DEFAULT_DURATIONS,
      soundOn: legacy.soundOn ?? true,
      tasks: legacy.tasks || [],
      activeTaskId: legacy.activeTaskId ?? null,
      focusSessionsCompleted: legacy.focusSessionsCompleted || 0,
    });
    localStorage.removeItem(LEGACY_KEY);
    return true;
  } catch (e) {
    console.warn("Legacy migration failed", e);
    return false;
  }
}

// ---- Persistence: per-profile session ----
function defaultSession() {
  return {
    mode: "focus",
    durations: { ...DEFAULT_DURATIONS },
    secondsLeft: DEFAULT_DURATIONS.focus * 60,
    running: false,
    focusSessionsCompleted: 0,
    soundOn: true,
    tasks: [],
    activeTaskId: null,
  };
}

function loadSession(id) {
  const s = defaultSession();
  try {
    const raw = localStorage.getItem(DATA_KEY_PREFIX + id);
    if (raw) {
      const saved = JSON.parse(raw);
      s.durations = saved.durations || s.durations;
      s.soundOn = saved.soundOn ?? true;
      s.tasks = saved.tasks || [];
      s.activeTaskId = saved.activeTaskId ?? null;
      s.focusSessionsCompleted = saved.focusSessionsCompleted || 0;
    }
  } catch (e) {
    console.warn("Could not load profile session", e);
  }
  s.secondsLeft = s.durations[s.mode] * 60;
  return s;
}

function saveSession(id, s) {
  localStorage.setItem(
    DATA_KEY_PREFIX + id,
    JSON.stringify({
      durations: s.durations,
      soundOn: s.soundOn,
      tasks: s.tasks,
      activeTaskId: s.activeTaskId,
      focusSessionsCompleted: s.focusSessionsCompleted,
    })
  );
}

function persistSession() {
  if (app.activeProfileId && session) saveSession(app.activeProfileId, session);
}

function getActiveProfile() {
  return app.profiles.find((p) => p.id === app.activeProfileId) || null;
}

function currentLabels() {
  const profile = getActiveProfile();
  return profile && profile.role === "kid" ? LABELS.kid : LABELS.parent;
}

// ---- View switching ----
function setView(view) {
  if (view !== "timer") pauseTimer();
  app.view = view;
  el.pickerView.classList.toggle("active", view === "picker");
  el.timerView.classList.toggle("active", view === "timer");
  el.manageView.classList.toggle("active", view === "manage");
  el.headerRight.style.display = view === "timer" ? "flex" : "none";

  if (view === "picker") renderPicker();
  if (view === "manage") renderManage();
  if (view === "timer") renderAll();
}

function selectProfile(id) {
  app.activeProfileId = id;
  saveApp();
  session = loadSession(id);
  applyProfileTheme();
  setView("timer");
}

function applyProfileTheme() {
  const profile = getActiveProfile();
  if (!profile) return;
  el.app.style.setProperty("--accent", profile.color);
  el.app.classList.toggle("kid-mode", profile.role === "kid");
  el.headerAvatar.textContent = profile.avatar;
  el.headerName.textContent = profile.name;
  el.settingsToggle.style.display = profile.role === "kid" ? "none" : "";
  if (profile.role === "kid") el.settingsPanel.classList.remove("open");
  el.resetBtn.textContent = currentLabels().reset;
  el.skipBtn.textContent = currentLabels().skip;

  // Keep the Settings panel inputs in sync with the profile we just switched to.
  el.focusMinutes.value = session.durations.focus;
  el.shortMinutes.value = session.durations.short;
  el.longMinutes.value = session.durations.long;
  el.soundToggle.checked = session.soundOn;
}

// ---- Picker view rendering ----
function renderPicker() {
  el.profileGrid.innerHTML = "";
  el.pickerEmpty.classList.toggle("show", app.profiles.length === 0);

  app.profiles.forEach((profile) => {
    const btn = document.createElement("button");
    btn.className = "profile-avatar-btn";
    btn.style.setProperty("--profile-color", profile.color);

    const emoji = document.createElement("span");
    emoji.className = "avatar-emoji";
    emoji.textContent = profile.avatar;

    const name = document.createElement("span");
    name.className = "avatar-name";
    name.textContent = profile.name;

    btn.append(emoji, name);
    btn.addEventListener("click", () => selectProfile(profile.id));
    el.profileGrid.appendChild(btn);
  });
}

// ---- Manage view rendering ----
function renderManage() {
  renderProfileList();
  renderAvatarOptions();
  renderColorOptions();
  renderRoleToggle();
  renderPinStatus();
}

function renderProfileList() {
  el.profileList.innerHTML = "";
  app.profiles.forEach((profile) => {
    const li = document.createElement("li");
    li.className = "profile-row";

    const avatar = document.createElement("span");
    avatar.className = "avatar-emoji-sm";
    avatar.textContent = profile.avatar;

    const name = document.createElement("span");
    name.className = "profile-row-name";
    name.textContent = profile.name;

    const roleTag = document.createElement("span");
    roleTag.className = "profile-role-tag";
    roleTag.textContent = profile.role === "kid" ? "Kid" : "Parent";

    const actions = document.createElement("div");
    actions.className = "profile-row-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.textContent = "✎";
    editBtn.title = "Edit";
    editBtn.addEventListener("click", () => startEditProfile(profile.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "row-delete";
    deleteBtn.textContent = "✕";
    deleteBtn.title = "Delete";
    deleteBtn.addEventListener("click", () => deleteProfile(profile.id));

    actions.append(editBtn, deleteBtn);
    li.append(avatar, name, roleTag, actions);
    el.profileList.appendChild(li);
  });
}

function renderAvatarOptions() {
  el.avatarPicker.innerHTML = "";
  AVATAR_OPTIONS.forEach((avatar) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "avatar-swatch" + (avatar === pickerAvatar ? " selected" : "");
    btn.textContent = avatar;
    btn.addEventListener("click", () => {
      pickerAvatar = avatar;
      renderAvatarOptions();
    });
    el.avatarPicker.appendChild(btn);
  });
}

function renderColorOptions() {
  el.colorPicker.innerHTML = "";
  COLOR_OPTIONS.forEach((color) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "color-swatch" + (color === pickerColor ? " selected" : "");
    btn.style.background = color;
    btn.addEventListener("click", () => {
      pickerColor = color;
      renderColorOptions();
    });
    el.colorPicker.appendChild(btn);
  });
}

function renderRoleToggle() {
  [...el.roleToggle.children].forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.role === pickerRole);
  });
}

function renderPinStatus() {
  el.pinStatusText.textContent = app.pin
    ? "PIN is set — enter it to change or remove it below."
    : "No PIN set yet — anyone can manage profiles.";
  el.removePinBtn.hidden = !app.pin;
}

// ---- Profile form (add / edit) ----
function resetProfileForm() {
  editingProfileId = null;
  pickerAvatar = AVATAR_OPTIONS[0];
  pickerColor = COLOR_OPTIONS[0];
  pickerRole = "kid";
  el.profileName.value = "";
  el.profileFormTitle.textContent = "Add a profile";
  el.profileFormSubmit.textContent = "Add profile";
  el.profileFormCancel.hidden = true;
  renderAvatarOptions();
  renderColorOptions();
  renderRoleToggle();
}

function startEditProfile(id) {
  const profile = app.profiles.find((p) => p.id === id);
  if (!profile) return;
  editingProfileId = id;
  pickerAvatar = profile.avatar;
  pickerColor = profile.color;
  pickerRole = profile.role;
  el.profileName.value = profile.name;
  el.profileFormTitle.textContent = `Edit ${profile.name}`;
  el.profileFormSubmit.textContent = "Save changes";
  el.profileFormCancel.hidden = false;
  renderAvatarOptions();
  renderColorOptions();
  renderRoleToggle();
  el.profileName.focus();
}

function submitProfileForm(e) {
  e.preventDefault();
  const name = el.profileName.value.trim();
  if (!name) return;

  if (editingProfileId) {
    const profile = app.profiles.find((p) => p.id === editingProfileId);
    if (profile) {
      profile.name = name;
      profile.avatar = pickerAvatar;
      profile.color = pickerColor;
      profile.role = pickerRole;
    }
  } else {
    app.profiles.push({ id: crypto.randomUUID(), name, avatar: pickerAvatar, color: pickerColor, role: pickerRole });
  }

  saveApp();
  resetProfileForm();
  renderProfileList();
}

function deleteProfile(id) {
  const profile = app.profiles.find((p) => p.id === id);
  if (!profile) return;
  if (!confirm(`Delete ${profile.name}'s profile and all their tasks? This can't be undone.`)) return;

  app.profiles = app.profiles.filter((p) => p.id !== id);
  localStorage.removeItem(DATA_KEY_PREFIX + id);
  if (app.activeProfileId === id) app.activeProfileId = null;
  if (editingProfileId === id) resetProfileForm();
  saveApp();
  renderProfileList();
}

// ---- PIN handling ----
function requirePin(onSuccess) {
  if (!app.pin) {
    onSuccess();
    return;
  }
  pendingPinAction = onSuccess;
  el.pinCheckInput.value = "";
  el.pinError.hidden = true;
  el.pinModalOverlay.classList.add("open");
  el.pinCheckInput.focus();
}

function closePinModal() {
  el.pinModalOverlay.classList.remove("open");
  pendingPinAction = null;
}

function submitPinCheck(e) {
  e.preventDefault();
  if (el.pinCheckInput.value === app.pin) {
    const action = pendingPinAction;
    closePinModal();
    if (action) action();
  } else {
    el.pinError.hidden = false;
    el.pinCheckInput.value = "";
    el.pinCheckInput.focus();
  }
}

function submitPinForm(e) {
  e.preventDefault();
  const value = el.pinInput.value.trim();
  if (!/^\d{4}$/.test(value)) {
    alert("PIN must be exactly 4 digits.");
    return;
  }
  const apply = () => {
    app.pin = value;
    saveApp();
    el.pinInput.value = "";
    renderPinStatus();
  };
  // If a PIN already exists, changing it requires the current one first.
  requirePin(apply);
}

function removePin() {
  requirePin(() => {
    app.pin = null;
    saveApp();
    renderPinStatus();
  });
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
  const total = session.durations[session.mode] * 60;
  const fraction = total > 0 ? session.secondsLeft / total : 0;
  const offset = RING_CIRCUMFERENCE * (1 - fraction);
  el.ringProgress.style.strokeDashoffset = offset;
  const profile = getActiveProfile();
  el.ringProgress.style.stroke = session.mode === "focus" && profile ? profile.color : MODE_COLORS[session.mode];
}

function renderTime() {
  el.timeDisplay.textContent = formatTime(session.secondsLeft);
  document.title = `${formatTime(session.secondsLeft)} · ${MODE_LABELS[session.mode]} · Focus Flow`;
}

function renderSessionCounter() {
  const n = (session.focusSessionsCompleted % 4) + 1;
  el.sessionCounter.textContent = `Session ${n} of 4`;
}

function renderCurrentTask() {
  const task = session.tasks.find((t) => t.id === session.activeTaskId);
  el.currentTaskLabel.textContent = task ? task.text : "No task selected";
}

function renderModeSwitch() {
  [...el.modeSwitch.children].forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === session.mode);
  });
}

function renderStartPause() {
  el.startPauseBtn.textContent = session.running ? currentLabels().pause : currentLabels().start;
}

function renderTasks() {
  el.taskList.innerHTML = "";
  el.emptyState.style.display = session.tasks.length === 0 ? "block" : "none";

  session.tasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task-item" + (task.done ? " done" : "") + (task.id === session.activeTaskId ? " active" : "");
    li.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("click", (e) => e.stopPropagation());
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      persistSession();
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
      session.tasks = session.tasks.filter((t) => t.id !== task.id);
      if (session.activeTaskId === task.id) session.activeTaskId = null;
      persistSession();
      renderTasks();
      renderCurrentTask();
    });

    li.addEventListener("click", () => {
      session.activeTaskId = task.id;
      persistSession();
      renderTasks();
      renderCurrentTask();
    });

    li.append(checkbox, text, pomos, del);
    el.taskList.appendChild(li);
  });
}

function renderAll() {
  if (!session) return;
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
  session.mode = mode;
  session.secondsLeft = session.durations[mode] * 60;
  stopTicking();
  renderAll();
  if (autoStart) startTimer();
}

function startTimer() {
  if (session.running) return;
  session.running = true;
  renderStartPause();
  tickInterval = setInterval(tick, 1000);
}

function pauseTimer() {
  if (!session) return;
  session.running = false;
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
  session.secondsLeft -= 1;
  if (session.secondsLeft <= 0) {
    completeSession();
    return;
  }
  renderRing();
  renderTime();
}

function resetTimer() {
  session.secondsLeft = session.durations[session.mode] * 60;
  pauseTimer();
  renderRing();
  renderTime();
}

function completeSession() {
  pauseTimer();
  playChime();

  const profile = getActiveProfile();
  if (profile && profile.role === "kid") showCelebration();

  if (session.mode === "focus") {
    session.focusSessionsCompleted += 1;
    const task = session.tasks.find((t) => t.id === session.activeTaskId);
    if (task) {
      task.pomos = (task.pomos || 0) + 1;
      renderTasks();
    }
    const nextMode = session.focusSessionsCompleted % 4 === 0 ? "long" : "short";
    switchMode(nextMode);
  } else {
    switchMode("focus");
  }
  persistSession();
  renderSessionCounter();
}

// ---- Celebration (kid mode) ----
function showCelebration() {
  const emojis = ["🎉", "⭐", "✨", "🥳"];
  for (let i = 0; i < 5; i++) {
    const span = document.createElement("span");
    span.className = "celebration-emoji";
    span.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    span.style.left = 30 + Math.random() * 150 + "px";
    span.style.top = 80 + Math.random() * 60 + "px";
    span.style.animationDelay = Math.random() * 0.2 + "s";
    el.ringWrap.appendChild(span);
    setTimeout(() => span.remove(), 1300);
  }
}

// ---- Sound ----
let audioCtx = null;
function playChime() {
  if (!session.soundOn) return;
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
  session.tasks.push(task);
  if (!session.activeTaskId) session.activeTaskId = task.id;
  persistSession();
  renderTasks();
  renderCurrentTask();
}

// ---- Settings ----
function applySettings() {
  const focus = clamp(parseInt(el.focusMinutes.value, 10) || 25, 1, 120);
  const short = clamp(parseInt(el.shortMinutes.value, 10) || 5, 1, 60);
  const long = clamp(parseInt(el.longMinutes.value, 10) || 15, 1, 90);
  session.durations = { focus, short, long };
  session.soundOn = el.soundToggle.checked;
  persistSession();
  resetTimer();
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

// ---- Event listeners ----
el.switchProfileBtn.addEventListener("click", () => setView("picker"));
el.manageLink.addEventListener("click", () => requirePin(() => setView("manage")));
el.manageBackBtn.addEventListener("click", () => setView("picker"));

el.modeSwitch.addEventListener("click", (e) => {
  const btn = e.target.closest(".mode-btn");
  if (!btn) return;
  switchMode(btn.dataset.mode);
});

el.startPauseBtn.addEventListener("click", () => {
  session.running ? pauseTimer() : startTimer();
});

el.resetBtn.addEventListener("click", resetTimer);

el.skipBtn.addEventListener("click", () => {
  pauseTimer();
  if (session.mode === "focus") {
    const nextMode = session.focusSessionsCompleted % 4 === 3 ? "long" : "short";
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

el.roleToggle.addEventListener("click", (e) => {
  const btn = e.target.closest(".mode-btn");
  if (!btn) return;
  pickerRole = btn.dataset.role;
  renderRoleToggle();
});

el.profileForm.addEventListener("submit", submitProfileForm);
el.profileFormCancel.addEventListener("click", resetProfileForm);

el.pinForm.addEventListener("submit", submitPinForm);
el.removePinBtn.addEventListener("click", removePin);

el.pinCheckForm.addEventListener("submit", submitPinCheck);
el.pinCancelBtn.addEventListener("click", closePinModal);
el.pinModalOverlay.addEventListener("click", (e) => {
  if (e.target === el.pinModalOverlay) closePinModal();
});

// ---- Init ----
function init() {
  const justMigrated = loadApp();

  el.focusMinutes.value = DEFAULT_DURATIONS.focus;
  el.shortMinutes.value = DEFAULT_DURATIONS.short;
  el.longMinutes.value = DEFAULT_DURATIONS.long;

  resetProfileForm();

  if (justMigrated && app.activeProfileId) {
    session = loadSession(app.activeProfileId);
    applyProfileTheme();
    setView("timer");
  } else {
    setView("picker");
  }
}

init();
