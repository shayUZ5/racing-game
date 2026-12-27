const MPS_TO_KMH = 3.6; // 1 meter per second = 3.6 km/h

let wheelAngle = 0; // degrees (negative = left, positive = right)

// Turn the wheel gradually toward where the player is steering.
function updateWheel(dt) {
  let target = 0; // back to the center when nothing (or both) is pressed

  if (input.left) {
    target -= CONFIG.wheelMaxAngle;
  }
  if (input.right) {
    target += CONFIG.wheelMaxAngle;
  }

  // Move toward the target, but no more than one step per frame
  const step = CONFIG.wheelTurnSpeed * dt;
  wheelAngle += Math.max(-step, Math.min(target - wheelAngle, step));
}

// Draws the front of the car along the bottom of the screen.
function drawHood(ctx, width, height) {
  const sideY = height * (1 - CONFIG.hoodSideHeight);
  const topY = height * (1 - CONFIG.hoodHeight);
  const centerX = width / 2;

  ctx.save();

  // The body: straight sides and a curved top
  ctx.fillStyle = CONFIG.hoodColor;
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, sideY);
  // The curve only gets halfway to its control point, so aim twice as high
  ctx.quadraticCurveTo(centerX, 2 * topY - sideY, width, sideY);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // From here on, draw only inside the body
  ctx.clip();

  // The stripe: narrow at the far end, wide at the near end
  ctx.fillStyle = CONFIG.hoodStripeColor;
  ctx.beginPath();
  ctx.moveTo(centerX - width * CONFIG.hoodStripeBottom, height);
  ctx.lineTo(centerX - width * CONFIG.hoodStripeTop, topY);
  ctx.lineTo(centerX + width * CONFIG.hoodStripeTop, topY);
  ctx.lineTo(centerX + width * CONFIG.hoodStripeBottom, height);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

let buttonsWidth = 0; // pixels from the edge of the screen to the end of the buttons

// Measure the buttons on the page, because the camera may push them inward.
// The sides can be different, so keep the wider one.
function measureButtons() {
  const left = document.querySelector('.buttons-left').getBoundingClientRect();
  const right = document.querySelector('.buttons-right').getBoundingClientRect();

  buttonsWidth = Math.max(left.right, window.innerWidth - right.left);
}

// The wheel radius in pixels: by screen height, but small enough
// for the wheel and the gauge to fit between the center and the buttons.
function getWheelRadius(width, height) {
  const freeSpace = width / 2 - buttonsWidth - CONFIG.wheelButtonGap - CONFIG.gaugeWheelGap;

  // The space holds one wheel radius and a whole gauge (two gauge radii)
  const largestRadius = freeSpace / (1 + 2 * CONFIG.gaugeSize);

  return Math.max(0, Math.min(height * CONFIG.wheelRadius, largestRadius));
}

// Draws the steering wheel at the bottom center, turned by wheelAngle.
function drawWheel(ctx, width, height) {
  const outerRadius = getWheelRadius(width, height);
  const rimWidth = outerRadius * CONFIG.wheelRimWidth;
  const rimRadius = outerRadius - rimWidth / 2; // the middle of the rim line
  const top = -Math.PI / 2; // canvas angles start at the right, so this is up

  ctx.save();

  // Move the origin to the wheel center and turn the axes.
  // Everything below is drawn as if the wheel is straight, around (0, 0).
  ctx.translate(width / 2, height - outerRadius * CONFIG.wheelCenterHeight);
  ctx.rotate(wheelAngle * Math.PI / 180); // degrees to radians

  ctx.strokeStyle = CONFIG.wheelColor;
  ctx.fillStyle = CONFIG.wheelColor;

  // Spokes: left, right and down
  ctx.lineWidth = outerRadius * CONFIG.wheelSpokeWidth;
  ctx.beginPath();
  ctx.moveTo(-rimRadius, 0);
  ctx.lineTo(rimRadius, 0);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, rimRadius);
  ctx.stroke();

  // Hub
  ctx.beginPath();
  ctx.arc(0, 0, outerRadius * CONFIG.wheelHubRadius, 0, 2 * Math.PI);
  ctx.fill();

  // Rim
  ctx.lineWidth = rimWidth;
  ctx.beginPath();
  ctx.arc(0, 0, rimRadius, 0, 2 * Math.PI);
  ctx.stroke();

  // Mark at the top, so the turning is easy to see
  ctx.strokeStyle = CONFIG.wheelMarkColor;
  ctx.beginPath();
  ctx.arc(0, 0, rimRadius, top - CONFIG.wheelMarkSize, top + CONFIG.wheelMarkSize);
  ctx.stroke();

  ctx.restore(); // the axes go back to normal
}

// Where a speed sits on the gauge, in radians from straight up.
// 0 km/h is at the left end, and gaugeMaxKmh is at the right end.
function getGaugeAngle(kmh) {
  const ratio = Math.min(kmh / CONFIG.gaugeMaxKmh, 1); // never past the last tick
  const degrees = (2 * ratio - 1) * CONFIG.gaugeMaxAngle;

  return degrees * Math.PI / 180;
}

// Draws a line on the gauge that points at the given speed.
// from, to = distances from the gauge center, in pixels.
function drawGaugeLine(ctx, kmh, from, to) {
  ctx.save();
  ctx.rotate(getGaugeAngle(kmh));
  ctx.beginPath();
  ctx.moveTo(0, -from); // minus is up
  ctx.lineTo(0, -to);
  ctx.stroke();
  ctx.restore(); // each line starts again from straight axes
}

// Draws the speedometer to the right of the steering wheel.
function drawSpeed(ctx, width, height, speed) {
  const kmh = speed * MPS_TO_KMH;
  const radius = CONFIG.gaugeRadius; // the size we draw in, before scaling
  const wheelRadius = getWheelRadius(width, height);
  const screenRadius = wheelRadius * CONFIG.gaugeSize; // the real size on screen

  ctx.save();
  ctx.translate(
    width / 2 + wheelRadius + CONFIG.gaugeWheelGap + screenRadius,
    height - CONFIG.gaugeBottomMargin - screenRadius
  );
  // From here on, every length is multiplied by this number
  ctx.scale(screenRadius / radius, screenRadius / radius);

  // Face and rim
  ctx.fillStyle = CONFIG.gaugeFaceColor;
  ctx.strokeStyle = CONFIG.gaugeRimColor;
  ctx.lineWidth = CONFIG.gaugeRimWidth;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, 2 * Math.PI);
  ctx.fill();
  ctx.stroke();

  // Ticks
  ctx.strokeStyle = CONFIG.gaugeTickColor;
  ctx.lineWidth = CONFIG.gaugeTickWidth;
  for (let tick = 0; tick <= CONFIG.gaugeMaxKmh; tick += CONFIG.gaugeTickStep) {
    drawGaugeLine(ctx, tick, radius - CONFIG.gaugeTickLength, radius);
  }

  // Number and unit
  ctx.fillStyle = CONFIG.gaugeTextColor;
  ctx.textAlign = 'center';
  ctx.direction = 'rtl';
  ctx.font = CONFIG.gaugeNumberFont;
  ctx.fillText(Math.round(kmh), 0, CONFIG.gaugeNumberY);
  ctx.font = CONFIG.gaugeUnitFont;
  ctx.fillText('קמ"ש', 0, CONFIG.gaugeUnitY);

  // Needle, and the hub that covers its end
  ctx.strokeStyle = CONFIG.gaugeNeedleColor;
  ctx.lineWidth = CONFIG.gaugeNeedleWidth;
  drawGaugeLine(ctx, kmh, 0, CONFIG.gaugeNeedleLength);
  ctx.fillStyle = CONFIG.gaugeNeedleColor;
  ctx.beginPath();
  ctx.arc(0, 0, CONFIG.gaugeHubRadius, 0, 2 * Math.PI);
  ctx.fill();

  ctx.restore();
}

// Turns seconds into text: 71.5 becomes "1:11.50".
function formatTime(seconds) {
  if (seconds === null) {
    return '-';
  }

  const hundredths = Math.floor(seconds * 100);
  const minutesPart = Math.floor(hundredths / 6000);
  const secondsPart = Math.floor(hundredths / 100) % 60;
  const hundredthsPart = hundredths % 100;

  return minutesPart + ':' +
    String(secondsPart).padStart(2, '0') + '.' +
    String(hundredthsPart).padStart(2, '0');
}

// Draws text with an outline around the letters.
function drawOutlinedText(ctx, text, x, y) {
  ctx.strokeText(text, x, y); // the outline first, so the letters cover its inner half
  ctx.fillText(text, x, y);
}

// Draws the lap times at the top center.
function drawLapTimes(ctx, width) {
  ctx.save();
  ctx.fillStyle = CONFIG.lapColor;
  ctx.strokeStyle = CONFIG.lapOutlineColor;
  ctx.lineWidth = CONFIG.lapOutlineWidth;
  ctx.lineJoin = 'round'; // no spikes at sharp corners of letters
  ctx.textAlign = 'center';
  ctx.direction = 'rtl';

  ctx.font = CONFIG.lapCurrentFont;
  drawOutlinedText(ctx, formatTime(lap.current), width / 2, CONFIG.lapCurrentY);

  ctx.font = CONFIG.lapSmallFont;
  drawOutlinedText(ctx, 'אחרונה ' + formatTime(lap.last), width / 2, CONFIG.lapLastY);
  drawOutlinedText(ctx, 'שיא ' + formatTime(lap.best), width / 2, CONFIG.lapBestY);
  ctx.restore();
}
