// FocusGuard AI — Face Detection & Focus Tracking
// Uses MediaPipe Face Mesh for real-time face/eye tracking

const socket = io();
socket.emit('register', 'laptop');

// --- State ---
const state = {
  status: 'initializing', // focused, distracted, away, stranger
  focusScore: 0,
  focusTime: 0,
  distractedTime: 0,
  awayTime: 0,
  sessionStart: Date.now(),
  lastFaceTime: Date.now(),
  lastFocusedTime: Date.now(),
  distractionCount: 0,
  awayDuration: 0,
  distractionDuration: 0,
  knownFaceDescriptor: null, // Will store the first detected face as "owner"
  ownerRegistered: false,
  frameCount: 0,
};

// --- DOM refs ---
const video = document.getElementById('video');
const overlay = document.getElementById('overlay');
const ctx = overlay.getContext('2d');
const statusBadge = document.getElementById('statusBadge');
const recBadge = document.getElementById('recBadge');
const focusScoreEl = document.getElementById('focusScore');
const focusTimeEl = document.getElementById('focusTime');
const gazeStatusEl = document.getElementById('gazeStatus');
const distractionCountEl = document.getElementById('distractionCount');
const sessionTimeEl = document.getElementById('sessionTime');
const ratioFill = document.getElementById('ratioFill');
const ratioText = document.getElementById('ratioText');
const scoreCircle = document.getElementById('scoreCircle');
const connStatus = document.getElementById('connStatus');
const logEntries = document.getElementById('logEntries');

// --- Socket status ---
socket.on('connect', () => {
  connStatus.className = 'connection-status connected';
  connStatus.querySelector('span').textContent = 'Connected';
  addLog('accent', 'Server connected — monitoring active');
});
socket.on('disconnect', () => {
  connStatus.className = 'connection-status error';
  connStatus.querySelector('span').textContent = 'Disconnected';
});

// --- Camera Setup ---
async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, facingMode: 'user' },
    });
    video.srcObject = stream;
    await video.play();
    overlay.width = video.videoWidth;
    overlay.height = video.videoHeight;
    addLog('accent', 'Camera initialized');
    recBadge.style.display = 'flex';
    initFaceMesh();
  } catch (err) {
    statusBadge.textContent = 'Camera Error';
    statusBadge.className = 'badge away';
    addLog('danger', `Camera access denied: ${err.message}`);
  }
}

// --- Face Mesh ---
let faceMesh;
function initFaceMesh() {
  faceMesh = new FaceMesh({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
  });

  faceMesh.setOptions({
    maxNumFaces: 2,
    refineLandmarks: true,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });

  faceMesh.onResults(onFaceResults);

  const camera = new Camera(video, {
    onFrame: async () => {
      await faceMesh.send({ image: video });
    },
    width: 640,
    height: 480,
  });
  camera.start();
  addLog('primary', 'AI face detection loaded');
}

function onFaceResults(results) {
  state.frameCount++;
  const now = Date.now();

  ctx.clearRect(0, 0, overlay.width, overlay.height);

  if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) {
    // No face detected
    handleNoFace(now);
  } else if (results.multiFaceLandmarks.length === 1) {
    const landmarks = results.multiFaceLandmarks[0];
    state.lastFaceTime = now;

    // Register first face as owner
    if (!state.ownerRegistered) {
      state.ownerRegistered = true;
      addLog('accent', 'Owner face registered');
    }

    // Draw face mesh
    drawFaceMesh(landmarks);

    // Analyze gaze direction
    const gazeData = analyzeGaze(landmarks);

    if (gazeData.isFocused) {
      handleFocused(now);
    } else {
      handleDistracted(now, gazeData.direction);
    }
  } else {
    // Multiple faces — possible stranger
    const landmarks = results.multiFaceLandmarks[0];
    drawFaceMesh(landmarks);
    for (let i = 1; i < results.multiFaceLandmarks.length; i++) {
      drawStrangerBox(results.multiFaceLandmarks[i]);
    }
    handleStranger(now);
  }

  updateUI();

  // Send metrics every 10 frames
  if (state.frameCount % 10 === 0) {
    sendMetrics();
  }

  // Send camera frame every 30 frames (~1fps at 30fps)
  if (state.frameCount % 30 === 0) {
    sendCameraFrame();
  }
}

// --- Gaze Analysis ---
function analyzeGaze(landmarks) {
  // Key landmarks for eye gaze:
  // Left eye: 33 (outer), 133 (inner), 159 (top), 145 (bottom)
  // Right eye: 362 (outer), 263 (inner), 386 (top), 374 (bottom)
  // Left iris: 468-472, Right iris: 473-477
  // Nose tip: 1

  const noseTip = landmarks[1];
  const leftEyeInner = landmarks[133];
  const rightEyeInner = landmarks[362];
  const leftEyeOuter = landmarks[33];
  const rightEyeOuter = landmarks[263];

  // Head pose estimation using nose position relative to eye center
  const eyeCenterX = (leftEyeInner.x + rightEyeInner.x) / 2;
  const eyeCenterY = (leftEyeInner.y + rightEyeInner.y) / 2;
  const noseOffsetX = noseTip.x - eyeCenterX;
  const noseOffsetY = noseTip.y - eyeCenterY;

  // Iris tracking (if refined landmarks available)
  // Use iris center relative to eye center for gaze direction
  let irisOffsetX = 0;
  if (landmarks.length > 473) {
    const leftIris = landmarks[468];
    const rightIris = landmarks[473];

    // Calculate iris position relative to eye center (not outer corner)
    const leftEyeCenterX = (leftEyeOuter.x + leftEyeInner.x) / 2;
    const rightEyeCenterX = (rightEyeOuter.x + rightEyeInner.x) / 2;
    const leftEyeWidth = Math.abs(leftEyeOuter.x - leftEyeInner.x);
    const rightEyeWidth = Math.abs(rightEyeOuter.x - rightEyeInner.x);

    const leftIrisOffset = (leftIris.x - leftEyeCenterX) / (leftEyeWidth || 1);
    const rightIrisOffset = (rightIris.x - rightEyeCenterX) / (rightEyeWidth || 1);
    irisOffsetX = (leftIrisOffset + rightIrisOffset) / 2;
  }

  // Determine if looking at screen (balanced thresholds)
  const headTurnThreshold = 0.09;
  const headTiltThreshold = 0.11;
  const irisThreshold = 0.12;

  const isHeadStraight =
    Math.abs(noseOffsetX) < headTurnThreshold &&
    Math.abs(noseOffsetY - 0.08) < headTiltThreshold;

  const isLookingAtScreen = Math.abs(irisOffsetX) < irisThreshold;
  const isFocused = isHeadStraight && isLookingAtScreen;

  let direction = 'screen';
  if (!isHeadStraight) {
    if (noseOffsetX > headTurnThreshold) direction = 'right';
    else if (noseOffsetX < -headTurnThreshold) direction = 'left';
    else if (noseOffsetY > headTiltThreshold + 0.06) direction = 'down';
    else direction = 'up';
  } else if (!isLookingAtScreen) {
    direction = irisOffsetX > 0 ? 'right' : 'left';
  }

  return { isFocused, direction, noseOffsetX, noseOffsetY, irisOffsetX };
}

// --- Drawing ---
function drawFaceMesh(landmarks) {
  const w = overlay.width;
  const h = overlay.height;

  // Face oval
  const faceOval = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
    397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132,
    93, 234, 127, 162, 21, 54, 103, 67, 109, 10];

  ctx.strokeStyle = state.status === 'focused' ? '#00e5a0' : '#ffb84d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < faceOval.length; i++) {
    const pt = landmarks[faceOval[i]];
    if (i === 0) ctx.moveTo(pt.x * w, pt.y * h);
    else ctx.lineTo(pt.x * w, pt.y * h);
  }
  ctx.stroke();

  // Eyes
  const leftEye = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246, 33];
  const rightEye = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398, 362];

  ctx.strokeStyle = 'rgba(26,159,255,0.8)';
  ctx.lineWidth = 1.5;

  [leftEye, rightEye].forEach((eye) => {
    ctx.beginPath();
    eye.forEach((idx, i) => {
      const pt = landmarks[idx];
      if (i === 0) ctx.moveTo(pt.x * w, pt.y * h);
      else ctx.lineTo(pt.x * w, pt.y * h);
    });
    ctx.stroke();
  });

  // Iris dots
  if (landmarks.length > 473) {
    ctx.fillStyle = '#1a9fff';
    [468, 473].forEach((idx) => {
      const pt = landmarks[idx];
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

function drawStrangerBox(landmarks) {
  const w = overlay.width;
  const h = overlay.height;
  const xs = landmarks.map((l) => l.x * w);
  const ys = landmarks.map((l) => l.y * h);
  const minX = Math.min(...xs) - 10;
  const minY = Math.min(...ys) - 10;
  const maxX = Math.max(...xs) + 10;
  const maxY = Math.max(...ys) + 10;

  ctx.strokeStyle = '#ff4757';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(minX, minY, maxX - minX, maxY - minY);
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(255,71,87,0.9)';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('UNKNOWN', minX + 4, minY - 4);
}

// --- Status handlers ---
function handleFocused(now) {
  if (state.status !== 'focused') {
    if (state.status === 'distracted') {
      addLog('accent', 'Refocused on screen');
    }
    state.distractionDuration = 0;
  }
  state.status = 'focused';
  state.lastFocusedTime = now;
  state.awayDuration = 0;
  state.focusTime += 1 / 30; // ~30fps
  state.focusScore = Math.min(100, state.focusScore + 0.3);
}

function handleDistracted(now, direction) {
  if (state.status !== 'distracted') {
    state.distractionCount++;
    addLog('warning', `Looking ${direction} — distraction #${state.distractionCount}`);
  }
  state.status = 'distracted';
  state.distractionDuration += 1 / 30;
  state.distractedTime += 1 / 30;
  state.awayDuration = 0;
  state.focusScore = Math.max(0, state.focusScore - 0.5);
}

function handleNoFace(now) {
  const sinceLastFace = (now - state.lastFaceTime) / 1000;
  state.awayDuration = sinceLastFace;

  if (sinceLastFace > 3) {
    if (state.status !== 'away') {
      addLog('danger', 'User away from screen');
    }
    state.status = 'away';
    state.awayTime += 1 / 30;
    state.focusScore = Math.max(0, state.focusScore - 0.8);
  }
}

function handleStranger(now) {
  if (state.status !== 'stranger') {
    addLog('danger', 'Unknown person detected near screen!');
  }
  state.status = 'stranger';
  state.focusScore = Math.max(0, state.focusScore - 1);
}

// --- UI Updates ---
function updateUI() {
  // Status badge
  const statusLabels = {
    focused: 'Focused',
    distracted: 'Distracted',
    away: 'Away',
    stranger: 'Stranger Detected!',
    initializing: 'Loading...',
  };
  statusBadge.textContent = statusLabels[state.status];
  statusBadge.className = `badge ${state.status}`;

  // Focus score
  const score = Math.round(state.focusScore);
  focusScoreEl.textContent = score;
  const circumference = 327;
  const offset = circumference - (score / 100) * circumference;
  scoreCircle.style.strokeDashoffset = offset;

  if (score > 70) scoreCircle.style.stroke = '#00e5a0';
  else if (score > 40) scoreCircle.style.stroke = '#ffb84d';
  else scoreCircle.style.stroke = '#ff4757';

  // Focus time
  focusTimeEl.textContent = formatDuration(state.focusTime);

  // Gaze
  const gazeLabels = {
    focused: 'On Screen',
    distracted: 'Looking Away',
    away: 'Not Present',
    stranger: 'Alert!',
  };
  gazeStatusEl.textContent = gazeLabels[state.status] || '--';

  // Distractions
  distractionCountEl.textContent = state.distractionCount;

  // Session time
  const sessionSec = (Date.now() - state.sessionStart) / 1000;
  sessionTimeEl.textContent = formatTime(sessionSec);

  // Focus ratio
  const totalTracked = state.focusTime + state.distractedTime + state.awayTime;
  const focusRatio = totalTracked > 0 ? (state.focusTime / totalTracked) * 100 : 100;
  ratioFill.style.width = `${focusRatio}%`;
  ratioText.textContent = `${Math.round(focusRatio)}% focused`;
}

// --- Send data to server ---
function sendMetrics() {
  const totalTracked = state.focusTime + state.distractedTime + state.awayTime;
  socket.emit('focus_metrics', {
    status: state.status,
    focusScore: Math.round(state.focusScore),
    focusTime: Math.round(state.focusTime),
    distractedTime: Math.round(state.distractedTime),
    awayTime: Math.round(state.awayTime),
    distractionCount: state.distractionCount,
    focusRatio: totalTracked > 0 ? Math.round((state.focusTime / totalTracked) * 100) : 100,
    awayDuration: Math.round(state.awayDuration),
    distractionDuration: Math.round(state.distractionDuration),
    sessionDuration: Math.round((Date.now() - state.sessionStart) / 1000),
  });
}

function sendCameraFrame() {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 240;
  const c = canvas.getContext('2d');
  c.drawImage(video, 0, 0, 320, 240);
  const frame = canvas.toDataURL('image/jpeg', 0.5);
  socket.emit('camera_frame', frame);
}

// --- Helpers ---
function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function addLog(color, msg) {
  const colorMap = { accent: '#00e5a0', primary: '#1a9fff', warning: '#ffb84d', danger: '#ff4757' };
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const entry = document.createElement('div');
  entry.className = 'log-entry';
  entry.innerHTML = `
    <div class="log-dot" style="background:${colorMap[color] || '#5a6374'}"></div>
    <span class="log-time">${time}</span>
    <span class="log-msg">${msg}</span>
  `;
  logEntries.prepend(entry);
  if (logEntries.children.length > 50) logEntries.lastChild.remove();
}

// --- Start ---
startCamera();
