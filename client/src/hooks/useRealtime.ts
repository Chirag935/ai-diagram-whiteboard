import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

const useRealtime = () => {
    const socketRef = useRef<Socket | null>(null);
    const [userCount, setUserCount] = useState(0);
    const [connectedUsers, setConnectedUsers] = useState<any[]>([]);
    const [userId, setUserId] = useState<string>('');
    const [isConnected, setIsConnected] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState<string>('disconnected');
    const sessionIdRef = useRef<string>('');

    // Generate a unique session ID for this browser tab
    const getSessionId = () => {
        if (!sessionIdRef.current) {
            sessionIdRef.current = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        }
        return sessionIdRef.current;
    };

    useEffect(() => {
        socketRef.current = io('http://localhost:5000');

        socketRef.current.on('connect', () => {
            console.log('Socket.IO connection established');
            setIsConnected(true);
            setConnectionStatus('connected');
            const socketId = socketRef.current?.id;
            if (socketId) {
                setUserId(socketId);

                // Identify user with session ID
                socketRef.current!.emit('identify', {
                    name: `User ${socketId.slice(0, 6)}`,
                    color: '#' + Math.floor(Math.random()*16777215).toString(16),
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
            console.log('❌ Socket.IO connection closed, ID:', socketRef.current?.id);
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

        socketRef.current.on('userCount', (count: number) => {
            console.log('👥 Received user count update:', count, 'for socket ID:', socketRef.current?.id);
            setUserCount(count);
        });

        socketRef.current.on('canvasState', (data: any) => {
            console.log('📊 Received canvas state:', data);
            setConnectedUsers(data.users);
        });

        socketRef.current.on('userJoined', (data: any) => {
            console.log('👋 User joined:', data);
            setConnectedUsers(prev => [...prev, { id: data.userId, ...data.userData }]);
        });

        socketRef.current.on('userLeft', (data: any) => {
            console.log('👋 User left:', data);
            setConnectedUsers(prev => prev.filter(user => user.id !== data.userId));
        });

        socketRef.current.on('cursorUpdate', (data: any) => {
            setConnectedUsers(prev => prev.map(user =>
                user.id === data.userId ? { ...user, cursor: data.cursor } : user
            ));
        });

        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
            }
        };
    }, []);

    const sendDrawing = (data: any) => {
        if (socketRef.current && socketRef.current.connected) {
            // For text tool, ensure text is sent properly
            if (data.tool === 'text' && (!data.text || data.text.trim() === '')) {
                console.warn('Empty text, not sending drawing data');
                return;
            }
            socketRef.current.emit('draw', data);
        } else {
            console.warn('Socket.IO not connected, cannot send drawing data');
        }
    };

    const sendCursorMove = (cursorData: any) => {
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

    const receiveDrawing = (callback: (data: any) => void) => {
        if (socketRef.current) {
            socketRef.current.on('draw', callback);
        }
    };

    const receiveClearCanvas = (callback: (data: any) => void) => {
        if (socketRef.current) {
            socketRef.current.on('clearCanvas', callback);
        }
    };

    const receiveUndo = (callback: (data: any) => void) => {
        if (socketRef.current) {
            socketRef.current.on('undo', callback);
        }
    };

    const receiveRedo = (callback: (data: any) => void) => {
        if (socketRef.current) {
            socketRef.current.on('redo', callback);
        }
    };

    const sendImageImport = (imageData: string, fileName: string) => {
        if (socketRef.current && socketRef.current.connected) {
            socketRef.current.emit('imageImport', { imageData, fileName });
        }
    };

    const receiveImageImport = (callback: (data: any) => void) => {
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

export default useRealtime;
