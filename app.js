let players = [];
let selected = new Set();
let currentTeams = [];
let editIndex = -1;
let isAdmin = false;

// Load saved data - try cloud first, fallback to localStorage
window.onload = function () {
  // Check admin status
  isAdmin = localStorage.getItem("volleyball_isAdmin") === "true";

  // Try loading from Firebase if available
  if (firebaseReady && db) {
    loadPlayersFromDB().then(localPlayers => {
      if (localPlayers.length>0) {
        players = localPlayers;
        renderPlayers();
        // Listen for real-time updates
        if (isAdmin) {
          startRealtimeUpdates((updatedPlayers) => {
            players = updatedPlayers;
            renderPlayers();
          });
        }
      } else {
        renderPlayers();
      }
    });
  } else {
    // Fallback to localStorage
    try {
      let data = localStorage.getItem("players");
      if (data) {
        players = JSON.parse(data);
        renderPlayers();
      }
    } catch (e) {
      console.error("Error loading from localStorage:", e);
    }
  }
};

// Weight stats by role
function getRoleWeights(role) {
  if (role === 'Attacker') {
    return { speed: 0.15, jump: 0.25, power: 0.30, acc: 0.05, service: 0.10, accuracy: 0.15 };
  } else if (role === 'Defender') {
    return { speed: 0.10, jump: 0.25, power: 0.25, acc: 0.10, service: 0.10, accuracy: 0.20 };
  } else { // All-Rounder
    return { speed: 0.15, jump: 0.15, power: 0.20, acc: 0.10, service: 0.20, accuracy: 0.20 };
  }
}

// Calculate overall rating based on role
function calcOverall(p) {
  const weights = getRoleWeights(p.role);
  return Math.round(
    p.speed * weights.speed +
    p.jump * weights.jump +
    p.power * weights.power +
    p.acc * weights.acc +
    p.service * weights.service +
    p.accuracy * weights.accuracy
  );
}

// Add / Update player
function addPlayer() {
  let nameEl = document.getElementById("name");
  let roleEl = document.getElementById("role");

  if (!nameEl.value) {
    alert("Name daal");
    return;
  }

  let p = {
    name: nameEl.value,
    role: roleEl.value,
    speed: +document.getElementById("speed").value || 0,
    jump: +document.getElementById("jump").value || 0,
    power: +document.getElementById("power").value || 0,
    acc: +document.getElementById("acc").value || 0,
    service: +document.getElementById("service").value || 0,
    accuracy: +document.getElementById("accuracy").value || 0
  };

  p.overall = calcOverall(p);

  if (editIndex === -1) {
    players.push(p);
  } else {
    players[editIndex] = p;
    editIndex = -1;
  }

  localStorage.setItem("players", JSON.stringify(players));
  clearForm();
  renderPlayers();

  // Sync to cloud if admin
  if (isAdmin && syncToCloud) {
    syncToCloud();
  }
}

// Fill form for editing
function editPlayer(i) {
  let p = players[i];
  document.getElementById("name").value = p.name;
  document.getElementById("role").value = p.role;
  document.getElementById("speed").value = p.speed;
  document.getElementById("jump").value = p.jump;
  document.getElementById("power").value = p.power;
  document.getElementById("acc").value = p.acc;
  document.getElementById("service").value = p.service;
  document.getElementById("accuracy").value = p.accuracy;

  editIndex = i;
}

// Delete player
function deletePlayer(i) {
  if (!isAdmin) {
    alert("Admin access required to delete players");
    return;
  }

  players.splice(i, 1);

  // Fix selected indexes
  selected = new Set([...selected].filter(idx => idx !== i).map(idx => idx > i ? idx - 1 : idx));

  localStorage.setItem("players", JSON.stringify(players));
  renderPlayers();

  // Sync to cloud
  if (syncToCloud) {
    syncToCloud();
  }
}

// Render player list
function renderPlayers() {
  let html = "";
  players.forEach((p, i) => {
    let checked = selected.has(i) ? "checked" : "";

    html += `<div class="player">
  
  <div class="player-top">
   <div class="player-left">
  <input type="checkbox" ${checked} onchange="toggle(${i})">
  <span class="player-name">
    <b>${p.name}</b> (${p.role})
  </span>
</div>

    <div class="rating">${p.overall}</div>
  </div>

  <div class="player-stats">
    <span>SPD: ${p.speed}</span>
    <span>JMP: ${p.jump}</span>
    <span>PWR: ${p.power}</span>
    <span>ACC: ${p.acc}</span>
    <span>SRV: ${p.service}</span>
    <span>ACR: ${p.accuracy}</span>
  </div>

  <div class="player-actions">
    <button onclick="editPlayer(${i})">Edit</button>
    <button onclick="deletePlayer(${i})">Delete</button>
  </div>

</div>`;
  });

  document.getElementById("players").innerHTML = html;
}

// Toggle selection
function toggle(i) {
  if (selected.has(i)) selected.delete(i);
  else selected.add(i);
}

// Select all players
function selectAll() {
  players.forEach((_, i) => selected.add(i));
  renderPlayers();
}

// Generate balanced teams
function generateTeams() {
  let teamCount = +document.getElementById("teamCount").value;
  let chosen = [...selected].map(i => players[i]);

  chosen.sort((a, b) => b.overall - a.overall);

  let teams = Array.from({ length: teamCount }, () => []);
  let direction = 1;
  let idx = 0;

  chosen.forEach(p => {
    teams[idx].push(p);
    if (direction === 1) {
      idx++;
      if (idx === teamCount) {
        direction = -1;
        idx = teamCount - 1;
      }
    } else {
      idx--;
      if (idx < 0) {
        direction = 1;
        idx = 0;
      }
    }
  });

  currentTeams = teams;
  renderTeams();
}

// Shuffle teams
function shuffleTeams() {
  let flat = currentTeams.flat();
  flat.sort(() => Math.random() - 0.5);

  selected = new Set(flat.map(p => players.indexOf(p)));
  generateTeams();
}

// Render teams
function renderTeams() {
  let html = "";

  currentTeams.forEach((team, i) => {
    let total = team.reduce((sum, p) => sum + p.overall, 0);

    html += `<div class="team">
      <h3>Team ${i + 1} (Total: ${total})</h3>`;

    team.forEach(p => {
      html += `${p.name} (${p.role}) - ${p.overall}<br>`;
    });

    html += "</div>";
  });

  document.getElementById("teams").innerHTML = html;
}

// Clear form after add
function clearForm() {
  document.getElementById("name").value = "";
  document.getElementById("speed").value = "";
  document.getElementById("jump").value = "";
  document.getElementById("power").value = "";
  document.getElementById("acc").value = "";
  document.getElementById("service").value = "";
  document.getElementById("accuracy").value = "";
}