import { Server } from 'socket.io';
import { createServer } from 'http';

const httpServer = createServer();
const io = new Server(httpServer, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
    },
});

const drawingData: Record<string, any> = {};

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

export const startRealtimeServer = (port: number) => {
    httpServer.listen(port, () => {
        console.log(`Real-time server is running on port ${port}`);
    });
};