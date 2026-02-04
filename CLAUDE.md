# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server at http://localhost:5173
npm run build    # Build for production
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

## Architecture

This is a React + Vite app for tracking Cambio card game scores, using Firebase Firestore for real-time data.

**Key files (all in root, not src/):**
- `App.jsx` - Main app with tab-based navigation (Dashboard, New Game, History, Rules, Stats)
- `firebase.js` - Firebase config, Firestore CRUD operations, exports `PLAYERS` array and data functions
- `main.jsx` - React entry point

**Components (in root directory):**
- `Leaderboard.jsx` - Rankings sorted by total score (lowest wins in Cambio)
- `GameEntryForm.jsx` - Form to add new games with scores, cambio caller, optional rules
- `GameHistory.jsx` - View/edit/delete past games
- `RulesTimeline.jsx` - Timeline of house rules added during games
- `PlayerStats.jsx` - Individual player analytics
- `ScoreChart.jsx` - Recharts visualization of cumulative scores

**Data model:** Games collection in Firestore with `scores` (object), `cambioCaller`, `ruleAdded`, `ruleAddedBy`, `date`, `createdAt`

**Note:** Component imports use `./components/` path but files are in root - this may cause import errors.

## Tech Stack

- React 19 + Vite 7
- Tailwind CSS 4 (via @tailwindcss/vite plugin)
- Firebase/Firestore for real-time database
- Recharts for data visualization
