const BEST_LAP_KEY = 'racingGame.bestLap'; // the name of the record in localStorage

// Lap times, in seconds. null = no time yet.
const lap = {
  current: 0,
  last: null,
  best: loadBestLap()
};

// Read the saved record. Returns null if there is none.
function loadBestLap() {
  try {
    const seconds = Number(localStorage.getItem(BEST_LAP_KEY));
    return seconds > 0 ? seconds : null;
  } catch (error) {
    return null; // the browser blocks storage: play without a saved record
  }
}

function saveBestLap(seconds) {
  try {
    localStorage.setItem(BEST_LAP_KEY, seconds);
  } catch (error) {
    // Storage is blocked: the record lasts only until the page closes
  }
}

// Advance the clock. It starts when the car moves for the first time.
function updateLapTime(dt) {
  if (car.speed > 0 || lap.current > 0) {
    lap.current += dt;
  }
}

// Called when the car crosses the finish line.
// extraTime = seconds since the exact crossing; they belong to the next lap.
function finishLap(extraTime) {
  lap.last = lap.current - extraTime;
  lap.current = extraTime;

  if (lap.best === null || lap.last < lap.best) {
    lap.best = lap.last;
    saveBestLap(lap.best);
  }
}
