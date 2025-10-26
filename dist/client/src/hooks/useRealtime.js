"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = require("react");
const socket_io_client_1 = require("socket.io-client");
const useRealtime = () => {
    const socketRef = (0, react_1.useRef)(null);
    const [userCount, setUserCount] = (0, react_1.useState)(0);
    const [connectedUsers, setConnectedUsers] = (0, react_1.useState)([]);
    const [userId, setUserId] = (0, react_1.useState)('');
    const [isConnected, setIsConnected] = (0, react_1.useState)(false);
    const [connectionStatus, setConnectionStatus] = (0, react_1.useState)('disconnected');
    const sessionIdRef = (0, react_1.useRef)('');
    // Generate a unique session ID for this browser tab
    const getSessionId = () => {
        if (!sessionIdRef.current) {
            sessionIdRef.current = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        }
        return sessionIdRef.current;
    };
    (0, react_1.useEffect)(() => {
        socketRef.current = (0, socket_io_client_1.io)('http://localhost:5000');
        socketRef.current.on('connect', () => {
            var _a;
            console.log('Socket.IO connection established');
            setIsConnected(true);
            setConnectionStatus('connected');
            const socketId = (_a = socketRef.current) === null || _a === void 0 ? void 0 : _a.id;
            if (socketId) {
                setUserId(socketId);
                // Identify user with session ID
                socketRef.current.emit('identify', {
                    name: `User ${socketId.slice(0, 6)}`,
                    color: '#' + Math.floor(Math.random() * 16777215).toString(16),
                    sessionId: getSessionId()
                });
                // Request user count update immediately
                if (socketRef.current && socketRef.current.connected) {
                    console.log('📡 Requesting user count update...');
                    socketRef.current.emit('requestUserCount');
                }
            }
        });
        socketRef.current.on('disconnect', () => {
            var _a;
            console.log('❌ Socket.IO connection closed, ID:', (_a = socketRef.current) === null || _a === void 0 ? void 0 : _a.id);
            setIsConnected(false);
            setConnectionStatus('disconnected');
        });
        socketRef.current.on('connect_error', (error) => {
            console.error('Socket.IO connection error:', error);
            setIsConnected(false);
            setConnectionStatus('error');
        });
        socketRef.current.on('reconnect', (attemptNumber) => {
            console.log('Reconnected to server after', attemptNumber, 'attempts');
            setIsConnected(true);
            setConnectionStatus('connected');
        });
        socketRef.current.on('reconnect_error', (error) => {
            console.error('Reconnection failed:', error);
            setConnectionStatus('reconnect_error');
        });
        socketRef.current.on('userCount', (count) => {
            var _a;
            console.log('👥 Received user count update:', count, 'for socket ID:', (_a = socketRef.current) === null || _a === void 0 ? void 0 : _a.id);
            setUserCount(count);
        });
        socketRef.current.on('canvasState', (data) => {
            console.log('📊 Received canvas state:', data);
            setConnectedUsers(data.users);
        });
        socketRef.current.on('userJoined', (data) => {
            console.log('👋 User joined:', data);
            setConnectedUsers(prev => [...prev, Object.assign({ id: data.userId }, data.userData)]);
        });
        socketRef.current.on('userLeft', (data) => {
            console.log('👋 User left:', data);
            setConnectedUsers(prev => prev.filter(user => user.id !== data.userId));
        });
        socketRef.current.on('cursorUpdate', (data) => {
            setConnectedUsers(prev => prev.map(user => user.id === data.userId ? Object.assign(Object.assign({}, user), { cursor: data.cursor }) : user));
        });
        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
            }
        };
    }, []);
    const sendDrawing = (data) => {
        if (socketRef.current && socketRef.current.connected) {
            // For text tool, ensure text is sent properly
            if (data.tool === 'text' && (!data.text || data.text.trim() === '')) {
                console.warn('Empty text, not sending drawing data');
                return;
            }
            socketRef.current.emit('draw', data);
        }
        else {
            console.warn('Socket.IO not connected, cannot send drawing data');
        }
    };
    const sendCursorMove = (cursorData) => {
        if (socketRef.current && socketRef.current.connected) {
            socketRef.current.emit('cursorMove', cursorData);
        }
    };
    const clearCanvas = () => {
        if (socketRef.current && socketRef.current.connected) {
            socketRef.current.emit('clearCanvas');
        }
    };
    const undo = () => {
        if (socketRef.current && socketRef.current.connected) {
            socketRef.current.emit('undo');
        }
    };
    const redo = () => {
        if (socketRef.current && socketRef.current.connected) {
            socketRef.current.emit('redo');
        }
    };
    const receiveDrawing = (callback) => {
        if (socketRef.current) {
            socketRef.current.on('draw', callback);
        }
    };
    const receiveClearCanvas = (callback) => {
        if (socketRef.current) {
            socketRef.current.on('clearCanvas', callback);
        }
    };
    const receiveUndo = (callback) => {
        if (socketRef.current) {
            socketRef.current.on('undo', callback);
        }
    };
    const receiveRedo = (callback) => {
        if (socketRef.current) {
            socketRef.current.on('redo', callback);
        }
    };
    const sendImageImport = (imageData, fileName) => {
        if (socketRef.current && socketRef.current.connected) {
            socketRef.current.emit('imageImport', { imageData, fileName });
        }
    };
    const receiveImageImport = (callback) => {
        if (socketRef.current) {
            socketRef.current.on('imageImport', callback);
        }
    };
    return {
        sendDrawing,
        sendCursorMove,
        clearCanvas,
        undo,
        redo,
        sendImageImport,
        receiveImageImport,
        receiveDrawing,
        receiveClearCanvas,
        receiveUndo,
        receiveRedo,
        userCount,
        connectedUsers,
        userId,
        isConnected,
        connectionStatus
    };
};
exports.default = useRealtime;
