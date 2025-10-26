"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startRealtimeServer = void 0;
const socket_io_1 = require("socket.io");
const http_1 = require("http");
const httpServer = (0, http_1.createServer)();
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
    },
});
const drawingData = {};
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);
    socket.on('draw', (data) => {
        socket.broadcast.emit('draw', data);
        drawingData[socket.id] = data;
    });
    socket.on('clear', () => {
        socket.broadcast.emit('clear');
        delete drawingData[socket.id];
    });
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        delete drawingData[socket.id];
    });
});
const startRealtimeServer = (port) => {
    httpServer.listen(port, () => {
        console.log(`Real-time server is running on port ${port}`);
    });
};
exports.startRealtimeServer = startRealtimeServer;
