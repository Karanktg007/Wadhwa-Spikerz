# GitHub Deployment Guide for Volleyball Team Balancer

## Prerequisites
- Git installed on your computer
- GitHub account (free at github.com)
- These files: index.html, app.js, styles.css, firebase-config.js, admin.html

## Step 1: Initialize Git Repository

Open PowerShell (or Git Bash) in your Z:\Coding folder:

```powershell
git init
git add .
git commit -m "Initial volleyball team balancer"
```

## Step 2: Create GitHub Repo

1. Go to github.com and log in
2. Click the "+" → "New Repository"
3. Name it (e.g., "volleyball-team-balancer")
4. Make it **Public** (free GitHub Pages requires public repo)
5. Click "Create repository"
6. Copy the repository URL (e.g., `https://github.com/your-username/volleyball-team-balancer`)

## Step 3: Connect Local to GitHub

```powershell
git remote add origin https://github.com/your-username/volleyball-team-balancer
git branch -M main
git push -u origin main
```

## Step 4: Enable GitHub Pages

1. Go to your repo on GitHub
2. Click **Settings** → **Pages** (left sidebar)
3. Under "Source", select **`main` branch** and **`/ (root)`** folder
4. Click **Save**
5. Wait ~1 minute - your site will be live at:
   `https://your-username.github.io/volleyball-team-balancer`

## Step 5: Verify

Open the URL shown in step 4. You should see your volleyball app!

## Step 6: Set Admin Password

When you first open the deployed app:
1. Click **Admin Login**
2. Enter your password from `firebase-config.js` (the `ADMIN_CREDENTIALS.password` value)
3. You're now admin - can add/edit/delete players

## Optional: Set Up Custom Domain

1. Buy a domain (e.g., Namecheap, GoDaddy)
2. In your repo, go to **Settings → Pages → Custom domain**
3. Enter your domain name
4. Add DNS records as instructed

## Files That Should Be in the Repo
```
├─ volleyball.html
├─ app.js
├─ styles.css
├─ firebase-config.js   <-- UPDATE WITH YOUR KEYS
├─ admin.html           <-- NEW - admin login page
├─ SETUP-INSTRUCTIONS.md
└─ github-deployment-guide.md
```

## Admin Login After Deploy

1. Open the deployed URL
2. Click the **Admin Login** button (top right)
3. Enter password: `sanjibaka` (or whatever you set in firebase-config.js)
4. Manage players, add/delete, teams will update in real-time!

---

## Quick Commands (copy-paste)

```powershell
cd /d Z:\Coding
git init
git add .
git commit -m "Volleyball team balancer app"
git remote add origin https://github.com/YOUR-USERNAME/volleyball-team-balancer.git
git branch -M main
git push -u origin main
```

Then enable GitHub Pages in repo Settings as described above.

---
**Need help with any step?** Just ask and I can guide you through it.