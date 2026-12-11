# GitHub Pages Setup for Volleyball Team Balancer

## You've Successfully Pushed!
Your code is now at: `https://github.com/Karanktg007/Volleyball-Team-Balancer`

## Step 1: Enable GitHub Pages

1. Go to your repo on GitHub
2. Click **Settings** (gear icon at top right)
3. In left sidebar, click **Pages**
4. Under "Source", select:
   - **Branch**: `main`
   - **Folder**: `/ (root)`
5. Click **Save**

## Step 2: Wait for Build

- GitHub will build your site automatically
- Wait ~1-2 minutes
- You'll see a green banner: "Your site is ready at..."

## Step 3: Get Your URL

The URL will look like:
`https://karanktg007.github.io/Volleyball-Team-Balancer/`

Or if you pushed to root without a folder:
`https://karanktg007.github.io/`

## Step 4: Open and Test!

Open the URL above - you should see your volleyball app!

---

## 🔐 Admin Login (First Time)

1. Open your deployed URL
2. Click the **"Admin Login"** button (top right, orange)
3. Enter your password from `firebase-config.js`:
   - Current: `sanjibaka` (change this if you want!)
4. You're now admin - can add/edit/delete players
5. Everyone else can view and generate teams

---

## 📝 Notes

### What's Included
✅ `volleyball.html` - Main app
✅ `app.js` - Firebase sync + role-weighted ratings  
✅ `styles.css` - Styling
✅ `firebase-config.js` - Your Firebase keys
✅ `SETUP-INSTRUCTIONS.md` - Setup guide

### What to Update Before Sharing
1. **Change admin password** in `firebase-config.js` if you don't want others using `sanjibaka`
2. **Test the app** - Add a player, generate teams
3. **Share the URL** with your building!

### Offline Mode
- App works without internet too (uses localStorage fallback)
- Firebase sync only works when online

---

## Need Help?
- Firebase setup? I'll guide you through the console
- Admin login issues? Check your password in firebase-config.js
- Custom domain? Add it in GitHub Pages settings

Happy volleyball team balancing! 🏐