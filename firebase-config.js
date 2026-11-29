/*
 * FIREBASE CONFIGURATION
 * ======================
 *
 * SETUP INSTRUCTIONS:
 * 1. Go to https://console.firebase.google.com/
 * 2. Create a new project
 * 3. Enable Firestore Database
 * 4. Copy your project settings below
 * 5. Uncomment and update the config values
 */

// Your app's Firebase configuration - GET THESE FROM FIREBASE CONSOLE
const firebaseConfig = {
  apiKey: "AIzaSyA15zTnVLnJINLAE9P0D9h_oiTec3NQFt4",
  authDomain: "wadhwavolleyball.firebaseapp.com",
  projectId: "wadhwavolleyball",
  storageBucket: "wadhwavolleyball.firebasestorage.app",
  messagingSenderId: "616292464273",
  appId: "1:616292464273:web:a31bd47cd9fb607d773130",
  measurementId: "G-QNFPBT45MK"
};

// Admin credentials - CHANGE THESE BEFORE DEPLOYING!
const ADMIN_CREDENTIALS = {
  password: "sanjibaka"  // Change this to a secure password
};

// Global Firebase references
let db = null;
let firebaseReady = false;

// Initialize Firebase
function initFirebase() {
  if (typeof firebase === 'undefined' || !firebase.apps.length) {
    console.error('Firebase SDK not loaded. Check script tags.');
    return false;
  }

  try {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
    firebaseReady = true;
    console.log('Firebase initialized successfully');
    return true;
  } catch (error) {
    console.error('Firebase initialization error:', error);
    return false;
  }
}

// Save players to Firebase
async function savePlayersToDB(players) {
  if (!db) return { success: false, error: 'Firebase not ready' };

  try {
    const docRef = await db.collection('volleyball').doc('roster');
    await docRef.set({
      players: players,
      lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error saving players:', error);
    return { success: false, error: error.message };
  }
}

// Load players from Firebase
async function loadPlayersFromDB() {
  if (!db) return [];

  try {
    const docRef = db.collection('volleyball').doc('roster');
    const doc = await docRef.get();

    if (doc.exists) {
      return doc.data().players || [];
    }

    // Auto-create collection if it doesn't exist
    await docRef.set({
      players: [],
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    return [];
  } catch (error) {
    console.error('Error loading players:', error);
    return [];
  }
}

// Real-time listener for updates
let unsubscribe = null;

function startRealtimeUpdates(callback) {
  if (!db) return;

  unsubscribe = db.collection('volleyball').doc('roster').onSnapshot((doc) => {
    if (doc.exists && doc.data().players) {
      callback(doc.data().players);
    }
  });
}

function stopRealtimeUpdates() {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
}

// Sync data with cloud
async function syncToCloud() {
  return await savePlayersToDB(players);
}

async function syncFromCloud() {
  const loadedPlayers = await loadPlayersFromDB();
  if (loadedPlayers.length > 0) {
    players = loadedPlayers;
    // Fix selection indexes after loading
    selected = new Set(selected.filter(idx => idx < players.length));
    renderPlayers();
  }
}