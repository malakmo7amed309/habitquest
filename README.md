# HabitQuest

A gamified habit tracker. Check in daily, earn XP, level up, keep your streak and take on weekly challenges with friends.

**Live demo:** https://malakmo7amed309.github.io/habitquest/ (use "Try the live demo" to explore with sample data)

![HabitQuest dashboard](docs/screenshot.png)

## Features

- **Accounts:** sign up, log in and log out with form validation, plus a one-click demo account
- **XP and levels:** easy, medium and hard habits pay 10, 20 and 35 XP, a perfect day adds 20, and levels unlock new titles
- **Streaks:** per-habit and overall streaks that respect each habit's schedule, so rest days never break them
- **Habit calendar:** month view and a 15-week heatmap, tap a past day to fix a missed check-in
- **Weekly challenges:** three new goals every Monday with bonus XP to claim
- **Friends leaderboard:** weekly and all-time rankings, add and remove friends
- **Stats:** completion by week, 30-day trend, weekly XP, best weekday and a rate for every habit
- **Habit manager:** custom icon, colour, weekdays and difficulty
- **Motion:** check-in burst with a floating "+XP", animated progress, and a level-up celebration
- **Responsive:** sidebar on desktop, bottom tab bar on mobile

## Tech

React 18, TypeScript, Tailwind CSS, React Router (hash routes), Framer Motion, Lucide icons, Vite. Charts are plain SVG with no chart library.

## How the data works

HabitQuest is a front-end project with no server. Accounts and progress are stored in your browser (localStorage) and passwords are hashed with SHA-256 before saving. The friends on the leaderboard are sample profiles, because real invites would need a backend.

## Run it

```bash
npm install
npm run dev
npm run build
```
