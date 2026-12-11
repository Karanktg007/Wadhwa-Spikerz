/*
 * VOLLEYBALL SKILL ATTRIBUTES & POSITION SYSTEM
 * ==============================================
 * New 0-10 scale skill system with 10 attributes
 */

// Position definitions
const POSITIONS = {
  OH: { name: 'Outside Hitter', abbreviation: 'OH' },
  MB: { name: 'Middle Blocker', abbreviation: 'MB' },
  OPP: { name: 'Opposite Hitter', abbreviation: 'OPP' },
  S: { name: 'Setter', abbreviation: 'S' },
  L: { name: 'Libero', abbreviation: 'L' }
};

// Skill definitions
const SKILLS = {
  service: { label: 'Service', description: 'Serving accuracy, power, consistency and pressure' },
  passing: { label: 'Passing', description: 'Serve reception and first touch control' },
  setting: { label: 'Setting', description: 'Accuracy and quality of setting for attacks' },
  attack: { label: 'Attack', description: 'Smash power, timing, execution' },
  placement: { label: 'Placement', description: 'Drops, tips, and placement into empty spaces' },
  blocking: { label: 'Blocking', description: 'Jump, reach, timing, positioning' },
  defense: { label: 'Defense', description: 'Receive and save opponent attacks' },
  coverage: { label: 'Coverage', description: 'Zone coverage and recovery ability' },
  mobility: { label: 'Mobility', description: 'Speed, acceleration, lateral movement' },
  gameAwareness: { label: 'Game Awareness', description: 'Positioning, anticipation, decision-making' }
};

// Position-specific rating weights (percentages, sum to 100)
const POSITION_WEIGHTS = {
  OH: {
    attack: 30,
    passing: 20,
    placement: 15,
    defense: 15,
    service: 10,
    blocking: 10,
    mobility: 5,
    gameAwareness: 5
  },
  MB: {
    blocking: 35,
    attack: 25,
    gameAwareness: 15,
    mobility: 10,
    setting: 10,
    service: 10
  },
  OPP: {
    attack: 30,
    blocking: 20,
    placement: 15,
    service: 10,
    mobility: 10,
    gameAwareness: 10,
    defense: 5
  },
  S: {
    setting: 40,
    gameAwareness: 20,
    passing: 15,
    defense: 10,
    service: 10,
    mobility: 5
  },
  L: {
    passing: 35,
    defense: 25,
    coverage: 20,
    gameAwareness: 15,
    mobility: 5
  }
};

// Coverage rating guidelines
const COVERAGE_GUIDELINES = {
  '0-2': 'Struggles to cover even their assigned zone',
  '2.5-4.5': 'Inconsistent coverage of their own zone',
  '5-6.5': 'Reliably covers their assigned zone',
  '7-8': 'Can cover their own zone and assist nearby teammates',
  '8.5-9.5': 'Can recover quickly across multiple zones',
  '10': 'Exceptional court coverage and recovery ability'
};

// Default player factory
function createPlayer(name = '') {
  return {
    id: Date.now() + '-' + Math.random().toString(36).substr(2, 9),
    name: name,
    height: null,
    jumpReach: null,
    skills: {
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
    },
    positions: {
      primary: '',
      secondary: []
    },
    ratings: {},
    isVerified: false,
    lastUpdated: new Date().toISOString(),
    ratingHistory: [{
      date: new Date().toISOString(),
      change: 'Player created'
    }]
  };
}

// Calculate position-specific rating
function calculatePositionRating(player, position) {
  const weights = POSITION_WEIGHTS[position];
  if (!weights) return null;

  let total = 0;
  let weightSum = 0;

  for (const [skill, weight] of Object.entries(weights)) {
    const skillValue = player.skills[skill];

    // Skip if skill not set (null/undefined or 0 when not applicable)
    if (skillValue === null || skillValue === undefined || isNaN(skillValue)) {
      if (position === 'OH' || position === 'MB' || position === 'OPP' || position === 'S' || position === 'L') {
        // Skills not applicable to this position - skip
        continue;
      }
      return null; // Incomplete data for this position
    }

    total += skillValue * (weight / 100);
    weightSum += weight;
  }

  // Check if we have enough data
  if (weightSum === 0) return null;

  const rating = (total / (weightSum / 100)).toFixed(1);
  return parseFloat(rating);
}

// Calculate all position ratings for a player
function calculateAllRatings(player) {
  const ratings = {};
  for (const pos of Object.keys(POSITIONS)) {
    ratings[pos] = calculatePositionRating(player, pos);
  }
  return ratings;
}

// Check if a skill is applicable to a position
function isSkillApplicable(skill, position) {
  const skillInRating = POSITION_WEIGHTS[position] && POSITION_WEIGHTS[position][skill] !== undefined;
  return skillInRating;
}

// Get primary position with highest rating
function getRecommendedPrimaryPosition(ratings) {
  let bestPos = null;
  let bestRating = -1;

  for (const [pos, rating] of Object.entries(ratings)) {
    if (rating !== null && rating > bestRating) {
      bestRating = rating;
      bestPos = pos;
    }
  }
  return bestPos;
}

// Migrate old player format to new format
function migrateOldPlayer(oldPlayer) {
  if (!oldPlayer.skills) {
    // Old format detected - migrate
    const newPlayer = createPlayer(oldPlayer.name);

    // Set physical attributes if available
    if (oldPlayer.height) newPlayer.height = oldPlayer.height;

    // Map old stats to new skills (approximation)
    if (oldPlayer.speed) {
      newPlayer.skills.mobility = (oldPlayer.speed / 10).toFixed(1);
    }
    if (oldPlayer.jump) {
      newPlayer.skills.blocking = (oldPlayer.jump / 10).toFixed(1);
      newPlayer.skills.attack = (oldPlayer.jump / 10).toFixed(1);
    }
    if (oldPlayer.power) {
      newPlayer.skills.attack = (oldPlayer.power / 10).toFixed(1);
      newPlayer.skills.blocking = (parseFloat(newPlayer.skills.blocking || 0) + oldPlayer.power / 10) / 2;
    }
    if (oldPlayer.acc) {
      newPlayer.skills.passing = (oldPlayer.acc / 10).toFixed(1);
      newPlayer.skills.defense = (oldPlayer.acc / 10).toFixed(1);
      newPlayer.skills.coverage = (oldPlayer.acc / 10).toFixed(1);
    }
    if (oldPlayer.service) {
      newPlayer.skills.service = (oldPlayer.service / 10).toFixed(1);
    }
    if (oldPlayer.accuracy) {
      newPlayer.skills.passing = (parseFloat(newPlayer.skills.passing || 0) + oldPlayer.accuracy / 10) / 2;
      newPlayer.skills.placement = (oldPlayer.accuracy / 10).toFixed(1);
    }

    // Auto-calculate ratings
    newPlayer.ratings = calculateAllRatings(newPlayer);
    newPlayer.positions.primary = getRecommendedPrimaryPosition(newPlayer.ratings) || 'OH';
    newPlayer.isVerified = false;

    return newPlayer;
  }

  // Already in new format - return as-is
  return oldPlayer;
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    POSITIONS,
    SKILLS,
    POSITION_WEIGHTS,
    COVERAGE_GUIDELINES,
    createPlayer,
    calculatePositionRating,
    calculateAllRatings,
    isSkillApplicable,
    getRecommendedPrimaryPosition,
    migrateOldPlayer
  };
}