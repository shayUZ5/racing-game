// The state of the car.
const car = {
  x: 0,     // meters from the road center (negative = left, positive = right)
  z: 0,     // position along the road, in meters
  speed: 0  // meters per second
};

// The curb still counts as road. The grass starts after it.
function isOnGrass() {
  return Math.abs(car.x) > CONFIG.roadWidth / 2 + CONFIG.curbWidth;
}

function updateSpeed(dt) {
  let acceleration; // change of speed, in meters per second per second

  if (input.brake) {
    acceleration = -CONFIG.brakePower; // the brake wins over the gas
  } else if (input.gas) {
    acceleration = CONFIG.enginePower;
  } else {
    acceleration = -CONFIG.friction;
  }

  let speedLimit = CONFIG.maxSpeed;

  if (isOnGrass()) {
    // The limit drops gradually, until it reaches the grass maximum
    speedLimit = Math.max(CONFIG.grassMaxSpeed, car.speed - CONFIG.grassDrag * dt);
  }

  // Keep the speed between 0 and the limit
  car.speed = Math.max(0, Math.min(car.speed + acceleration * dt, speedLimit));
}

function updateSteering(dt) {
  let direction = 0; // -1 = left, 1 = right, 0 = straight or both pressed

  if (input.left) {
    direction -= 1;
  }
  if (input.right) {
    direction += 1;
  }

  // The faster the car, the weaker the steering
  const speedRatio = car.speed / CONFIG.maxSpeed; // 0 = standing, 1 = top speed
  const steering = CONFIG.steeringSlow +
    (CONFIG.steeringFast - CONFIG.steeringSlow) * speedRatio;

  car.x += direction * steering * car.speed * dt;
}

// A turn pushes the car to its outer side: a right turn pushes left.
// The push grows with the speed squared: twice the speed, four times the push.
function applyCentrifugalForce(dt) {
  car.x -= getCurve(car.z) * car.speed * car.speed * CONFIG.centrifugalForce * dt;
}

// Don't let the car lose the road completely.
function limitOffset() {
  car.x = Math.max(-CONFIG.maxOffset, Math.min(car.x, CONFIG.maxOffset));
}

// Advance the car by dt seconds.
function updateCar(dt) {
  updateSpeed(dt);
  updateSteering(dt);
  applyCentrifugalForce(dt);
  limitOffset();
  car.z += car.speed * dt;

  if (car.z >= trackLength) {
    car.z %= trackLength; // after a full lap, back to the start
    finishLap(car.z / car.speed);
  }
}
