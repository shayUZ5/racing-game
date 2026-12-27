const MUTED_KEY = 'racingGame.muted'; // the name of the preference in localStorage

// The sound chain:
//   mainWave   -> its level \
//                            -> beat -> filter -> volume -> master -> speaker
//   rumbleWave -> its level /    ^
//                                pulseWave moves the beat up and down
//
// The turbo joins the same master:
//   whistle -> whistleVolume -> master
//   noise -> noiseFilter -> airVolume     -> master
//                        -> blowOffVolume -> master
//
// null = not created yet, because browsers block sound until the player does something.
let audioContext = null; // the sound engine of the browser
let engineSound = null;  // the parts of the chain that change while driving

// In a 4 cylinder engine, 2 cylinders fire in every turn of the engine
const FIRINGS_PER_TURN = 2;

// The other waves, as a fraction of the main pitch
const RUMBLE_RATIO = 1 / 2;
const PULSE_RATIO = 1 / 4; // one beat for every 4 firings: a full round of the cylinders

const NOISE_SECONDS = 2; // long enough that the repeat is not noticed

let gear = 0;        // index in CONFIG.gearTopSpeeds (0 = first gear)
let shiftEndTime = 0; // when the current shift ends, on the audioContext clock

let boost = 0;          // turbo pressure, from 0 to 1
let wasOnGas = false;   // the gas in the previous frame, to notice when it is released

let isMuted = loadMuted();

// Read the saved preference. Returns false if there is none.
function loadMuted() {
  try {
    return localStorage.getItem(MUTED_KEY) === 'true'; // storage keeps only text
  } catch (error) {
    return false; // the browser blocks storage
  }
}

function saveMuted() {
  try {
    localStorage.setItem(MUTED_KEY, isMuted);
  } catch (error) {
    // Storage is blocked: the preference lasts only until the page closes
  }
}

// How many times per second a cylinder fires. This is the pitch we hear.
function getFiringFrequency(rpm) {
  return rpm / 60 * FIRINGS_PER_TURN; // 60: from minutes to seconds
}

// The filter opens as the engine works harder: dull at idle, sharp at high rpm.
function getFilterFrequency(rpm) {
  const ratio = (rpm - CONFIG.engineIdleRpm) / (CONFIG.engineMaxRpm - CONFIG.engineIdleRpm);
  return CONFIG.engineFilterIdle +
    (CONFIG.engineFilterMax - CONFIG.engineFilterIdle) * ratio;
}

// Makes a sound wave that already runs. It is heard only once it is connected.
function createWave(type, frequency) {
  const wave = audioContext.createOscillator();
  wave.type = type;
  wave.frequency.value = frequency;
  wave.start();
  return wave;
}

// Makes a part that multiplies the sound by a number.
function createGain(value) {
  const gain = audioContext.createGain();
  gain.gain.value = value;
  return gain;
}

// Makes a part that weakens some of the pitches.
function createFilter(type, frequency) {
  const filter = audioContext.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  return filter;
}

// Makes a "shhh" that already runs: random numbers, played as sound.
function createNoise() {
  const length = audioContext.sampleRate * NOISE_SECONDS;
  const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
  const samples = buffer.getChannelData(0); // the array of numbers inside the buffer

  for (let i = 0; i < samples.length; i++) {
    samples[i] = Math.random() * 2 - 1; // sound values are between -1 and 1
  }

  const noise = audioContext.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true; // start again when the buffer ends
  noise.start();
  return noise;
}

// Build the turbo part of the chain. Everything starts silent.
function createTurboSound(master) {
  const whistle = createWave('sine', CONFIG.whistleMinPitch);
  const whistleVolume = createGain(0);
  const airVolume = createGain(0);
  const blowOffVolume = createGain(0);

  // bandpass keeps only the pitches around noisePitch
  const noiseFilter = createFilter('bandpass', CONFIG.noisePitch);
  noiseFilter.Q.value = CONFIG.noiseSharpness;

  whistle.connect(whistleVolume).connect(master);
  createNoise().connect(noiseFilter);
  noiseFilter.connect(airVolume).connect(master);
  noiseFilter.connect(blowOffVolume).connect(master);

  return { whistle, whistleVolume, airVolume, blowOffVolume };
}

// Build the chain that is drawn at the top of this file.
function createEngineSound() {
  const pitch = getFiringFrequency(CONFIG.engineIdleRpm);
  const mainWave = createWave(CONFIG.engineWave, pitch);
  const rumbleWave = createWave(CONFIG.engineWave, pitch * RUMBLE_RATIO);
  const pulseWave = createWave('sine', pitch * PULSE_RATIO);

  const beat = createGain(1);
  const filter = createFilter('lowpass', getFilterFrequency(CONFIG.engineIdleRpm));
  const volume = createGain(CONFIG.engineVolume);
  const master = createGain(0); // silent until the first update

  // connect returns the part it connected to, so the calls can be chained
  mainWave.connect(createGain(CONFIG.engineMainLevel)).connect(beat);
  rumbleWave.connect(createGain(CONFIG.engineRumbleLevel)).connect(beat);
  beat.connect(filter).connect(volume).connect(master);
  master.connect(audioContext.destination); // the speaker

  // This one is not heard. It is added to the number that "beat" multiplies by.
  pulseWave.connect(createGain(CONFIG.enginePulseDepth)).connect(beat.gain);

  const turbo = createTurboSound(master);

  engineSound = { mainWave, rumbleWave, pulseWave, filter, volume, master, turbo };
}

// Let the sound run. The browser may refuse until the player does something.
async function resumeAudio() {
  try {
    await audioContext.resume();
  } catch (error) {
    // Refused. The next touch or key will try again.
  }
}

// Called on every touch, click or key, because the browser may stop the sound
// at any time (a phone call, for example).
function startAudio() {
  if (audioContext === null) {
    audioContext = new AudioContext();
    createEngineSound();
  }
  if (audioContext.state !== 'running') {
    resumeAudio();
  }
}

// Choose the gear for the current speed.
// Shifting down happens at a lower speed than shifting up. Otherwise the gear
// would jump back and forth when the speed stays near the limit.
function updateGear() {
  const topSpeeds = CONFIG.gearTopSpeeds;
  const oldGear = gear;

  while (gear < topSpeeds.length - 1 && car.speed >= topSpeeds[gear]) {
    gear++;
  }
  while (gear > 0 && car.speed < topSpeeds[gear - 1] * CONFIG.gearDownRatio) {
    gear--;
  }

  if (gear !== oldGear) {
    shiftEndTime = audioContext.currentTime + CONFIG.shiftDuration;
  }
}

// Engine turns per minute, by the speed and the gear.
function getRpm() {
  const rpm = CONFIG.engineMaxRpm * car.speed / CONFIG.gearTopSpeeds[gear];
  return Math.max(CONFIG.engineIdleRpm, rpm); // the engine never stops
}

function getEngineVolume() {
  if (audioContext.currentTime < shiftEndTime) {
    return CONFIG.engineVolume * CONFIG.shiftVolume;
  }
  return CONFIG.engineVolume;
}

// Slide to a new value: a sudden jump makes a click.
function slideTo(param, value) {
  param.setTargetAtTime(value, audioContext.currentTime, CONFIG.engineSmoothing);
}

// Play the "pssst" once, with an envelope: a fast rise and then a slow fade.
function playBlowOff() {
  const gain = engineSound.turbo.blowOffVolume.gain;
  const now = audioContext.currentTime;
  const peakTime = now + CONFIG.blowOffAttack;

  gain.cancelScheduledValues(now);
  gain.setValueAtTime(0, now);
  gain.linearRampToValueAtTime(CONFIG.blowOffVolume, peakTime);
  // The last number is the speed of the fade. After 5 times that, almost nothing is left
  gain.setTargetAtTime(0, peakTime, CONFIG.blowOffFade / 5);
}

// Advance the turbo by dt seconds.
function updateTurbo(dt) {
  const isOnGas = input.gas && !input.brake; // the brake wins, as in physics.js

  if (wasOnGas && !isOnGas &&
      car.speed >= CONFIG.blowOffMinSpeed && boost >= CONFIG.blowOffMinBoost) {
    playBlowOff();
  }
  wasOnGas = isOnGas;

  const change = isOnGas ? dt / CONFIG.boostBuildTime : -dt / CONFIG.boostReleaseTime;
  boost = Math.max(0, Math.min(boost + change, 1));

  const turbo = engineSound.turbo;
  const pitch = CONFIG.whistleMinPitch +
    (CONFIG.whistleMaxPitch - CONFIG.whistleMinPitch) * boost;

  slideTo(turbo.whistle.frequency, pitch);
  slideTo(turbo.whistleVolume.gain, CONFIG.whistleVolume * boost);
  slideTo(turbo.airVolume.gain, CONFIG.airVolume * boost);
}

// Match the sound to the car. Called once per frame.
function updateEngineSound(isPaused, dt) {
  if (audioContext === null) {
    return;
  }

  updateGear();

  const rpm = getRpm();
  const pitch = getFiringFrequency(rpm);

  slideTo(engineSound.mainWave.frequency, pitch);
  slideTo(engineSound.rumbleWave.frequency, pitch * RUMBLE_RATIO);
  slideTo(engineSound.pulseWave.frequency, pitch * PULSE_RATIO);
  slideTo(engineSound.filter.frequency, getFilterFrequency(rpm));
  slideTo(engineSound.volume.gain, getEngineVolume());
  slideTo(engineSound.master.gain, isMuted || isPaused ? 0 : 1);

  updateTurbo(dt);
}

const muteButton = document.querySelector('.mute-button');

function showMuteState() {
  muteButton.textContent = isMuted ? '🔇' : '🔊';
}

function toggleMute() {
  isMuted = !isMuted;
  saveMuted();
  showMuteState();
}

// No sound while the player is in another tab or app.
function handleVisibility() {
  if (audioContext === null) {
    return;
  }

  if (document.hidden) {
    audioContext.suspend();
  } else {
    resumeAudio();
  }
}

showMuteState();

// "pointerdown" works for both a finger and a mouse. A regular "click" never
// arrives from a finger, because input.js cancels it with preventDefault.
muteButton.addEventListener('pointerdown', toggleMute);

// For a finger, browsers allow sound only when it is lifted
for (const type of ['touchend', 'mousedown', 'keydown']) {
  window.addEventListener(type, startAudio);
}

document.addEventListener('visibilitychange', handleVisibility);
