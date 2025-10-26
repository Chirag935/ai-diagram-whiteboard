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
let userSessions = new Map(); // Track unique browser sessions
let userCount = 0;
io.on('connection', (socket) => {
    const userId = socket.id;
    connectedUsers.set(userId, { id: userId, cursor: null });
    console.log(`🔗 Socket ${userId} connected. Total sockets: ${connectedUsers.size}`);
    // Send current canvas state to new user
    socket.emit('canvasState', { users: Array.from(connectedUsers.values()) });
    // Handle user identification
    socket.on('identify', (userData) => {
        console.log(`👤 Socket ${userId} identified as:`, userData);
        // Use a session ID to track unique users (browser tabs)
        const sessionId = userData.sessionId || userId;
        const existingSession = userSessions.get(sessionId);
        if (!existingSession) {
            userCount++;
            userSessions.set(sessionId, { socketId: userId, userData });
            console.log(`📊 New user session ${sessionId}. Total users: ${userCount}`);
        }
        else {
            // Update existing session with new socket ID
            userSessions.set(sessionId, { socketId: userId, userData });
            console.log(`📊 Existing user session ${sessionId} reconnected`);
        }
        connectedUsers.set(userId, Object.assign(Object.assign(Object.assign({}, connectedUsers.get(userId)), userData), { sessionId }));
        // Send updated user count to all clients
        io.emit('userCount', userCount);
        // Notify other clients about the user
        socket.broadcast.emit('userJoined', { userId, userData });
    });
    // Handle request for user count
    socket.on('requestUserCount', () => {
        console.log(`📊 Socket ${userId} requested user count. Current count: ${userCount}`);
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
        socket.broadcast.emit('draw', Object.assign(Object.assign({}, data), { userId }));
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
    // Handle image import
    socket.on('imageImport', (data) => {
        console.log(`🖼️ User ${userId} imported image: ${data.fileName}`);
        // Broadcast to ALL clients including sender so image appears in all tabs
        io.emit('imageImport', Object.assign(Object.assign({}, data), { userId }));
    });
    socket.on('disconnect', () => {
        const user = connectedUsers.get(userId);
        connectedUsers.delete(userId);
        if (user && user.sessionId) {
            const session = userSessions.get(user.sessionId);
            if (session && session.socketId === userId) {
                // This was the active socket for this session
                userSessions.delete(user.sessionId);
                userCount--;
                console.log(`🔌 User session ${user.sessionId} disconnected. Total users: ${userCount}`);
                // Notify other clients
                socket.broadcast.emit('userLeft', { userId });
                io.emit('userCount', userCount);
            }
        }
        console.log(`🔌 Socket ${userId} disconnected. Total sockets: ${connectedUsers.size}`);
    });
});
// Start the server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
