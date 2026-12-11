/*
 * VOLLEYBALL TEAM BALANCER v2
 * Main Application Logic
 */

window.players = [];
window.selected = new Set();
window.currentTeams = [];
window.editIndex = -1;

// Position-specific weights (same as in skills.js)
const POSITION_WEIGHTS = {
  OH: { attack: 30, passing: 20, placement: 15, defense: 15, service: 10, blocking: 10, mobility: 5, gameAwareness: 5 },
  MB: { blocking: 35, attack: 25, gameAwareness: 15, mobility: 10, setting: 10, service: 10 },
  OPP: { attack: 30, blocking: 20, placement: 15, service: 10, mobility: 10, gameAwareness: 10, defense: 5 },
  S: { setting: 40, gameAwareness: 20, passing: 15, defense: 10, service: 10, mobility: 5 },
  L: { passing: 35, defense: 25, coverage: 20, gameAwareness: 15, mobility: 5 }
};

// Calculate position rating
function calculatePositionRating(player, position) {
  const weights = POSITION_WEIGHTS[position];
  if (!weights) return null;

  let total = 0;
  let weightSum = 0;

  for (const [skill, weight] of Object.entries(weights)) {
    const skillValue = player.skills && player.skills[skill];

    if (skillValue !== undefined && skillValue !== null && !isNaN(skillValue)) {
      total += skillValue * (weight / 100);
      weightSum += weight;
    }
  }

  if (weightSum === 0) return null;

  return parseFloat((total / (weightSum / 100)).toFixed(1));
}

// Calculate all ratings for a player
function calculateAllRatings(player) {
  const ratings = {};
  for (const pos of ['OH', 'MB', 'OPP', 'S', 'L']) {
    ratings[pos] = calculatePositionRating(player, pos);
  }
  return ratings;
}

// Get primary position with highest rating
function getRecommendedPrimary(ratings) {
  let bestPos = null, bestRating = -1;
  for (const [pos, rating] of Object.entries(ratings)) {
    if (rating !== null && rating > bestRating) {
      bestRating = rating;
      bestPos = pos;
    }
  }
  return bestPos;
}

// Add player from form
function addPlayer() {
  if (!window.isAdmin) {
    alert("Admin access required to add players");
    return;
  }

  const nameEl = document.getElementById("name");
  if (!nameEl.value.trim()) {
    alert("Please enter player name");
    return;
  }

  // Get skills
  const skills = {
    service: parseFloat(document.getElementById("skill-service").value) || 5.0,
    passing: parseFloat(document.getElementById("skill-passing").value) || 5.0,
    setting: parseFloat(document.getElementById("skill-setting").value) || 5.0,
    attack: parseFloat(document.getElementById("skill-attack").value) || 5.0,
    placement: parseFloat(document.getElementById("skill-placement").value) || 5.0,
    blocking: parseFloat(document.getElementById("skill-blocking").value) || 5.0,
    defense: parseFloat(document.getElementById("skill-defense").value) || 5.0,
    coverage: parseFloat(document.getElementById("skill-coverage").value) || 5.0,
    mobility: parseFloat(document.getElementById("skill-mobility").value) || 5.0,
    gameAwareness: parseFloat(document.getElementById("skill-game-awareness").value) || 5.0
  };

  // Get positions
  const primaryPos = document.getElementById("primaryPosition").value;
  const secondaryCheckboxes = document.querySelectorAll('.secondary-pos:checked');
  const secondary = Array.from(secondaryCheckboxes).map(cb => cb.value);

  const player = {
    id: Date.now() + '-' + Math.random().toString(36).substr(2, 9),
    name: nameEl.value.trim(),
    skills: skills,
    positions: {
      primary: primaryPos,
      secondary: secondary
    },
    ratings: calculateAllRatings({skills}),
    isVerified: false,
    lastUpdated: new Date().toISOString(),
    ratingHistory: [{
      date: new Date().toISOString(),
      change: 'Player created'
    }]
  };

  if (window.editIndex === -1) {
    window.players.push(player);
  } else {
    window.players[window.editIndex] = player;
    window.editIndex = -1;
  }

  localStorage.setItem("volleyball_players", JSON.stringify(window.players));
  clearForm();
  renderPlayers();

  if (window.syncToCloud) {
    window.syncToCloud();
  }
}

// Edit player
function editPlayer(i) {
  if (!window.isAdmin) return;

  const p = window.players[i];
  document.getElementById("name").value = p.name;
  Object.keys(p.skills || {}).forEach(skill => {
    const el = document.getElementById("skill-" + skill);
    if (el) el.value = p.skills[skill];
  });
  if (p.positions.primary) {
    document.getElementById("primaryPosition").value = p.positions.primary;
  }

  // Check secondary positions
  document.querySelectorAll('.secondary-pos').forEach(cb => {
    if (p.positions.secondary && p.positions.secondary.includes(cb.value)) {
      cb.checked = true;
    } else {
      cb.checked = false;
    }
  });

  window.editIndex = i;
}

// Delete player
function deletePlayer(i) {
  if (!window.isAdmin) {
    alert("Admin access required to delete players");
    return;
  }

  if (!confirm("Delete player " + window.players[i].name + "?")) return;

  window.players.splice(i, 1);
  window.selected = new Set([...window.selected].filter(idx => idx !== i).map(idx => idx > i ? idx - 1 : idx));

  localStorage.setItem("volleyball_players", JSON.stringify(window.players));
  renderPlayers();

  if (window.syncToCloud) {
    window.syncToCloud();
  }
}

// Render players
function renderPlayers() {
  let html = "";
  window.players.forEach((p, i) => {
    let checked = window.selected.has(i) ? "checked" : "";

    html += `<div class="player">
      <div class="player-top">
        <div class="player-left">
          <input type="checkbox" ${checked} onchange="toggle(${i})">
          <span class="player-name">
            <b>${p.name}</b>
            ${p.positions.primary ? `<span class="position-badge">${p.positions.primary}</span>` : ''}
            ${p.positions.secondary && p.positions.secondary.length > 0
              ? p.positions.secondary.map(pos => `<span class="position-badge secondary">${pos}</span>`).join('')
              : ''}
          </span>
        </div>
        <div class="rating">${p.ratings[p.positions.primary] || 'N/A'}</div>
      </div>

      <div class="player-stats">
        ${Object.entries(p.skills || {}).map(([skill, val]) => {
          const posRatings = Object.entries(p.ratings || {}).filter(([_, r]) => r !== null);
          const relevant = posRatings.some(([pos], r) => {
            return POSITION_WEIGHTS[pos] && POSITION_WEIGHTS[pos][skill] !== undefined;
          });
          return `<span title="${skill}">${skill.substring(0,3).toUpperCase()}: ${val.toFixed(1)}</span>`;
        }).join('')}
      </div>

      <div class="player-actions">
        <button onclick="editPlayer(${i})">Edit</button>
        <button class="danger" onclick="deletePlayer(${i})">Delete</button>
      </div>

      <div class="rating-history">
        Last updated: ${new Date(p.lastUpdated).toLocaleDateString()} ${p.isVerified ? '✓ Verified' : '(Unverified)'}
      </div>
    </div>`;
  });

  document.getElementById("players").innerHTML = html || '<p style="color: #64748b; padding: 20px;">No players yet. Login as admin to add players.</p>';
}

// Toggle selection
function toggle(i) {
  if (window.selected.has(i)) window.selected.delete(i);
  else window.selected.add(i);
}

// Select all players
function selectAll() {
  window.players.forEach((_, i) => window.selected.add(i));
  renderPlayers();
}

// Team Balancer Algorithm
function generateTeams() {
  const teamCount = +document.getElementById("teamCount").value;
  const chosen = [...window.selected].map(i => window.players[i]);

  if (chosen.length === 0) {
    alert("Please select players first");
    return;
  }

  // Calculate team metrics
  const teams = Array.from({ length: teamCount }, () => ({
    players: [],
    totalStrength: 0,
    attackStrength: 0,
    defenseStrength: 0,
    coverage: 0,
    positions: {}
  }));

  // Sort by primary position rating
  chosen.sort((a, b) => (b.ratings[a.positions.primary] || 0) - (a.ratings[a.positions.primary] || 0));

  // Assign to balance metrics
  const assignmentQueue = [];

  // First pass: ensure positional coverage
  const positionCounts = {};
  chosen.forEach(p => {
    const pos = p.positions.primary || 'OH';
    positionCounts[pos] = (positionCounts[pos] || 0) + 1;
  });

  // Balanced draft with priority for under-represented positions
  chosen.forEach((p, idx) => {
    const pos = p.positions.primary || 'OH';
    const teamIdx = idx % teamCount;

    assignmentQueue.push({ player: p, team: teamIdx });
  });

  // Sort queue to balance positions across teams
  assignmentQueue.sort((a, b) => {
    // Prefer distributing players by position
    const posA = a.player.positions.primary;
    const posB = b.player.positions.primary;
    if (posA !== posB) return 0;
    // Then sort by rating
    return (b.player.ratings[posA] || 0) - (a.player.ratings[posB] || 0);
  });

  // Build teams
  assignmentQueue.forEach(({ player, team }) => {
    teams[team].players.push(player);

    // Calculate metrics
    const rating = player.ratings[player.positions.primary] || 0;
    const isSetter = player.positions.primary === 'S';
    const isDefender = ['MB', 'L'].includes(player.positions.primary);
    const mobility = player.skills.mobility || 0;

    teams[team].totalStrength += rating;
    if (isSetter || player.positions.primary === 'OH') {
      teams[team].attackStrength += player.ratings.attack || 0;
    }
    if (isDefender || player.positions.primary === 'L') {
      teams[team].defenseStrength += player.ratings.defense || 0;
    }
    teams[team].coverage += mobility;

    const pos = player.positions.primary;
    teams[team].positions[pos] = (teams[team].positions[pos] || 0) + 1;
  });

  window.currentTeams = teams.map(t => t.players);
  renderTeams(teams);
}

// Shuffle teams
function shuffleTeams() {
  const flat = window.currentTeams.flat();
  flat.sort(() => Math.random() - 0.5);

  window.selected = new Set(flat.map(p => window.players.indexOf(p)));
  generateTeams();
}

// Render teams with metrics
function renderTeams(teams) {
  let html = "";

  // Calculate fairness metrics
  const strengths = teams.map(t => t.totalStrength);
  const attacks = teams.map(t => t.attackStrength);
  const defenses = teams.map(t => t.defenseStrength);

  const strengthDiff = Math.max(...strengths) - Math.min(...strengths);
  const balanceScore = Math.max(0, 100 - strengthDiff * 5);

  teams.forEach((teamData, i) => {
    const team = teamData.players;
    const total = team.reduce((sum, p) => sum + (p.ratings[p.positions.primary] || 0), 0);
    const avgRating = team.length > 0 ? (total / team.length).toFixed(1) : '0';
    const attack = team.reduce((sum, p) => {
      if (['OH', 'OPP', 'MB', 'S'].includes(p.positions.primary)) return sum + (p.ratings.attack || 0);
      return sum;
    }, 0).toFixed(1);
    const defense = team.reduce((sum, p) => {
      if (['MB', 'L', 'OH'].includes(p.positions.primary)) return sum + (p.ratings.defense || 0);
      return sum;
    }, 0).toFixed(1);

    html += `<div class="team">
      <h3>Team ${i + 1} <span class="rating">${total.toFixed(0)}</span></h3>
      <div class="coverage-display">
        <div class="coverage-item"><b>Players:</b> ${team.length}</div>
        <div class="coverage-item"><b>Avg:</b> ${avgRating}</div>
        <div class="coverage-item"><b>Atk:</b> ${attack}</div>
        <div class="coverage-item"><b>Def:</b> ${defense}</div>
      </div>`;

    team.forEach(p => {
      html += `<div style="margin: 4px 0; font-size: 13px;">
        ${p.name} <span class="position-badge">${p.positions.primary}</span> - ${p.ratings[p.positions.primary] || 'N/A'}</div>`;
    });

    html += `</div>`;
  });

  html += `<div class="team" style="background: #162447; margin-top: 15px; padding: 12px;">
    <h3 style="color: #3b82f6;">Balance Score: ${balanceScore.toFixed(0)}/100</h3>
    <p style="font-size: 13px; color: #94a3b8;">
      Strength diff: ${strengthDiff.toFixed(1)} | Lower is better | Higher score = more balanced teams
    </p>
  </div>`;

  document.getElementById("teams").innerHTML = html;
}

// Clear form
function clearForm() {
  document.getElementById("name").value = "";
  document.getElementById("primaryPosition").value = "";
  document.querySelectorAll('.secondary-pos').forEach(cb => cb.checked = false);

  ['service', 'passing', 'setting', 'attack', 'placement', 'blocking', 'defense', 'coverage', 'mobility', 'game-awareness'].forEach(skill => {
    const el = document.getElementById("skill-" + skill);
    if (el) el.value = 5;
  });
}

// Player Details View (for viewing individual stats)
function showPlayerDetails(i) {
  const p = window.players[i];
  if (!p) return;

  alert(`${p.name}\n\nPrimary: ${p.positions.primary}\nSecondary: ${p.positions.secondary?.join(', ') || 'None'}\n\nRatings:\n` +
    Object.entries(p.ratings).map(([pos, rating]) => `${pos}: ${rating || 'N/A'}`).join('\n')
  );
}