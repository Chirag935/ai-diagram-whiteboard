"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const routes_1 = __importDefault(require("./routes"));
const migrations_1 = require("./db/migrations");
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
const io = new socket_io_1.Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
    },
});
// Middleware and configurations
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Initialize database
(0, migrations_1.initializeDatabase)();
// Setup API routes
app.use('/api', routes_1.default);
// WebSocket connection for real-time collaboration
let connectedUsers = new Map();
let userCount = 0;
io.on('connection', (socket) => {
    userCount++;
    const userId = socket.id;
    connectedUsers.set(userId, { id: userId, cursor: null });
    console.log(`User ${userId} connected. Total users: ${userCount}`);
    // Send current user count to all clients
    io.emit('userCount', userCount);
    // Send current canvas state to new user
    socket.emit('canvasState', { users: Array.from(connectedUsers.values()) });
    // Handle user identification
    socket.on('identify', (userData) => {
        connectedUsers.set(userId, { ...connectedUsers.get(userId), ...userData });
        socket.broadcast.emit('userJoined', { userId, userData });
        // Send updated user count after identification
        io.emit('userCount', userCount);
    });
    // Handle request for user count
    socket.on('requestUserCount', () => {
        console.log(`User ${userId} requested user count. Current count: ${userCount}`);
        socket.emit('userCount', userCount);
    });
    // Handle cursor movement
    socket.on('cursorMove', (cursorData) => {
        const user = connectedUsers.get(userId);
        if (user) {
            user.cursor = cursorData;
            connectedUsers.set(userId, user);
            socket.broadcast.emit('cursorUpdate', { userId, cursor: cursorData });
        }
    });
    // Handle drawing events
    socket.on('draw', (data) => {
        // Broadcast to all other clients
        socket.broadcast.emit('draw', { ...data, userId });
    });
    // Handle clear canvas
    socket.on('clearCanvas', () => {
        socket.broadcast.emit('clearCanvas', { userId });
    });
    // Handle undo/redo
    socket.on('undo', () => {
        socket.broadcast.emit('undo', { userId });
    });
    socket.on('redo', () => {
        socket.broadcast.emit('redo', { userId });
    });
    socket.on('disconnect', () => {
        userCount--;
        connectedUsers.delete(userId);
        console.log(`User ${userId} disconnected. Total users: ${userCount}`);
        // Notify other clients
        socket.broadcast.emit('userLeft', { userId });
        io.emit('userCount', userCount);
    });
});
// Start the server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
