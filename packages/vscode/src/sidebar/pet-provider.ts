import * as vscode from 'vscode';

/**
 * ASCII Pet — a standalone webview component.
 *
 * Drop-in ready: register the view in package.json, wire one line
 * in extension.ts, done. No dependencies on aidev core or tools.
 *
 * The pet walks back and forth at the bottom of whatever panel
 * it lives in. It has moods: walking, sitting, sleeping, zoomies.
 */
export class AsciiPetProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'aidev.petView';

  constructor(_context: vscode.ExtensionContext) {}

  resolveWebviewView(
    webviewView: vscode.WebviewView,
    _ctx: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken,
  ): void {
    webviewView.webview.options = { enableScripts: true };
    webviewView.webview.html = this._getHtml();
  }

  private _getHtml(): string {
    return /*html*/ `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    background: var(--vscode-sideBar-background, #1e1e1e);
    overflow: hidden;
    height: 100vh;
    position: relative;
    user-select: none;
  }

  #ground {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: var(--vscode-panel-border, rgba(128,128,128,0.2));
  }

  #pet {
    position: absolute;
    bottom: 2px;
    font-family: var(--vscode-editor-font-family, 'Courier New', monospace);
    font-size: 10px;
    line-height: 1.15;
    color: var(--vscode-sideBar-foreground, #ccc);
    white-space: pre;
    cursor: pointer;
    transition: none;
  }

  #mood {
    position: absolute;
    top: 4px;
    right: 6px;
    font-size: 9px;
    color: var(--vscode-descriptionForeground, rgba(128,128,128,0.6));
    font-family: var(--vscode-font-family, sans-serif);
  }

  #thought {
    position: absolute;
    bottom: 58px;
    font-size: 9px;
    color: var(--vscode-descriptionForeground, rgba(128,128,128,0.5));
    font-family: var(--vscode-font-family, sans-serif);
    white-space: nowrap;
    opacity: 0;
    transition: opacity 0.3s;
    pointer-events: none;
  }
  #thought.show { opacity: 1; }
</style>
</head>
<body>
  <div id="mood"></div>
  <div id="thought"></div>
  <div id="pet"></div>
  <div id="ground"></div>

<script>
const pet = document.getElementById('pet');
const moodEl = document.getElementById('mood');
const thoughtEl = document.getElementById('thought');

// ── Sprites ──
const sprites = {
  walkR: [
    ' /\\_/\\\\\n( o.o )\n > ^ < ',
    ' /\\_/\\\\\n( o.o )\n  > ^< ',
  ],
  walkL: [
    ' /\\_/\\\\\n( o.o )\n > ^ < ',
    ' /\\_/\\\\\n( o.o )\n >^ <  ',
  ],
  sit: [
    ' /\\_/\\\\\n( -.- )\n />~<\\\\',
  ],
  sleep: [
    ' /\\_/\\\\\n( -.-) z\n />~<\\\\  ',
    ' /\\_/\\\\\n( -.-)zZ\n />~<\\\\   ',
    ' /\\_/\\\\\n( -.-)zZz\n />~<\\\\    ',
  ],
  zoomR: [
    '~ /\\_/\\\\\n~( o.o )\n   > ^ <',
  ],
  zoomL: [
    '/\\_/\\\\ ~\n( o.o )~\n > ^ <  ',
  ],
  pet: [
    ' /\\_/\\\\\n( ^.^ )\n />~<\\\\',
  ],
  startled: [
    ' /\\_/!\\\\\n( O.O )\n /> < \\\\',
  ],
};

const thoughts = [
  'mice?', 'bugs...', '...', 'lint??', 'git push',
  'npm i', '*yawn*', 'review?', 'merge plz',
  'LGTM', ':3', 'types...', 'hmm', '404',
  'sudo nap', 'keyboard warm', '0 errors!',
];

// ── State ──
let x = 30;
let dir = 1; // 1=right, -1=left
let state = 'walk';
let frame = 0;
let tick = 0;
let stateTimer = 0;
let petTimer = 0;
let speed = 1.2;

function panelWidth() { return document.body.clientWidth; }
function petWidth() { return 62; } // approx px width of sprite at 10px font

function setState(newState, duration) {
  state = newState;
  stateTimer = duration || 0;
  frame = 0;
  tick = 0;
  updateMood();
}

function updateMood() {
  const moods = {
    walk: '🐾',
    sit: '😌',
    sleep: '💤',
    zoom: '⚡',
    pet: '❤️',
    startled: '❗',
  };
  moodEl.textContent = moods[state] || '';
}

function showThought() {
  const t = thoughts[Math.floor(Math.random() * thoughts.length)];
  thoughtEl.textContent = t;
  thoughtEl.style.left = Math.max(2, x - 5) + 'px';
  thoughtEl.classList.add('show');
  setTimeout(() => thoughtEl.classList.remove('show'), 2000);
}

function pickNextState() {
  const roll = Math.random();
  if (roll < 0.45) {
    dir = Math.random() < 0.5 ? 1 : -1;
    speed = 0.8 + Math.random() * 0.8;
    setState('walk', 80 + Math.floor(Math.random() * 120));
  } else if (roll < 0.7) {
    setState('sit', 60 + Math.floor(Math.random() * 100));
    if (Math.random() < 0.4) showThought();
  } else if (roll < 0.85) {
    setState('sleep', 120 + Math.floor(Math.random() * 180));
  } else {
    dir = Math.random() < 0.5 ? 1 : -1;
    speed = 3;
    setState('zoom', 25 + Math.floor(Math.random() * 30));
  }
}

function update() {
  tick++;
  stateTimer--;

  if (stateTimer <= 0 && state !== 'pet' && state !== 'startled') {
    pickNextState();
  }

  // Movement
  if (state === 'walk' || state === 'zoom') {
    x += dir * speed;

    // Bounce off edges
    const maxX = panelWidth() - petWidth();
    if (x >= maxX) { x = maxX; dir = -1; }
    if (x <= 2) { x = 2; dir = 1; }
  }

  // Pick sprite
  let spriteSet;
  if (state === 'walk') spriteSet = dir > 0 ? sprites.walkR : sprites.walkL;
  else if (state === 'zoom') spriteSet = dir > 0 ? sprites.zoomR : sprites.zoomL;
  else if (state === 'sit') spriteSet = sprites.sit;
  else if (state === 'sleep') spriteSet = sprites.sleep;
  else if (state === 'pet') spriteSet = sprites.pet;
  else if (state === 'startled') spriteSet = sprites.startled;
  else spriteSet = sprites.sit;

  // Animate frame
  if (tick % 8 === 0) frame = (frame + 1) % spriteSet.length;
  frame = Math.min(frame, spriteSet.length - 1);

  pet.textContent = spriteSet[frame];
  pet.style.left = x + 'px';
}

// ── Click to pet ──
pet.addEventListener('click', () => {
  if (state === 'sleep') {
    setState('startled', 15);
  } else {
    setState('pet', 25);
  }
  petTimer = 0;
});

// ── Game loop (10 fps) ──
pickNextState();
setInterval(update, 100);
</script>
</body>
</html>`;
  }
}
