// All tunable numbers and colors live here.
const CONFIG = {
  // Sky and grass
  skyColorTop: '#3f9be8',
  skyColorBottom: '#cfeeff', // at the horizon
  grassColorLight: '#55a845',
  grassColorDark: '#4a9a3d',
  grassSegmentsPerStripe: 4, // how many segments before the color changes

  // Clouds
  cloudCount: 8,          // all around us; about half are visible at once
  cloudPanorama: 2,       // screen widths that pass in a full 360 degree turn
  cloudColor: 'rgba(255, 255, 255, 0.85)', // the last number is the opacity
  cloudTop: 0.45,         // the highest cloud (0 = top of the screen, 1 = horizon)
  cloudBottom: 0.8,       // the lowest cloud
  cloudSize: 0.2,         // the smallest cloud, as a fraction of the screen height
  cloudSizeExtra: 0.12,   // some clouds are up to this much bigger
  // The circles that make a cloud, from left to right, relative to its size
  cloudPuffs: [
    { x: -0.55, radius: 0.22 },
    { x: -0.2, radius: 0.35 },
    { x: 0.2, radius: 0.28 },
    { x: 0.52, radius: 0.18 }
  ],

  // Horizon height as a fraction of the screen (0 = top, 1 = bottom)
  horizon: 0.5,

  // Road (distances in meters)
  roadWidth: 8,
  curbWidth: 0.6,         // the striped edge on each side
  segmentLength: 3,
  segmentsPerStripe: 2,   // how many segments before the color changes
  drawDistance: 500,      // how far ahead the road is drawn

  roadColorLight: '#74747a',
  roadColorDark: '#65656b',
  curbColorLight: '#f2f2f2',
  curbColorDark: '#c8453f',

  // Start line (one segment long)
  startLineColumns: 8,    // squares across the road
  startLineRows: 2,       // squares along the road
  startLineColorLight: '#ffffff',
  startLineColorDark: '#111111',

  // Trees (sizes in meters)
  treeSpacing: 4,         // segments between trees; 712 (one lap) should divide by it
  treeOffset: 14,         // from the road center; keep it above maxOffset
  treeOffsetExtra: 8,     // some trees stand up to this much farther
  treeHeight: 5,          // the shortest tree
  treeHeightExtra: 4,     // some trees are up to this much taller
  treeTrunkHeight: 1.2,
  treeTrunkWidth: 0.5,
  treeTopWidth: 3.6,      // the widest part of the leaves
  treeLowerTop: 0.7,      // where the lower leaves end (0 = trunk, 1 = tree top)
  treeUpperBottom: 0.35,  // where the upper leaves start
  treeUpperWidth: 0.75,   // upper leaves, as a fraction of treeTopWidth
  treeTrunkColor: '#6b4423',
  treeColorDark: '#1f6b2a',  // lower leaves
  treeColorLight: '#2a8238', // upper leaves

  // Camera
  cameraHeight: 1.2,      // meters above the road
  focalLength: 1,         // zoom, as a fraction of the screen height
  nearDistance: 0.5,      // nothing closer than this is drawn (meters)

  // Car physics
  maxSpeed: 55,           // meters per second (55 m/s = 198 km/h)
  enginePower: 10,        // speed gained every second on gas
  brakePower: 25,         // speed lost every second on brake
  friction: 5,            // speed lost every second with no pedal

  // Steering: meters to the side for every meter forward
  steeringSlow: 0.35,     // near zero speed
  steeringFast: 0.12,     // at maxSpeed

  // How hard a turn pushes the car outward (0 = not at all)
  centrifugalForce: 0.2,

  // Grass
  grassMaxSpeed: 15,      // meters per second (15 m/s = 54 km/h)
  grassDrag: 20,          // speed lost every second when above grassMaxSpeed
  maxOffset: 12,          // farthest the car can get from the road center (meters)

  // Hood (sizes as a fraction of the screen)
  hoodHeight: 0.2,        // at its highest point, the middle
  hoodSideHeight: 0.08,   // at the edges of the screen
  hoodColor: '#1f4e9e',
  hoodStripeColor: '#ffffff',
  hoodStripeTop: 0.03,    // half width of the stripe at the far end
  hoodStripeBottom: 0.06, // half width of the stripe at the near end

  // Steering wheel
  wheelRadius: 0.22,      // as a fraction of the screen height
  wheelButtonGap: 12,     // pixels kept free next to the buttons
  wheelMaxAngle: 90,      // degrees to each side
  wheelTurnSpeed: 360,    // degrees per second
  wheelColor: '#1a1a1a',
  wheelMarkColor: '#d03030', // the mark at the top of the wheel

  // Wheel proportions, as a fraction of the wheel radius
  wheelCenterHeight: 0.8, // center above the bottom of the screen
  wheelRimWidth: 0.16,
  wheelSpokeWidth: 0.14,
  wheelHubRadius: 0.25,
  wheelMarkSize: 0.12,    // half the angle of the mark, in radians

  // Speedometer
  gaugeSize: 0.6,         // gauge radius, as a fraction of the wheel radius
  gaugeWheelGap: 8,       // pixels between the wheel and the gauge
  gaugeBottomMargin: 8,   // pixels from the bottom of the screen

  // Gauge details, in pixels for a gauge with this radius.
  // The whole gauge is then scaled to its real size.
  gaugeRadius: 55,
  gaugeMaxKmh: 200,       // the last tick
  gaugeTickStep: 20,      // km/h between ticks
  gaugeMaxAngle: 120,     // degrees from straight up, to each side
  gaugeFaceColor: 'rgba(0, 0, 0, 0.6)', // the last number is the opacity
  gaugeRimColor: '#ffffff',
  gaugeRimWidth: 3,
  gaugeTickColor: '#ffffff',
  gaugeTickLength: 8,
  gaugeTickWidth: 2,
  gaugeNeedleColor: '#d03030',
  gaugeNeedleLength: 40,
  gaugeNeedleWidth: 3,
  gaugeHubRadius: 5,      // the small circle that holds the needle
  gaugeTextColor: '#ffffff',
  gaugeNumberFont: 'bold 24px sans-serif',
  gaugeNumberY: 30,       // below the gauge center
  gaugeUnitFont: '13px sans-serif',
  gaugeUnitY: 44,         // below the gauge center

  // Lap times (Y = pixels from the top)
  lapColor: '#ffffff',
  lapOutlineColor: '#1d3f66', // keeps the text readable over clouds
  lapOutlineWidth: 4,     // pixels
  lapCurrentFont: 'bold 28px sans-serif',
  lapCurrentY: 40,
  lapSmallFont: '16px sans-serif',
  lapLastY: 64,
  lapBestY: 86,

  // Longest time step allowed per frame, in seconds
  maxDeltaTime: 0.1,

  // Touch buttons (sizes in pixels)
  buttonSize: 72,
  buttonGap: 12,          // between two neighboring buttons
  buttonMargin: 20,       // from the edges of the screen
  buttonFontSize: 22,
  buttonOpacity: 0.5,     // 0 = invisible, 1 = solid
  buttonColor: '#000000',
  buttonTextColor: '#ffffff',

  // Mute button (sizes in pixels)
  muteButtonSize: 48,
  muteButtonFontSize: 24,

  // Engine sound
  engineWave: 'sawtooth',   // or 'sine', 'triangle', 'square'
  engineIdleRpm: 1000,      // engine turns per minute when standing
  engineMaxRpm: 6500,       // at the top speed of each gear
  engineVolume: 0.16,      // 0 = silent, 1 = full
  engineSmoothing: 0.05,    // seconds; higher = slower response to changes

  // Boxer character
  engineMainLevel: 0.6,     // the main wave
  engineRumbleLevel: 0.6,   // the deep wave, at half the pitch
  enginePulseDepth: 0.4,    // the uneven beat (0 = smooth, 1 = very rough)
  engineFilterIdle: 600,    // sounds above this pitch are weakened, at idle
  engineFilterMax: 2400,    // the same, at engineMaxRpm; higher = sharper sound

  // Gears: they change only the sound, not the driving.
  // The top speed of each gear, in meters per second. The last one is above
  // maxSpeed, so the engine does not scream all the time at full speed.
  gearTopSpeeds: [12, 22, 33, 44, 60],
  gearDownRatio: 0.85,      // shift down below this part of the lower gear's top speed
  shiftDuration: 0.12,      // seconds of lower volume in each shift
  shiftVolume: 0.3,         // the volume during a shift, as a fraction of engineVolume

  // Turbo. The boost (pressure) goes from 0 to 1 while the gas is pressed.
  boostBuildTime: 1.5,      // seconds from 0 to 1
  boostReleaseTime: 0.2,    // seconds from 1 to 0
  whistleMinPitch: 2500,    // sound waves per second, with no boost
  whistleMaxPitch: 6000,    // at full boost
  whistleVolume: 0.015,     // at full boost
  airVolume: 0.03,          // the soft air noise behind the whistle, at full boost

  // Blow-off: the "pssst" when the gas is released
  blowOffMinSpeed: 22,      // meters per second (22 m/s = 79 km/h)
  blowOffMinBoost: 0.5,     // no sound after a short tap on the gas
  blowOffVolume: 0.35,
  blowOffAttack: 0.01,      // seconds until it is loudest
  blowOffFade: 0.4,         // seconds until it is gone
  noisePitch: 3500,         // the middle of the range that is heard; also for the air
  noiseSharpness: 0.8,      // higher = a narrower range, closer to a whistle

  // "Rotate the device" message
  rotateBackground: '#1f4e9e',
  rotateColor: '#ffffff',
  rotateFontSize: 32      // pixels
};
