const io = require('socket.io-client');

const SERVER_URL = 'http://localhost:5000';

function testWebSocketConnection() {
  return new Promise((resolve, reject) => {
    const socket = io(SERVER_URL);

    socket.on('connect', () => {
      console.log('Connected to server with id:', socket.id);

      // Test identify event
      socket.emit('identify', { name: 'TestUser', color: '#123456' });

      // Listen for userCount updates
      socket.on('userCount', (count) => {
        console.log('User count:', count);
      });

      // Listen for draw events
      socket.on('draw', (data) => {
        console.log('Received draw event:', data);
      });

      // Emit a draw event
      socket.emit('draw', { tool: 'pen', x: 100, y: 100, color: '#ff0000', size: 5 });

      // Test cursorMove event
      socket.emit('cursorMove', { x: 50, y: 50 });

      // Listen for cursorUpdate events
      socket.on('cursorUpdate', (data) => {
        console.log('Cursor update:', data);
      });

      // Test clearCanvas event
      socket.emit('clearCanvas');

      // Listen for clearCanvas events
      socket.on('clearCanvas', (data) => {
        console.log('Canvas cleared by user:', data.userId);
      });

      // Test undo and redo events
      socket.emit('undo');
      socket.emit('redo');

      socket.on('undo', (data) => {
        console.log('Undo event received:', data);
      });

      socket.on('redo', (data) => {
        console.log('Redo event received:', data);
      });

      // Disconnect after tests
      setTimeout(() => {
        socket.disconnect();
        resolve();
      }, 3000);
    });

    socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      reject(error);
    });
  });
}

async function runTests() {
  try {
    await testWebSocketConnection();
    console.log('WebSocket tests completed successfully.');
  } catch (error) {
    console.error('WebSocket tests failed:', error);
  }
}

runTests();
