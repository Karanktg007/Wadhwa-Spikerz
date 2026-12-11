/*
 * FIREBASE CONFIGURATION - Updated for New Player Schema
 * =======================================================
 */

const firebaseConfig = {
  apiKey: "AIzaSyA15zTnVLnJINLAE9P0D9h_oiTec3NQFt4",
  authDomain: "wadhwavolleyball.firebaseapp.com",
  projectId: "wadhwavolleyball",
  storageBucket: "wadhwavolleyball.firebasestorage.app",
  messagingSenderId: "616292464273",
  appId: "1:616292464273:web:a31bd47cd9fb607d773130",
  measurementId: "G-QNFPBT45MK"
};

const ADMIN_CREDENTIALS = {
  password: "sanjibaka"
};

let db = null;
let firebaseReady = false;

function initFirebase() {
  if (typeof firebase === 'undefined' || !firebase.apps.length) {
    console.error('Firebase SDK not loaded.');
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

async function savePlayersToDB(players) {
  if (!db) return { success: false, error: 'Firebase not ready' };

  try {
    const docRef = await db.collection('volleyball').doc('roster');
    await docRef.set({
      players: players,
      lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    return { success: true };
  } catch (error) {
    console.error('Error saving players:', error);
    return { success: false, error: error.message };
  }
}

async function loadPlayersFromDB() {
  if (!db) return [];

  try {
    const docRef = db.collection('volleyball').doc('roster');
    const doc = await docRef.get();

    if (doc.exists) {
      let storedPlayers = doc.data().players || [];

      // Migrate old player format to new format
      const migratedPlayers = storedPlayers.map(oldPlayer => migrateOldPlayer(oldPlayer)).filter(Boolean);

      // Update DB with migrated data
      if (migratedPlayers.length > 0) {
        await savePlayersToDB(migratedPlayers);
      }

      return migratedPlayers;
    }

    return [];
  } catch (error) {
    console.error('Error loading players:', error);
    return [];
  }
}

let unsubscribe = null;

function startRealtimeUpdates(callback) {
  if (!db) return;

  unsubscribe = db.collection('volleyball').doc('roster').onSnapshot((doc) => {
    if (doc.exists && doc.data().players) {
      const storedPlayers = doc.data().players;
      const migratedPlayers = storedPlayers.map(oldPlayer => migrateOldPlayer(oldPlayer)).filter(Boolean);
      callback(migratedPlayers);
    }
  });
}

function stopRealtimeUpdates() {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
}

async function syncToCloud() {
  return await savePlayersToDB(players);
}

async function syncFromCloud() {
  const loadedPlayers = await loadPlayersFromDB();
  if (loadedPlayers.length > 0) {
    players = loadedPlayers;
    selected = new Set(selected.filter(idx => idx < players.length));
    renderPlayers();
  }
}

// Load skills module for migration
const SKILLS_LOADED = {
  migrateOldPlayer: null
};

async function loadMigrationHelpers() {
  if (typeof migrateOldPlayer !== 'undefined') {
    SKILLS_LOADED.migrateOldPlayer = migrateOldPlayer;
  }
}

function migrateOldPlayer(oldPlayer) {
  if (!oldPlayer.skills) {
    const newPlayer = { ...oldPlayer };
    newPlayer.skills = {
      service: 5.0,
      passing: 5.0,
      setting: 5.0,
      attack: 5.0,
      placement: 5.0,
      blocking: 5.0,
      defense: 5.0,
      coverage: 5.0,
      mobility: 5.0,
      gameAwareness: 5.0
    };
    newPlayer.positions = { primary: oldPlayer.role || '', secondary: [] };
    newPlayer.ratings = {};
    newPlayer.isVerified = false;
    newPlayer.lastUpdated = new Date().toISOString();
    newPlayer.ratingHistory = [{ date: new Date().toISOString(), change: 'Migrated to new schema' }];

    // Map old stats
    if (oldPlayer.speed) {
      newPlayer.skills.mobility = +(oldPlayer.speed / 10).toFixed(1);
    }
    if (oldPlayer.jump) {
      newPlayer.skills.attack = +(oldPlayer.jump / 10).toFixed(1);
      newPlayer.skills.blocking = +(oldPlayer.jump / 10).toFixed(1);
    }
    if (oldPlayer.power) {
      newPlayer.skills.attack = Math.max(+(newPlayer.skills.attack || 0).toFixed(1), +(oldPlayer.power / 10).toFixed(1));
      newPlayer.skills.blocking = +(oldPlayer.power / 10).toFixed(1);
    }
    if (oldPlayer.acc) {
      newPlayer.skills.passing = +(oldPlayer.acc / 10).toFixed(1);
      newPlayer.skills.defense = +(oldPlayer.acc / 10).toFixed(1);
      newPlayer.skills.coverage = +(oldPlayer.acc / 10).toFixed(1);
    }
    if (oldPlayer.service) {
      newPlayer.skills.service = +(oldPlayer.service / 10).toFixed(1);
    }
    if (oldPlayer.accuracy) {
      newPlayer.skills.passing = +(oldPlayer.accuracy / 10).toFixed(1);
      newPlayer.skills.placement = +(oldPlayer.accuracy / 10).toFixed(1);
    }
    if (oldPlayer.overall) {
      newPlayer.skills.gameAwareness = 5.0; // Default
    }

    // Auto-calculate ratings
    const weights = {
      OH: { attack: 30, passing: 20, placement: 15, defense: 15, service: 10, blocking: 10, mobility: 5, gameAwareness: 5 },
      MB: { blocking: 35, attack: 25, gameAwareness: 15, mobility: 10, setting: 10, service: 10 },
      OPP: { attack: 30, blocking: 20, placement: 15, service: 10, mobility: 10, gameAwareness: 10, defense: 5 },
      S: { setting: 40, gameAwareness: 20, passing: 15, defense: 10, service: 10, mobility: 5 },
      L: { passing: 35, defense: 25, coverage: 20, gameAwareness: 15, mobility: 5 }
    };

    ['OH', 'MB', 'OPP', 'S', 'L'].forEach(pos => {
      let total = 0, sum = 0;
      Object.entries(weights[pos]).forEach(([skill, weight]) => {
        const val = newPlayer.skills[skill];
        if (val !== undefined && val !== null) {
          total += val * (weight / 100);
          sum += weight;
        }
      });
      if (sum > 0) {
        newPlayer.ratings[pos] = parseFloat((total / (sum / 100)).toFixed(1));
      } else {
        newPlayer.ratings[pos] = null;
      }
    });

    return newPlayer;
  }
  return oldPlayer;
}