# Volleyball Team Balancer - Firebase Setup Guide

## What Has Been Done

Your app now has two new features:
1. **Cloud Sync via Firebase** - Players load/save from Firebase
2. **Admin Login** - Protected admin panel for management

## Steps to Complete Setup

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" → "Create project"
3. Name it (e.g., "wadhva-volleyball")

### Step 2: Get Your API Keys

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Scroll to **Your apps** → click `</>` (Web app)
3. Register as a web app (name it "volleyball-app")
4. Copy the **firebaseConfig** object

### Step 3: Update firebase-config.js

Replace the placeholder values in `firebase-config.js`:

```javascript
const firebaseConfig = {
  apiKey: "PASTE_YOUR_API_KEY_HERE",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT_ID.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### Step 4: Set Admin Password

In `firebase-config.js`, change:

```javascript
const ADMIN_CREDENTIALS = {
  password: "volleyball2024"  // CHANGE THIS to your secure password
};
```

### Step 5: Deploy Your App

**Option A: GitHub Pages (Free)**
1. Push these files to a GitHub repo
2. Go to Repo → Settings → Pages
3. Select `main` branch and root folder
4. Your site is live at `https://yourusername.github.io/repo-name`

**Option B: Vercel (Free)**
1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub repo
3. Deploy - Vercel gives you a nice URL

### Step 6: Share with Your Team

Give everyone the URL (e.g., `https://yourusername.github.io/volleyball-app`)

- **Players**: Open link, select players, generate teams
- **You (Admin)**: Click "Admin Login", enter password, manage players

## How It Works

| Feature | Local Only | Your New Setup |
|---------|------------|----------------|
| Player Data | Stored in browser | Stored in Firebase |
| Add/Delete Players | Everyone can | Admin only |
| Real-time Updates | No | Yes (if admin) |
| Works Without Internet | Yes | Yes (offline fallback) |

## Troubleshooting

**Problem:** "Firebase SDK not loaded"
- Check your internet connection
- Firebase config values are wrong

**Problem:** "Permission denied"
- Check Firebase rules: `databaseURL` points to correct Firebase project

**Problem:** Forgot admin password
- Edit `firebase-config.js` and change the password value

**Problem:** Changes not syncing
- Make sure "Admin Login" was used after making changes

## Files Changed

| File | Changes |
|------|---------|
| `app.js` | Added Firebase sync, admin checks |
| `volleyball.html` | Added admin modal, Firebase SDK |
| `firebase-config.js` | **NEW** - Firebase initialization |
| `firebase.rules` | **NEW** - Recommended Firestore rules |

## Next Steps (Optional)

1. Add player photos
2. Add team history tracking
3. Export/import teams
4. Set Firestore security rules

---

After you set up Firebase, let me know and I'll guide you through deploying or I can help you set up GitHub/Vercel hosting!