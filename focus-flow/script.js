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

const ROUTINE_PRESETS = {
  morning: [
    { emoji: "🪥", text: "Brush teeth" },
    { emoji: "🛏️", text: "Make bed" },
    { emoji: "👕", text: "Get dressed" },
    { emoji: "🥣", text: "Eat breakfast" },
    { emoji: "🎒", text: "Pack backpack" },
  ],
  evening: [
    { emoji: "🪥", text: "Brush teeth" },
    { emoji: "🛁", text: "Take a bath" },
    { emoji: "📖", text: "Read a book" },
    { emoji: "🧸", text: "Tidy toys" },
    { emoji: "😴", text: "Bedtime" },
  ],
  activities: [
    { emoji: "🧹", text: "Clean room" },
    { emoji: "📚", text: "Homework" },
    { emoji: "🎹", text: "Practice music" },
    { emoji: "🐕", text: "Walk the dog" },
    { emoji: "🌱", text: "Water plants" },
  ],
};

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
  routineChips: document.getElementById("routineChips"),
  routineTabs: document.getElementById("routineTabs"),
  routineChipRow: document.getElementById("routineChipRow"),
  statsLink: document.getElementById("statsLink"),
  statsView: document.getElementById("statsView"),
  statsBackBtn: document.getElementById("statsBackBtn"),
  statSessions: document.getElementById("statSessions"),
  statMinutes: document.getElementById("statMinutes"),
  statStreak: document.getElementById("statStreak"),
  statTasks: document.getElementById("statTasks"),
  statsChart: document.getElementById("statsChart"),
  statsEmptyHint: document.getElementById("statsEmptyHint"),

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

  familyLink: document.getElementById("familyLink"),
  familyPickView: document.getElementById("familyPickView"),
  familyPickGrid: document.getElementById("familyPickGrid"),
  familyPickHint: document.getElementById("familyPickHint"),
  familyPickBackBtn: document.getElementById("familyPickBackBtn"),
  familyPickStartBtn: document.getElementById("familyPickStartBtn"),

  familyView: document.getElementById("familyView"),
  familyModeSwitch: document.getElementById("familyModeSwitch"),
  familyTimeDisplay: document.getElementById("familyTimeDisplay"),
  familyResetBtn: document.getElementById("familyResetBtn"),
  familyStartPauseBtn: document.getElementById("familyStartPauseBtn"),
  familySkipBtn: document.getElementById("familySkipBtn"),
  familyEndBtn: document.getElementById("familyEndBtn"),

  familyAvatarA: document.getElementById("familyAvatarA"),
  familyNameA: document.getElementById("familyNameA"),
  familyRingWrapA: document.getElementById("familyRingWrapA"),
  familyRingProgressA: document.getElementById("familyRingProgressA"),
  familyTaskSelectA: document.getElementById("familyTaskSelectA"),
  familyAddFormA: document.getElementById("familyAddFormA"),
  familyAddInputA: document.querySelector("#familyAddFormA input"),

  familyAvatarB: document.getElementById("familyAvatarB"),
  familyNameB: document.getElementById("familyNameB"),
  familyRingWrapB: document.getElementById("familyRingWrapB"),
  familyRingProgressB: document.getElementById("familyRingProgressB"),
  familyTaskSelectB: document.getElementById("familyTaskSelectB"),
  familyAddFormB: document.getElementById("familyAddFormB"),
  familyAddInputB: document.querySelector("#familyAddFormB input"),
};

el.ringProgress.style.strokeDasharray = RING_CIRCUMFERENCE;
el.familyRingProgressA.style.strokeDasharray = RING_CIRCUMFERENCE;
el.familyRingProgressB.style.strokeDasharray = RING_CIRCUMFERENCE;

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

// ---- Routine chips (kid mode) transient state ----
let routineCategory = "morning";

// ---- Family Focus (shared dual-timer) state ----
let familyPickSelection = []; // up to 2 profile ids, in pick order
let family = null; // { participants, sessions, mode, durations, secondsLeft, running, cycleCount }
let familyTickInterval = null;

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
    app.pin = '1111';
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
    history: [], // [{ date: "YYYY-MM-DD", minutes }], last 90 days, one entry per completed focus session
    totalFocusMinutes: 0, // all-time running total, never trimmed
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
      s.history = saved.history || [];
      s.totalFocusMinutes = saved.totalFocusMinutes || 0;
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
      history: s.history,
      totalFocusMinutes: s.totalFocusMinutes,
    })
  );
}

// ---- Stats helpers ----
function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function pushHistoryEntry(s, minutes) {
  s.history = s.history || [];
  s.history.push({ date: todayISO(), minutes });
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 90);
  const cutoffISO = cutoff.toISOString().slice(0, 10);
  s.history = s.history.filter((entry) => entry.date >= cutoffISO);
  s.totalFocusMinutes = (s.totalFocusMinutes || 0) + minutes;
}

function formatMinutes(totalMinutes) {
  if (totalMinutes < 60) return `${totalMinutes}m`;
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function computeStreak(history) {
  const dates = new Set((history || []).map((entry) => entry.date));
  const cursor = new Date();
  if (!dates.has(todayISO())) cursor.setDate(cursor.getDate() - 1);

  let streak = 0;
  while (dates.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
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
  if (view !== "family") familyPauseTimer();
  app.view = view;
  el.pickerView.classList.toggle("active", view === "picker");
  el.timerView.classList.toggle("active", view === "timer");
  el.manageView.classList.toggle("active", view === "manage");
  el.familyPickView.classList.toggle("active", view === "familyPick");
  el.familyView.classList.toggle("active", view === "family");
  el.headerRight.style.display = view === "timer" ? "flex" : "none";

  el.statsView.classList.toggle("active", view === "stats");

  if (view === "picker") renderPicker();
  if (view === "manage") renderManage();
  if (view === "timer") renderAll();
  if (view === "familyPick") renderFamilyPick();
  if (view === "family") renderFamilyView();
  if (view === "stats") renderStats();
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
  el.routineChips.style.display = profile.role === "kid" ? "flex" : "none";
  routineCategory = "morning";
  renderRoutineChips();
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

// ---- Family Focus: pick-two screen ----
function renderFamilyPick() {
  el.familyPickGrid.innerHTML = "";

  app.profiles.forEach((profile) => {
    const pickIndex = familyPickSelection.indexOf(profile.id);

    const btn = document.createElement("button");
    btn.className = "profile-avatar-btn" + (pickIndex !== -1 ? " selected" : "");
    btn.style.setProperty("--profile-color", profile.color);

    const emoji = document.createElement("span");
    emoji.className = "avatar-emoji";
    emoji.textContent = profile.avatar;

    const name = document.createElement("span");
    name.className = "avatar-name";
    name.textContent = profile.name;

    btn.append(emoji, name);

    if (pickIndex !== -1) {
      const badge = document.createElement("span");
      badge.className = "pick-badge";
      badge.textContent = String(pickIndex + 1);
      btn.appendChild(badge);
    }

    btn.addEventListener("click", () => toggleFamilyPick(profile.id));
    el.familyPickGrid.appendChild(btn);
  });

  updateFamilyPickState();
}

function toggleFamilyPick(id) {
  const idx = familyPickSelection.indexOf(id);
  if (idx !== -1) {
    familyPickSelection.splice(idx, 1);
  } else if (familyPickSelection.length < 2) {
    familyPickSelection.push(id);
  }
  renderFamilyPick();
}

function updateFamilyPickState() {
  el.familyPickHint.textContent = `${familyPickSelection.length} of 2 selected`;
  el.familyPickStartBtn.disabled = familyPickSelection.length !== 2;
}

function startFamilyFocus() {
  if (familyPickSelection.length !== 2) return;
  const [idA, idB] = familyPickSelection;
  family = {
    participants: [idA, idB],
    sessions: { [idA]: loadSession(idA), [idB]: loadSession(idB) },
    mode: "focus",
    durations: { ...DEFAULT_DURATIONS },
    secondsLeft: DEFAULT_DURATIONS.focus * 60,
    running: false,
    cycleCount: 0,
  };
  familyPickSelection = [];
  setView("family");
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

function renderRoutineChips() {
  [...el.routineTabs.children].forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.category === routineCategory);
  });

  el.routineChipRow.innerHTML = "";
  ROUTINE_PRESETS[routineCategory].forEach((preset) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "routine-chip";
    chip.textContent = `${preset.emoji} ${preset.text}`;
    chip.addEventListener("click", () => addOrFocusTask(preset.text));
    el.routineChipRow.appendChild(chip);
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

// ---- Stats view rendering ----
function renderStats() {
  if (!session) return;

  el.statSessions.textContent = session.focusSessionsCompleted;
  el.statMinutes.textContent = formatMinutes(session.totalFocusMinutes);
  el.statStreak.textContent = `${computeStreak(session.history)}🔥`;
  const doneCount = session.tasks.filter((t) => t.done).length;
  el.statTasks.textContent = `${doneCount}/${session.tasks.length}`;

  const byDate = {};
  (session.history || []).forEach((entry) => {
    byDate[entry.date] = (byDate[entry.date] || 0) + entry.minutes;
  });

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    days.push({
      iso,
      label: d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2),
      minutes: byDate[iso] || 0,
      isToday: i === 0,
    });
  }
  const maxMinutes = Math.max(1, ...days.map((d) => d.minutes));

  el.statsChart.innerHTML = "";
  days.forEach((day) => {
    const col = document.createElement("div");
    col.className = "stats-bar-col" + (day.isToday ? " today" : "");

    const bar = document.createElement("div");
    bar.className = "stats-bar";
    bar.style.height = `${Math.max(3, (day.minutes / maxMinutes) * 100)}%`;
    bar.title = `${day.minutes}m`;

    const label = document.createElement("span");
    label.className = "stats-bar-label";
    label.textContent = day.label;

    col.append(bar, label);
    el.statsChart.appendChild(col);
  });

  el.statsEmptyHint.hidden = (session.history || []).length > 0;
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
  if (profile && profile.role === "kid") showCelebration(el.ringWrap);

  if (session.mode === "focus") {
    session.focusSessionsCompleted += 1;
    pushHistoryEntry(session, session.durations.focus);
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
function showCelebration(container) {
  const emojis = ["🎉", "⭐", "✨", "🥳"];
  for (let i = 0; i < 5; i++) {
    const span = document.createElement("span");
    span.className = "celebration-emoji";
    span.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    span.style.left = 30 + Math.random() * 150 + "px";
    span.style.top = 80 + Math.random() * 60 + "px";
    span.style.animationDelay = Math.random() * 0.2 + "s";
    container.appendChild(span);
    setTimeout(() => span.remove(), 1300);
  }
}

// ---- Sound ----
let audioCtx = null;
function playChimeTone() {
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

function playChime() {
  if (!session.soundOn) return;
  playChimeTone();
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

function addOrFocusTask(text) {
  const existing = session.tasks.find((t) => !t.done && t.text.toLowerCase() === text.toLowerCase());
  if (existing) {
    session.activeTaskId = existing.id;
  } else {
    const task = { id: crypto.randomUUID(), text, done: false, pomos: 0 };
    session.tasks.push(task);
    session.activeTaskId = task.id;
  }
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

// ---- Family Focus: shared session ----
function familySlots() {
  const [idA, idB] = family.participants;
  return [
    {
      id: idA,
      profile: app.profiles.find((p) => p.id === idA),
      ring: el.familyRingProgressA,
      ringWrap: el.familyRingWrapA,
      avatar: el.familyAvatarA,
      name: el.familyNameA,
      select: el.familyTaskSelectA,
      addInput: el.familyAddInputA,
    },
    {
      id: idB,
      profile: app.profiles.find((p) => p.id === idB),
      ring: el.familyRingProgressB,
      ringWrap: el.familyRingWrapB,
      avatar: el.familyAvatarB,
      name: el.familyNameB,
      select: el.familyTaskSelectB,
      addInput: el.familyAddInputB,
    },
  ];
}

function renderFamilyView() {
  if (!family) return;
  familySlots().forEach((slot) => {
    slot.avatar.textContent = slot.profile.avatar;
    slot.name.textContent = slot.profile.name;
    renderFamilyTaskSelect(slot);
  });
  renderFamilyModeSwitch();
  renderFamilyRings();
  renderFamilyTime();
  renderFamilyStartPause();
}

function renderFamilyTaskSelect(slot) {
  const s = family.sessions[slot.id];
  slot.select.innerHTML = "";

  if (s.tasks.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "No tasks yet";
    slot.select.appendChild(opt);
    slot.select.disabled = true;
    return;
  }

  slot.select.disabled = false;
  s.tasks.forEach((task) => {
    const opt = document.createElement("option");
    opt.value = task.id;
    opt.textContent = task.text;
    if (task.id === s.activeTaskId) opt.selected = true;
    slot.select.appendChild(opt);
  });
}

function renderFamilyModeSwitch() {
  [...el.familyModeSwitch.children].forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === family.mode);
  });
}

function renderFamilyRings() {
  const total = family.durations[family.mode] * 60;
  const fraction = total > 0 ? family.secondsLeft / total : 0;
  const offset = RING_CIRCUMFERENCE * (1 - fraction);
  familySlots().forEach((slot) => {
    slot.ring.style.strokeDashoffset = offset;
    slot.ring.style.stroke = family.mode === "focus" ? slot.profile.color : MODE_COLORS[family.mode];
  });
}

function renderFamilyTime() {
  el.familyTimeDisplay.textContent = formatTime(family.secondsLeft);
  document.title = `${formatTime(family.secondsLeft)} · Family ${MODE_LABELS[family.mode]} · Focus Flow`;
}

function renderFamilyStartPause() {
  el.familyStartPauseBtn.textContent = family.running ? "Pause" : "Start";
}

function familySwitchMode(mode) {
  family.mode = mode;
  family.secondsLeft = family.durations[mode] * 60;
  stopFamilyTicking();
  renderFamilyView();
}

function familyStartTimer() {
  if (family.running) return;
  family.running = true;
  renderFamilyStartPause();
  familyTickInterval = setInterval(familyTick, 1000);
}

function familyPauseTimer() {
  if (!family) return;
  family.running = false;
  renderFamilyStartPause();
  stopFamilyTicking();
}

function stopFamilyTicking() {
  if (familyTickInterval) {
    clearInterval(familyTickInterval);
    familyTickInterval = null;
  }
}

function familyTick() {
  family.secondsLeft -= 1;
  if (family.secondsLeft <= 0) {
    familyCompleteSession();
    return;
  }
  renderFamilyRings();
  renderFamilyTime();
}

function familyResetTimer() {
  family.secondsLeft = family.durations[family.mode] * 60;
  familyPauseTimer();
  renderFamilyRings();
  renderFamilyTime();
}

function familyCompleteSession() {
  familyPauseTimer();

  const slots = familySlots();
  const anySoundOn = slots.some((slot) => family.sessions[slot.id].soundOn);
  if (anySoundOn) playChimeTone();

  const wasFocus = family.mode === "focus";
  if (wasFocus) {
    slots.forEach((slot) => {
      const s = family.sessions[slot.id];
      s.focusSessionsCompleted += 1;
      pushHistoryEntry(s, family.durations.focus);
      const task = s.tasks.find((t) => t.id === s.activeTaskId);
      if (task) task.pomos = (task.pomos || 0) + 1;
      saveSession(slot.id, s);
      if (slot.profile.role === "kid") showCelebration(slot.ringWrap);
    });
    family.cycleCount += 1;
    const nextMode = family.cycleCount % 4 === 0 ? "long" : "short";
    familySwitchMode(nextMode);
  } else {
    familySwitchMode("focus");
  }
}

function familySelectTaskFromSlot(slotIndex) {
  const slot = familySlots()[slotIndex];
  const s = family.sessions[slot.id];
  s.activeTaskId = slot.select.value || null;
  saveSession(slot.id, s);
}

function familyAddTaskFromSlot(slotIndex, text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  const slot = familySlots()[slotIndex];
  const s = family.sessions[slot.id];
  const task = { id: crypto.randomUUID(), text: trimmed, done: false, pomos: 0 };
  s.tasks.push(task);
  s.activeTaskId = task.id;
  saveSession(slot.id, s);
  renderFamilyTaskSelect(slot);
}

function familyEndSession() {
  familyPauseTimer();
  family = null;
  setView("picker");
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

el.routineTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".mode-btn");
  if (!btn) return;
  routineCategory = btn.dataset.category;
  renderRoutineChips();
});

el.statsLink.addEventListener("click", () => setView("stats"));
el.statsBackBtn.addEventListener("click", () => setView("timer"));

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

el.familyLink.addEventListener("click", () => {
  familyPickSelection = [];
  setView("familyPick");
});
el.familyPickBackBtn.addEventListener("click", () => setView("picker"));
el.familyPickStartBtn.addEventListener("click", startFamilyFocus);

el.familyModeSwitch.addEventListener("click", (e) => {
  const btn = e.target.closest(".mode-btn");
  if (!btn) return;
  familySwitchMode(btn.dataset.mode);
});

el.familyStartPauseBtn.addEventListener("click", () => {
  family.running ? familyPauseTimer() : familyStartTimer();
});

el.familyResetBtn.addEventListener("click", familyResetTimer);

el.familySkipBtn.addEventListener("click", () => {
  familyPauseTimer();
  if (family.mode === "focus") {
    const nextMode = family.cycleCount % 4 === 3 ? "long" : "short";
    familySwitchMode(nextMode);
  } else {
    familySwitchMode("focus");
  }
});

el.familyEndBtn.addEventListener("click", familyEndSession);

el.familyTaskSelectA.addEventListener("change", () => familySelectTaskFromSlot(0));
el.familyTaskSelectB.addEventListener("change", () => familySelectTaskFromSlot(1));

el.familyAddFormA.addEventListener("submit", (e) => {
  e.preventDefault();
  familyAddTaskFromSlot(0, el.familyAddInputA.value);
  el.familyAddInputA.value = "";
});
el.familyAddFormB.addEventListener("submit", (e) => {
  e.preventDefault();
  familyAddTaskFromSlot(1, el.familyAddInputB.value);
  el.familyAddInputB.value = "";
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
