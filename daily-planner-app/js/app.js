(function () {
  'use strict';

  const STORAGE_KEY = 'dayflow_tasks_v1';
  const NOTIF_PREF_KEY = 'dayflow_notifs_enabled';
  const NOTEPAD_KEY = 'dayflow_notepad_v1';
  const THEME_KEY = 'dayflow_theme';
  const TIMER_DURATIONS_KEY = 'dayflow_timer_durations';
  const POMODORO_LOG_KEY = 'dayflow_pomodoro_log';

  const QUOTES = [
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "Small daily improvements are the key to staggering long-term results.", author: "James Clear" },
    { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
    { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
    { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
    { text: "A goal without a plan is just a wish.", author: "Antoine de Saint-Exupéry" },
    { text: "Do the hard jobs first. The easy jobs will take care of themselves.", author: "Dale Carnegie" },
    { text: "Well begun is half done.", author: "Aristotle" },
    { text: "Your future is created by what you do today, not tomorrow.", author: "Robert Kiyosaki" },
    { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
    { text: "Either you run the day, or the day runs you.", author: "Jim Rohn" },
    { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
    { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
    { text: "Every accomplishment starts with the decision to try.", author: "John F. Kennedy" },
    { text: "One day or day one. You decide.", author: "Unknown" }
  ];

  /* ---------- State ---------- */
  let tasks = loadTasks();
  let notifiedIds = new Set();

  const timerDurations = loadTimerDurations();
  let timerMode = 'focus';
  let timerSecondsLeft = timerDurations.focus * 60;
  let timerTotalSeconds = timerDurations.focus * 60;
  let timerRunning = false;
  let timerIntervalId = null;
  let notepadSaveTimeout = null;

  /* ---------- Elements ---------- */
  const el = {
    greeting: document.getElementById('greeting'),
    date: document.getElementById('today-date'),
    clock: document.getElementById('live-clock'),
    quoteText: document.getElementById('quote-text'),
    quoteAuthor: document.getElementById('quote-author'),
    statTotal: document.getElementById('stat-total'),
    statDone: document.getElementById('stat-done'),
    statPending: document.getElementById('stat-pending'),
    statPercent: document.getElementById('stat-percent'),
    ringFg: document.getElementById('progress-ring-fg'),
    form: document.getElementById('task-form'),
    title: document.getElementById('task-title'),
    time: document.getElementById('task-time'),
    priority: document.getElementById('task-priority'),
    category: document.getElementById('task-category'),
    list: document.getElementById('task-list'),
    emptyState: document.getElementById('empty-state'),
    clearDone: document.getElementById('clear-done'),
    clearAll: document.getElementById('clear-all'),
    notifToggle: document.getElementById('notif-toggle'),
    notifIcon: document.getElementById('notif-icon'),
    notifLabel: document.getElementById('notif-label'),
    toastContainer: document.getElementById('toast-container'),

    navItems: document.querySelectorAll('.nav-item'),
    views: document.querySelectorAll('.view'),

    miniTimer: document.getElementById('mini-timer'),
    miniTimerTime: document.getElementById('mini-timer-time'),

    modeButtons: document.querySelectorAll('.mode-btn'),
    timerDisplay: document.getElementById('timer-display'),
    timerStatus: document.getElementById('timer-status'),
    timerRingFg: document.getElementById('timer-ring-fg'),
    timerToggle: document.getElementById('timer-toggle'),
    timerReset: document.getElementById('timer-reset'),
    timerSkip: document.getElementById('timer-skip'),
    pomodoroCount: document.getElementById('pomodoro-count'),

    notepad: document.getElementById('notepad'),
    notepadStatus: document.getElementById('notepad-status'),
    notepadWordcount: document.getElementById('notepad-wordcount'),
    notepadUpdated: document.getElementById('notepad-updated'),
    notepadClear: document.getElementById('notepad-clear'),

    themeToggle: document.getElementById('theme-toggle'),
    notifToggleSettings: document.getElementById('notif-toggle-settings'),
    durFocus: document.getElementById('dur-focus'),
    durShort: document.getElementById('dur-short'),
    durLong: document.getElementById('dur-long'),
    resetData: document.getElementById('reset-data'),
  };

  const CATEGORY_ICON = { work: '💼', personal: '🏠', health: '💪', learning: '📚', other: '✨' };

  /* ---------- Storage helpers ---------- */
  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function loadTasks() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function todaysTasks() {
    const key = todayKey();
    return tasks.filter((t) => t.date === key).sort((a, b) => a.time.localeCompare(b.time));
  }

  /* ---------- Greeting & clock ---------- */
  function updateGreeting() {
    const now = new Date();
    const hour = now.getHours();
    let greet = 'Good evening';
    if (hour < 12) greet = 'Good morning';
    else if (hour < 17) greet = 'Good afternoon';
    el.greeting.textContent = greet + ', let\'s make today count';
    el.date.textContent = now.toLocaleDateString(undefined, {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  function updateClock() {
    const now = new Date();
    el.clock.textContent = now.toLocaleTimeString(undefined, { hour12: false });
  }

  /* ---------- Motivation ---------- */
  function updateQuote() {
    const dayIndex = Math.floor(Date.now() / 86400000);
    const q = QUOTES[dayIndex % QUOTES.length];
    el.quoteText.textContent = '"' + q.text + '"';
    el.quoteAuthor.textContent = '— ' + q.author;
  }

  /* ---------- Rendering ---------- */
  function render() {
    const list = todaysTasks();
    el.list.innerHTML = '';

    if (list.length === 0) {
      el.emptyState.classList.add('visible');
    } else {
      el.emptyState.classList.remove('visible');
    }

    const nowStr = new Date().toTimeString().slice(0, 5);

    list.forEach((task) => {
      const li = document.createElement('li');
      li.className = 'task-item priority-' + task.priority + (task.completed ? ' completed' : '');
      if (!task.completed && task.time === nowStr) {
        li.classList.add('due-now');
      }

      const isOverdue = !task.completed && task.time < nowStr;

      li.innerHTML = `
        <button class="task-check" aria-label="Toggle complete">${task.completed ? '✓' : ''}</button>
        <span class="task-time">${formatTime(task.time)}</span>
        <div class="task-body">
          <div class="task-title">${escapeHtml(task.title)}</div>
          <div class="task-meta">
            <span class="badge">${CATEGORY_ICON[task.category] || '✨'} ${capitalize(task.category)}</span>
            <span class="badge">${capitalize(task.priority)} priority</span>
            ${isOverdue ? '<span class="badge" style="color:#ff5470;border-color:#ff5470;">Overdue</span>' : ''}
          </div>
        </div>
        <button class="task-delete" aria-label="Delete task">✕</button>
      `;

      li.querySelector('.task-check').addEventListener('click', () => toggleTask(task.id));
      li.querySelector('.task-delete').addEventListener('click', () => deleteTask(task.id));

      el.list.appendChild(li);
    });

    updateStats(list);
  }

  function updateStats(list) {
    const total = list.length;
    const done = list.filter((t) => t.completed).length;
    const pending = total - done;
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);

    el.statTotal.textContent = total;
    el.statDone.textContent = done;
    el.statPending.textContent = pending;
    el.statPercent.textContent = percent + '%';

    const circumference = 163.36;
    const offset = circumference - (percent / 100) * circumference;
    el.ringFg.style.strokeDashoffset = offset;
  }

  function formatTime(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + String(m).padStart(2, '0') + ' ' + period;
  }

  function capitalize(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /* ---------- Task actions ---------- */
  function addTask(e) {
    e.preventDefault();
    const title = el.title.value.trim();
    const time = el.time.value;
    if (!title || !time) return;

    tasks.push({
      id: 'task_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      title,
      time,
      priority: el.priority.value,
      category: el.category.value,
      completed: false,
      date: todayKey(),
    });

    saveTasks();
    el.form.reset();
    el.priority.value = 'medium';
    render();
    showToast('Task added to your schedule.');
  }

  function toggleTask(id) {
    const t = tasks.find((x) => x.id === id);
    if (t) {
      t.completed = !t.completed;
      saveTasks();
      render();
    }
  }

  function deleteTask(id) {
    tasks = tasks.filter((x) => x.id !== id);
    saveTasks();
    render();
  }

  function clearCompleted() {
    const key = todayKey();
    tasks = tasks.filter((t) => !(t.date === key && t.completed));
    saveTasks();
    render();
  }

  function clearAllToday() {
    if (!confirm('Clear all of today\'s tasks? This cannot be undone.')) return;
    const key = todayKey();
    tasks = tasks.filter((t) => t.date !== key);
    saveTasks();
    render();
  }

  /* ---------- Notifications ---------- */
  function notifsEnabled() {
    return localStorage.getItem(NOTIF_PREF_KEY) === '1' && 'Notification' in window && Notification.permission === 'granted';
  }

  function refreshNotifButton() {
    if (notifsEnabled()) {
      el.notifToggle.classList.add('enabled');
      el.notifIcon.textContent = '✅';
      el.notifLabel.textContent = 'Reminders On';
      el.notifToggleSettings.textContent = '✅ Enabled';
    } else {
      el.notifToggle.classList.remove('enabled');
      el.notifIcon.textContent = '🔔';
      el.notifLabel.textContent = 'Enable Reminders';
      el.notifToggleSettings.textContent = '🔔 Enable';
    }
  }

  async function toggleNotifications() {
    if (!('Notification' in window)) {
      showToast('This browser does not support notifications.');
      return;
    }
    if (notifsEnabled()) {
      localStorage.setItem(NOTIF_PREF_KEY, '0');
      refreshNotifButton();
      showToast('Reminders turned off.');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      localStorage.setItem(NOTIF_PREF_KEY, '1');
      showToast('Reminders enabled. You\'ll be notified when a task is due.');
    } else {
      showToast('Notification permission was not granted.');
    }
    refreshNotifButton();
  }

  /* ---------- View switching ---------- */
  function switchView(viewName) {
    el.navItems.forEach((btn) => btn.classList.toggle('active', btn.dataset.view === viewName));
    el.views.forEach((view) => view.classList.toggle('active', view.id === 'view-' + viewName));
  }

  /* ---------- Focus Timer (Pomodoro) ---------- */
  function loadTimerDurations() {
    try {
      const raw = JSON.parse(localStorage.getItem(TIMER_DURATIONS_KEY) || 'null');
      if (raw && raw.focus && raw.short && raw.long) return raw;
    } catch (e) { /* ignore */ }
    return { focus: 25, short: 5, long: 15 };
  }

  function saveTimerDurations() {
    localStorage.setItem(TIMER_DURATIONS_KEY, JSON.stringify(timerDurations));
  }

  function modeLabel(mode) {
    return mode === 'focus' ? 'Focus' : mode === 'short' ? 'Short Break' : 'Long Break';
  }

  function formatSeconds(total) {
    const m = Math.floor(total / 60);
    const s = total % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  const TIMER_CIRCUMFERENCE = 722.57;

  function updateTimerDisplay() {
    el.timerDisplay.textContent = formatSeconds(timerSecondsLeft);
    el.miniTimerTime.textContent = formatSeconds(timerSecondsLeft);
    const progress = timerTotalSeconds === 0 ? 0 : (timerTotalSeconds - timerSecondsLeft) / timerTotalSeconds;
    el.timerRingFg.style.strokeDashoffset = TIMER_CIRCUMFERENCE * (1 - progress);
    el.timerRingFg.style.stroke = timerMode === 'focus' ? 'var(--accent-2)' : 'var(--accent-warn)';
    document.title = (timerRunning ? formatSeconds(timerSecondsLeft) + ' · ' : '') + 'DayFlow';
  }

  function setTimerMode(mode, resetTime) {
    timerMode = mode;
    el.modeButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.mode === mode));
    if (resetTime !== false) {
      timerTotalSeconds = timerDurations[mode] * 60;
      timerSecondsLeft = timerTotalSeconds;
    }
    el.timerStatus.textContent = timerRunning ? modeLabel(mode) + ' in progress' : 'Ready for ' + modeLabel(mode).toLowerCase();
    updateTimerDisplay();
  }

  function startTimer() {
    if (timerRunning) return;
    timerRunning = true;
    el.timerToggle.textContent = '⏸ Pause';
    el.timerStatus.textContent = modeLabel(timerMode) + ' in progress';
    el.miniTimer.hidden = false;
    timerIntervalId = setInterval(tickTimer, 1000);
  }

  function pauseTimer() {
    timerRunning = false;
    el.timerToggle.textContent = '▶ Resume';
    el.timerStatus.textContent = 'Paused';
    el.miniTimer.hidden = true;
    clearInterval(timerIntervalId);
    document.title = 'DayFlow';
  }

  function toggleTimer() {
    if (timerRunning) pauseTimer();
    else startTimer();
  }

  function resetTimer() {
    clearInterval(timerIntervalId);
    timerRunning = false;
    el.timerToggle.textContent = '▶ Start';
    el.miniTimer.hidden = true;
    setTimerMode(timerMode, true);
  }

  function tickTimer() {
    timerSecondsLeft -= 1;
    if (timerSecondsLeft <= 0) {
      completeTimerSession();
      return;
    }
    updateTimerDisplay();
  }

  function completeTimerSession() {
    clearInterval(timerIntervalId);
    timerRunning = false;
    el.miniTimer.hidden = true;
    document.title = 'DayFlow';
    playChime();

    if (timerMode === 'focus') {
      incrementPomodoroCount();
      showToast('🎉 Focus session complete. Great work — take a break.');
      if (notifsEnabled()) notifyOS('Focus session complete', 'Time for a break. Nicely done!');
      const nextMode = (getTodayPomodoroCount() % 4 === 0) ? 'long' : 'short';
      setTimerMode(nextMode, true);
    } else {
      showToast('Break\'s over. Ready for another focus session?');
      if (notifsEnabled()) notifyOS('Break complete', 'Time to get back to it.');
      setTimerMode('focus', true);
    }

    el.timerToggle.textContent = '▶ Start';
  }

  function skipTimer() {
    clearInterval(timerIntervalId);
    timerRunning = false;
    el.miniTimer.hidden = true;
    document.title = 'DayFlow';
    const nextMode = timerMode === 'focus' ? ((getTodayPomodoroCount() % 4 === 0) ? 'long' : 'short') : 'focus';
    el.timerToggle.textContent = '▶ Start';
    setTimerMode(nextMode, true);
  }

  function playChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [880, 1108].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + i * 0.18 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.18 + 0.5);
        osc.connect(gain).connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.18);
        osc.stop(ctx.currentTime + i * 0.18 + 0.55);
      });
    } catch (e) { /* audio not available */ }
  }

  function notifyOS(title, body) {
    try {
      new Notification(title, { body });
    } catch (e) { /* ignore */ }
  }

  function loadPomodoroLog() {
    try {
      const raw = JSON.parse(localStorage.getItem(POMODORO_LOG_KEY) || '{}');
      return raw && typeof raw === 'object' ? raw : {};
    } catch (e) {
      return {};
    }
  }

  function getTodayPomodoroCount() {
    const log = loadPomodoroLog();
    return log[todayKey()] || 0;
  }

  function incrementPomodoroCount() {
    const log = loadPomodoroLog();
    const key = todayKey();
    log[key] = (log[key] || 0) + 1;
    localStorage.setItem(POMODORO_LOG_KEY, JSON.stringify(log));
    el.pomodoroCount.textContent = log[key];
  }

  function applyTimerDurationsFromInputs() {
    const focus = clampInt(el.durFocus.value, 1, 180, 25);
    const short = clampInt(el.durShort.value, 1, 60, 5);
    const long = clampInt(el.durLong.value, 1, 90, 15);
    timerDurations.focus = focus;
    timerDurations.short = short;
    timerDurations.long = long;
    saveTimerDurations();
    if (!timerRunning) setTimerMode(timerMode, true);
    showToast('Timer durations updated.');
  }

  function clampInt(val, min, max, fallback) {
    const n = parseInt(val, 10);
    if (isNaN(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  /* ---------- Notepad ---------- */
  function loadNotepad() {
    try {
      return JSON.parse(localStorage.getItem(NOTEPAD_KEY) || 'null') || { text: '', updatedAt: null };
    } catch (e) {
      return { text: '', updatedAt: null };
    }
  }

  function updateWordcount() {
    const text = el.notepad.value.trim();
    const words = text.length === 0 ? 0 : text.split(/\s+/).length;
    el.notepadWordcount.textContent = words + (words === 1 ? ' word' : ' words');
  }

  function saveNotepad() {
    const data = { text: el.notepad.value, updatedAt: Date.now() };
    localStorage.setItem(NOTEPAD_KEY, JSON.stringify(data));
    el.notepadStatus.textContent = 'Saved';
    el.notepadStatus.classList.remove('saving');
    el.notepadStatus.classList.add('saved');
    renderNotepadUpdated(data.updatedAt);
  }

  function renderNotepadUpdated(ts) {
    if (!ts) {
      el.notepadUpdated.textContent = '';
      return;
    }
    el.notepadUpdated.textContent = 'Last saved ' + new Date(ts).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  }

  function onNotepadInput() {
    el.notepadStatus.textContent = 'Saving…';
    el.notepadStatus.classList.remove('saved');
    el.notepadStatus.classList.add('saving');
    updateWordcount();
    clearTimeout(notepadSaveTimeout);
    notepadSaveTimeout = setTimeout(saveNotepad, 500);
  }

  function clearNotepad() {
    if (!confirm('Clear all notes? This cannot be undone.')) return;
    el.notepad.value = '';
    saveNotepad();
    updateWordcount();
  }

  /* ---------- Theme ---------- */
  function loadTheme() {
    return localStorage.getItem(THEME_KEY) || 'dark';
  }

  function applyTheme(theme) {
    if (theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
      el.themeToggle.textContent = '☀️ Light Mode';
    } else {
      document.documentElement.removeAttribute('data-theme');
      el.themeToggle.textContent = '🌙 Dark Mode';
    }
    localStorage.setItem(THEME_KEY, theme);
  }

  function toggleTheme() {
    const current = loadTheme();
    applyTheme(current === 'light' ? 'dark' : 'light');
  }

  /* ---------- Settings ---------- */
  function resetAllData() {
    if (!confirm('This will permanently delete all tasks, notes, and focus session history. Continue?')) return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(NOTEPAD_KEY);
    localStorage.removeItem(POMODORO_LOG_KEY);
    tasks = [];
    el.notepad.value = '';
    saveNotepad();
    render();
    updateWordcount();
    el.pomodoroCount.textContent = '0';
    resetTimer();
    showToast('All data cleared.');
  }

  function checkDueTasks() {
    const nowStr = new Date().toTimeString().slice(0, 5);
    todaysTasks().forEach((task) => {
      if (task.completed) return;
      if (task.time !== nowStr) return;
      if (notifiedIds.has(task.id)) return;

      notifiedIds.add(task.id);
      showToast('⏰ Due now: ' + task.title);

      if (notifsEnabled()) {
        try {
          new Notification('DayFlow — Task due', {
            body: task.title,
            icon: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ctext y=".9em" font-size="90"%3E%F0%9F%97%93%EF%B8%8F%3C/text%3E%3C/svg%3E',
          });
        } catch (e) { /* ignore */ }
      }
    });
    render();
  }

  /* ---------- Toasts ---------- */
  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    el.toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 4500);
  }

  /* ---------- Init ---------- */
  function init() {
    updateGreeting();
    updateClock();
    updateQuote();
    render();
    refreshNotifButton();
    applyTheme(loadTheme());

    // Navigation
    el.navItems.forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // Dashboard / tasks
    el.form.addEventListener('submit', addTask);
    el.clearDone.addEventListener('click', clearCompleted);
    el.clearAll.addEventListener('click', clearAllToday);
    el.notifToggle.addEventListener('click', toggleNotifications);

    // Focus timer
    el.modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (timerRunning) pauseTimer();
        el.timerToggle.textContent = '▶ Start';
        setTimerMode(btn.dataset.mode, true);
      });
    });
    el.timerToggle.addEventListener('click', toggleTimer);
    el.timerReset.addEventListener('click', resetTimer);
    el.timerSkip.addEventListener('click', skipTimer);
    el.pomodoroCount.textContent = getTodayPomodoroCount();
    setTimerMode('focus', true);

    // Notepad
    const savedNotes = loadNotepad();
    el.notepad.value = savedNotes.text || '';
    updateWordcount();
    renderNotepadUpdated(savedNotes.updatedAt);
    el.notepadStatus.textContent = 'Saved';
    el.notepadStatus.classList.add('saved');
    el.notepad.addEventListener('input', onNotepadInput);
    el.notepadClear.addEventListener('click', clearNotepad);

    // Settings
    el.themeToggle.addEventListener('click', toggleTheme);
    el.notifToggleSettings.addEventListener('click', toggleNotifications);
    el.durFocus.value = timerDurations.focus;
    el.durShort.value = timerDurations.short;
    el.durLong.value = timerDurations.long;
    [el.durFocus, el.durShort, el.durLong].forEach((input) => {
      input.addEventListener('change', applyTimerDurationsFromInputs);
    });
    el.resetData.addEventListener('click', resetAllData);

    setInterval(updateClock, 1000);
    setInterval(updateGreeting, 60000);
    setInterval(checkDueTasks, 15000);
    checkDueTasks();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
