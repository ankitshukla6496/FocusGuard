import { io } from 'socket.io-client';

// Change this to your laptop's local IP address
// Find it with: ifconfig | grep "inet " | grep -v 127.0.0.1
const SERVER_URL = 'http://localhost:3001';

const socket = io(SERVER_URL, {
  transports: ['websocket'],
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: Infinity,
});

socket.on('connect', () => {
  console.log('Connected to FocusGuard server');
  socket.emit('register', 'mobile');
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
});

export default socket;
