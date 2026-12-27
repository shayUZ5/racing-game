// The current input state. The rest of the game only reads from here.
const input = { left: false, right: false, gas: false, brake: false };

// Each source keeps its own state, so touch and keyboard don't erase each other.
const keyState = { left: false, right: false, gas: false, brake: false };
const touchState = { left: false, right: false, gas: false, brake: false };

// Which key controls which action.
// These are physical key positions, so they work in any keyboard language.
const KEY_ACTIONS = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'gas',
  KeyW: 'gas',
  ArrowDown: 'brake',
  KeyS: 'brake'
};

// An action is on if the keyboard or a finger is pressing it.
function updateInput() {
  for (const action in input) {
    input[action] = keyState[action] || touchState[action];
  }
}

function releaseAll(state) {
  for (const action in state) {
    state[action] = false;
  }
}

function setKey(event, isPressed) {
  const action = KEY_ACTIONS[event.code];

  if (action !== undefined) {
    keyState[action] = isPressed;
    updateInput();
  }
}

// Recalculate the buttons from all the fingers that are on the screen now.
function handleTouch(event) {
  event.preventDefault(); // stop the browser from scrolling or zooming
  releaseAll(touchState);

  for (const touch of event.touches) {
    // What is under the finger now, even if it slid from another button
    const element = document.elementFromPoint(touch.clientX, touch.clientY);

    if (element !== null && element.dataset.action !== undefined) {
      touchState[element.dataset.action] = true;
    }
  }

  updateInput();
}

// Release everything, so nothing can get stuck when the window loses focus.
function resetInput() {
  releaseAll(keyState);
  releaseAll(touchState);
  updateInput();
}

// Switch to full screen, and keep the screen sideways.
// "await" waits for the browser to finish, without freezing the game meanwhile.
async function enterFullscreen() {
  if (!document.fullscreenEnabled || document.fullscreenElement !== null) {
    return; // not supported here, or already in full screen
  }

  try {
    await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    await screen.orientation.lock('landscape');
  } catch (error) {
    // The browser refused. The game still works, so there is nothing to fix.
  }
}

// Pass the style settings from CONFIG to variables that style.css reads.
function applyPageStyle() {
  const style = document.documentElement.style;

  style.setProperty('--button-size', CONFIG.buttonSize + 'px');
  style.setProperty('--button-gap', CONFIG.buttonGap + 'px');
  style.setProperty('--button-margin', CONFIG.buttonMargin + 'px');
  style.setProperty('--button-font-size', CONFIG.buttonFontSize + 'px');
  style.setProperty('--button-opacity', CONFIG.buttonOpacity);
  style.setProperty('--button-color', CONFIG.buttonColor);
  style.setProperty('--button-text-color', CONFIG.buttonTextColor);

  style.setProperty('--mute-button-size', CONFIG.muteButtonSize + 'px');
  style.setProperty('--mute-button-font-size', CONFIG.muteButtonFontSize + 'px');

  style.setProperty('--rotate-background', CONFIG.rotateBackground);
  style.setProperty('--rotate-color', CONFIG.rotateColor);
  style.setProperty('--rotate-font-size', CONFIG.rotateFontSize + 'px');
}

applyPageStyle();

window.addEventListener('keydown', (event) => setKey(event, true));
window.addEventListener('keyup', (event) => setKey(event, false));
window.addEventListener('blur', resetInput);

// passive: false is required for preventDefault to work on touch events
for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
  window.addEventListener(type, handleTouch, { passive: false });
}

// Browsers allow full screen only after the user did something,
// and for a finger that counts when it is lifted, not when it touches.
window.addEventListener('touchend', enterFullscreen);
