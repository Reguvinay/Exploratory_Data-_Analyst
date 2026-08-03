(function () {
  'use strict';

  const STORAGE_KEY = 'dayflow_tasks_v1';
  const NOTIF_PREF_KEY = 'dayflow_notifs_enabled';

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
    } else {
      el.notifToggle.classList.remove('enabled');
      el.notifIcon.textContent = '🔔';
      el.notifLabel.textContent = 'Enable Reminders';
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

    el.form.addEventListener('submit', addTask);
    el.clearDone.addEventListener('click', clearCompleted);
    el.clearAll.addEventListener('click', clearAllToday);
    el.notifToggle.addEventListener('click', toggleNotifications);

    setInterval(updateClock, 1000);
    setInterval(updateGreeting, 60000);
    setInterval(checkDueTasks, 15000);
    checkDueTasks();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
