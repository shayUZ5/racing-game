const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d'); // the object we draw with

let lastTime = null; // time of the previous frame, in milliseconds

// Match the canvas size to the window size.
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  measureButtons();
}

// The same test that style.css uses to show the "rotate the device" message.
function isPortrait() {
  return window.matchMedia('(orientation: portrait)').matches;
}

// Advance the game by dt seconds.
function update(dt) {
  updateLapTime(dt); // before the car, so a lap that ends now includes this frame
  updateCar(dt);
  updateWheel(dt);
}

function render() {
  drawBackground(ctx, canvas.width, canvas.height);
  drawClouds(ctx, canvas.width, canvas.height, getHeading(car.z));
  drawRoad(ctx, canvas.width, canvas.height, car.x, car.z); // the camera sits in the car

  // Layers: each one covers what was drawn before it
  drawHood(ctx, canvas.width, canvas.height);
  drawWheel(ctx, canvas.width, canvas.height);
  drawSpeed(ctx, canvas.width, canvas.height, car.speed);
  drawLapTimes(ctx, canvas.width);
}

// The game loop: update, draw, ask for the next frame.
function gameLoop(time) {
  if (lastTime === null) {
    lastTime = time; // first frame: no previous time to compare with
  }

  const realDt = (time - lastTime) / 1000; // milliseconds to seconds
  lastTime = time;

  const isPaused = isPortrait(); // the game waits while the message is shown

  const dt = isPaused ? 0 : Math.min(realDt, CONFIG.maxDeltaTime);

  if (!isPaused) {
    update(dt);
  }

  updateEngineSound(isPaused, dt);// also when paused, to silence the engine
  render();

  requestAnimationFrame(gameLoop);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
requestAnimationFrame(gameLoop);
