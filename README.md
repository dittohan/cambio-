# Cambio Score Tracker 🃏

A beautiful dashboard to track Cambio card game scores for your crew!

**Players:** Gorub, Mini Moh, Momad, Balding Jamun, Sharjah Boy

## Features

- **Leaderboard** - Rankings sorted by total score (lowest wins!)
- **Game Entry** - Quick form to add new game scores and rules
- **Game History** - View, edit, and delete past games
- **House Rules** - Timeline of all custom rules added
- **Player Stats** - Individual analytics, win rates, and trends
- **Score Chart** - Visual comparison of cumulative scores

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" (or use existing)
3. Name it something like "cambio-tracker"
4. Go to **Build → Firestore Database** and click "Create database"
   - Choose "Start in test mode" for now
   - Select a region close to you
5. Go to **Project Settings → General → Your apps**
6. Click the web icon (`</>`) to add a web app
7. Register with name "Cambio Dashboard"
8. Copy the `firebaseConfig` object

### 3. Add Your Firebase Config

Open `src/firebase.js` and replace the placeholder config:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 4. Run Locally

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## Deploy to Firebase Hosting (for shareable URL)

### 1. Install Firebase CLI

```bash
npm install -g firebase-tools
```

### 2. Login to Firebase

```bash
firebase login
```

### 3. Update .firebaserc

Edit `.firebaserc` and replace `YOUR_PROJECT_ID` with your Firebase project ID.

### 4. Build and Deploy

```bash
npm run build
firebase deploy
```

Your dashboard will be live at: `https://YOUR_PROJECT_ID.web.app`

## Tech Stack

- **React** + **Vite** - Fast development
- **Tailwind CSS** - Modern styling
- **Firebase Firestore** - Real-time database
- **Recharts** - Score visualizations

## Game Rules (for reference)

Cambio is a memory card game where the goal is to have the **lowest** total score.

- Each player gets 4 face-down cards
- Look at 2 of your cards at the start
- Draw and swap cards to lower your score
- Special cards: 7/8 peek, 9/10 spy, J/Q swap, Black K = 0, Red K = 13
- Call "Cambio!" when you think you have the lowest score
- If you call but don't have the lowest, you get penalty points!

---

Made with ❤️ for the Cambio crew
