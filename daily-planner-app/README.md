# DayFlow — Daily Planner & Reminder

A simple, professional-looking daily planner that tells you what's on your schedule, notifies you the moment a task is due, and keeps you motivated with a fresh quote every day.

## Features

- **Dashboard** — today's date, a live clock, and a daily motivational quote.
- **Add tasks** — title, time, priority (high/medium/low), and category (work, personal, health, learning, other).
- **Schedule timeline** — tasks sorted by time, color-coded by priority, with an "Overdue" badge and a pulsing highlight when a task is due right now.
- **Progress tracking** — task counts and a completion-percentage ring that update live.
- **Browser reminders** — enable notifications and DayFlow will alert you (via the OS notification + an in-app toast) the moment a task's scheduled time arrives.
- **Persistence** — tasks are saved in your browser's `localStorage`, scoped per day, so today's list is always waiting for you.

## Running it

No build step or server required — it's plain HTML/CSS/JS.

```bash
cd daily-planner-app
python3 -m http.server 8000
# then open http://localhost:8000 in your browser
```

Or just open `index.html` directly in a browser.

## Notes

- Notifications require the browser's Notification permission (click "Enable Reminders" in the sidebar) and only fire while the tab is open.
- All data stays local to your browser — nothing is sent to a server.
