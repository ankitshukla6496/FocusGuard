const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const { sendWhatsAppAlert } = require('./services/twilioService');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
  maxHttpBufferSize: 5e6, // 5MB for camera frames
});

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory session store
const sessions = {
  current: null,
  history: [],
  alerts: [],
};

// Track connected clients
let mobileClients = new Set();
let laptopClient = null;
let alertCooldowns = {};

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  socket.on('register', (type) => {
    if (type === 'laptop') {
      laptopClient = socket.id;
      console.log('Laptop client registered');
    } else if (type === 'mobile') {
      mobileClients.add(socket.id);
      console.log('Mobile client registered');
      // Send current state to newly connected mobile
      socket.emit('session_state', sessions.current);
      socket.emit('alert_history', sessions.alerts.slice(-20));
    }
  });

  // Receive focus metrics from laptop browser
  socket.on('focus_metrics', (data) => {
    sessions.current = {
      ...data,
      timestamp: Date.now(),
    };

    // Broadcast to all mobile clients
    mobileClients.forEach((clientId) => {
      io.to(clientId).emit('focus_update', sessions.current);
    });

    // Check alert conditions
    checkAlertConditions(data);
  });

  // Receive camera frame from laptop
  socket.on('camera_frame', (frameData) => {
    mobileClients.forEach((clientId) => {
      io.to(clientId).emit('camera_frame', frameData);
    });
  });

  // Receive session summary
  socket.on('session_end', (summary) => {
    sessions.history.push(summary);
    mobileClients.forEach((clientId) => {
      io.to(clientId).emit('session_ended', summary);
    });
  });

  socket.on('disconnect', () => {
    if (socket.id === laptopClient) {
      laptopClient = null;
      mobileClients.forEach((clientId) => {
        io.to(clientId).emit('laptop_disconnected');
      });
    }
    mobileClients.delete(socket.id);
    console.log(`Client disconnected: ${socket.id}`);
  });
});

function checkAlertConditions(data) {
  const now = Date.now();

  // User away for >2 minutes
  if (data.status === 'away' && data.awayDuration > 120) {
    triggerAlert('user_away', {
      title: 'You\'ve been away',
      message: `Screen is ON but you\'ve been away for ${Math.floor(data.awayDuration / 60)} minutes.`,
      severity: 'medium',
    });
  }

  // Stranger detected
  if (data.status === 'stranger') {
    triggerAlert('stranger', {
      title: 'Unknown person detected!',
      message: 'Someone else is looking at your screen while it\'s unlocked.',
      severity: 'high',
      snapshot: data.snapshot,
    });
  }

  // Extended distraction (>5 min looking away)
  if (data.status === 'distracted' && data.distractionDuration > 300) {
    triggerAlert('distraction', {
      title: 'Extended distraction',
      message: `You\'ve been distracted for ${Math.floor(data.distractionDuration / 60)} minutes. Consider taking a break or refocusing.`,
      severity: 'low',
    });
  }
}

function triggerAlert(type, alertData) {
  const now = Date.now();
  const cooldown = 5 * 60 * 1000; // 5 min cooldown per alert type

  if (alertCooldowns[type] && now - alertCooldowns[type] < cooldown) {
    return; // Still in cooldown
  }
  alertCooldowns[type] = now;

  const alert = {
    id: `alert-${now}`,
    type,
    ...alertData,
    timestamp: new Date().toISOString(),
  };

  sessions.alerts.push(alert);

  // Send to mobile clients
  mobileClients.forEach((clientId) => {
    io.to(clientId).emit('alert', alert);
  });

  // Send WhatsApp alert for high severity
  if (alertData.severity === 'high') {
    sendWhatsAppAlert(alertData.title, alertData.message).catch((err) =>
      console.log('WhatsApp alert skipped:', err.message)
    );
  }

  console.log(`Alert triggered: [${type}] ${alertData.title}`);
}

// REST API for historical data
app.get('/api/sessions', (req, res) => {
  res.json(sessions.history);
});

app.get('/api/alerts', (req, res) => {
  res.json(sessions.alerts);
});

app.get('/api/status', (req, res) => {
  res.json({
    laptopConnected: !!laptopClient,
    mobileClients: mobileClients.size,
    currentSession: sessions.current,
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  FocusGuard AI Server running on port ${PORT}`);
  console.log(`  Open http://localhost:${PORT} on your laptop browser`);
  console.log(`  Connect mobile app to your local IP\n`);
});
