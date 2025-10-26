import React, { useEffect, useRef, useState, useCallback } from 'react';
import './Whiteboard.css';

interface WhiteboardProps {
    selectedTool: 'pen' | 'eraser' | 'rectangle' | 'circle' | 'line' | 'triangle' | 'star' | 'arrow' | 'text';
    selectedColor: string;
    penSize: number;
    importedImage: string | null;
    sendDrawing: (data: any) => void;
    sendCursorMove: (data: any) => void;
    clearCanvas: () => void;
    undo: () => void;
    redo: () => void;
    receiveDrawing: (callback: (data: any) => void) => void;
    receiveClearCanvas: (callback: (data: any) => void) => void;
    receiveUndo: (callback: (data: any) => void) => void;
    receiveRedo: (callback: (data: any) => void) => void;
    receiveImageImport: (callback: (data: any) => void) => void;
    userCount: number;
    connectedUsers: any[];
    userId: string;
    isConnected: boolean;
    connectionStatus: string;
}

const Whiteboard: React.FC<WhiteboardProps> = ({
    selectedTool,
    selectedColor,
    penSize,
    importedImage,
    sendDrawing,
    sendCursorMove,
    clearCanvas,
    undo,
    redo,
    receiveDrawing,
    receiveClearCanvas,
    receiveUndo,
    receiveRedo,
    receiveImageImport,
    userCount,
    connectedUsers,
    userId,
    isConnected,
    connectionStatus
}) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [startX, setStartX] = useState(0);
    const [startY, setStartY] = useState(0);
    const [currentX, setCurrentX] = useState(0);
    const [currentY, setCurrentY] = useState(0);
    const [drawingHistory, setDrawingHistory] = useState<ImageData[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [currentPath, setCurrentPath] = useState<{x: number, y: number}[]>([]);
    const [textInputPosition, setTextInputPosition] = useState<{x: number, y: number} | null>(null);
    const [textInputValue, setTextInputValue] = useState('');
    const textInputRef = useRef<HTMLInputElement>(null);


    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext('2d');

        if (context && canvas) {
            // Only update context properties, don't clear the canvas
            context.strokeStyle = selectedColor;
            context.lineWidth = penSize;
            context.lineCap = 'round';
            context.lineJoin = 'round';
        }
    }, [selectedColor, penSize]);

    const getMousePos = useCallback((event: MouseEvent) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        return {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top
        };
    }, []);

    // Save current canvas state to history
    const saveToHistory = useCallback(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext('2d');
        if (canvas && context) {
            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            setDrawingHistory(prev => {
                const newHistory = prev.slice(0, historyIndex + 1);
                newHistory.push(imageData);
                return newHistory.slice(-20); // Keep only last 20 states
            });
            setHistoryIndex(prev => Math.min(prev + 1, 19));
        }
    }, [historyIndex]);

    // Handle clear canvas
    const handleClearCanvas = useCallback(() => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext('2d');
        if (canvas && context) {
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.fillStyle = 'white';
            context.fillRect(0, 0, canvas.width, canvas.height);
            saveToHistory();
            clearCanvas();
        }
    }, [clearCanvas, saveToHistory]);

    // Handle undo
    const handleUndo = useCallback(() => {
        if (historyIndex > 0) {
            const canvas = canvasRef.current;
            const context = canvas?.getContext('2d');
            if (canvas && context) {
                const previousState = drawingHistory[historyIndex - 1];
                context.putImageData(previousState, 0, 0);
                setHistoryIndex(prev => prev - 1);
                undo();
            }
        }
    }, [historyIndex, drawingHistory, undo]);

    // Handle redo
    const handleRedo = useCallback(() => {
        if (historyIndex < drawingHistory.length - 1) {
            const canvas = canvasRef.current;
            const context = canvas?.getContext('2d');
            if (canvas && context) {
                const nextState = drawingHistory[historyIndex + 1];
                context.putImageData(nextState, 0, 0);
                setHistoryIndex(prev => prev + 1);
                redo();
            }
        }
    }, [historyIndex, drawingHistory, redo]);

    // Handle text input submission
    const handleTextSubmit = useCallback(() => {
        if (textInputPosition && textInputValue.trim()) {
            const context = canvasRef.current?.getContext('2d');
            if (!context) return;

            context.font = `${penSize * 2}px Arial`;
            context.fillStyle = selectedColor;
            context.fillText(textInputValue, textInputPosition.x, textInputPosition.y);
            sendDrawing({
                tool: 'text',
                x: textInputPosition.x,
                y: textInputPosition.y,
                text: textInputValue,
                color: selectedColor,
                size: penSize
            });
            saveToHistory();
        }
        setTextInputPosition(null);
        setTextInputValue('');
    }, [textInputPosition, textInputValue, penSize, selectedColor, sendDrawing, saveToHistory]);

    // Handle text input cancel
    const handleTextCancel = useCallback(() => {
        setTextInputPosition(null);
        setTextInputValue('');
    }, []);

    // Handle text input key events
    const handleTextKeyDown = useCallback((event: React.KeyboardEvent) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            handleTextSubmit();
        } else if (event.key === 'Escape') {
            event.preventDefault();
            handleTextCancel();
        }
    }, [handleTextSubmit, handleTextCancel]);

    // Handle mouse movement for cursor tracking
    const handleMouseMoveForCursor = useCallback((event: MouseEvent) => {
        const pos = getMousePos(event);
        sendCursorMove({ x: pos.x, y: pos.y, tool: selectedTool });
    }, [getMousePos, sendCursorMove, selectedTool]);

    const handleMouseDown = useCallback((event: MouseEvent) => {
        const { x, y } = getMousePos(event);
        setStartX(x);
        setStartY(y);
        setIsDrawing(true);
        setCurrentPath([{x, y}]);

        const context = canvasRef.current?.getContext('2d');
        if (!context) return;

        if (selectedTool === 'pen' || selectedTool === 'eraser') {
            context.beginPath();
            context.moveTo(x, y);
        }
    }, [getMousePos, selectedTool]);

    const handleMouseMove = useCallback((event: MouseEvent) => {
        if (!isDrawing) return;

        const { x, y } = getMousePos(event);
        setCurrentX(x);
        setCurrentY(y);

        const context = canvasRef.current?.getContext('2d');
        if (!context) return;

        if (selectedTool === 'pen') {
            context.lineTo(x, y);
            context.stroke();
            setCurrentPath(prev => [...prev, {x, y}]);
        } else if (selectedTool === 'eraser') {
            context.globalCompositeOperation = 'destination-out';
            context.lineTo(x, y);
            context.stroke();
            context.globalCompositeOperation = 'source-over';
            setCurrentPath(prev => [...prev, {x, y}]);
        }


    }, [isDrawing, getMousePos, selectedTool, selectedColor, penSize]);

    const handleMouseUp = useCallback((event: MouseEvent) => {
        if (!isDrawing) return;

        const { x, y } = getMousePos(event);
        const context = canvasRef.current?.getContext('2d');
        if (!context) return;

        if (selectedTool === 'pen') {
            sendDrawing({ tool: 'pen', path: currentPath, color: selectedColor, size: penSize });
        } else if (selectedTool === 'eraser') {
            sendDrawing({ tool: 'eraser', path: currentPath, size: penSize });
        } else if (selectedTool === 'rectangle') {
            const width = x - startX;
            const height = y - startY;
            context.strokeRect(startX, startY, width, height);
            sendDrawing({ tool: 'rectangle', startX, startY, endX: x, endY: y, color: selectedColor, size: penSize });
        } else if (selectedTool === 'circle') {
            const radius = Math.sqrt((x - startX) ** 2 + (y - startY) ** 2);
            context.beginPath();
            context.arc(startX, startY, radius, 0, 2 * Math.PI);
            context.stroke();
            sendDrawing({ tool: 'circle', centerX: startX, centerY: startY, radius, color: selectedColor, size: penSize });
        } else if (selectedTool === 'line') {
            context.beginPath();
            context.moveTo(startX, startY);
            context.lineTo(x, y);
            context.stroke();
            sendDrawing({ tool: 'line', startX, startY, endX: x, endY: y, color: selectedColor, size: penSize });
        } else if (selectedTool === 'triangle') {
            const width = x - startX;
            const height = y - startY;
            context.beginPath();
            context.moveTo(startX + width / 2, startY);
            context.lineTo(startX, startY + height);
            context.lineTo(startX + width, startY + height);
            context.closePath();
            context.stroke();
            sendDrawing({ tool: 'triangle', startX, startY, endX: x, endY: y, color: selectedColor, size: penSize });
        } else if (selectedTool === 'star') {
            const centerX = startX + (x - startX) / 2;
            const centerY = startY + (y - startY) / 2;
            const outerRadius = Math.min(Math.abs(x - startX), Math.abs(y - startY)) / 2;
            const innerRadius = outerRadius * 0.5;
            const spikes = 5;

            context.beginPath();
            for (let i = 0; i < spikes * 2; i++) {
                const angle = (i * Math.PI) / spikes;
                const radius = i % 2 === 0 ? outerRadius : innerRadius;
                const pointX = centerX + Math.cos(angle) * radius;
                const pointY = centerY + Math.sin(angle) * radius;

                if (i === 0) context.moveTo(pointX, pointY);
                else context.lineTo(pointX, pointY);
            }
            context.closePath();
            context.stroke();
            sendDrawing({ tool: 'star', centerX, centerY, outerRadius, color: selectedColor, size: penSize });
        } else if (selectedTool === 'arrow') {
            // Draw the main line
            context.beginPath();
            context.moveTo(startX, startY);
            context.lineTo(x, y);
            context.stroke();

            // Calculate arrowhead
            const angle = Math.atan2(y - startY, x - startX);
            const arrowLength = 20;
            const arrowAngle = Math.PI / 6;

            // Draw arrowhead
            context.beginPath();
            context.moveTo(x, y);
            context.lineTo(
                x - arrowLength * Math.cos(angle - arrowAngle),
                y - arrowLength * Math.sin(angle - arrowAngle)
            );
            context.moveTo(x, y);
            context.lineTo(
                x - arrowLength * Math.cos(angle + arrowAngle),
                y - arrowLength * Math.sin(angle + arrowAngle)
            );
            context.stroke();
            sendDrawing({ tool: 'arrow', startX, startY, endX: x, endY: y, color: selectedColor, size: penSize });
        } else if (selectedTool === 'text') {
            // Show text input at click position
            setTextInputPosition({ x, y });
            setTextInputValue('');
            // Focus the input after it's rendered
            setTimeout(() => {
                if (textInputRef.current) {
                    textInputRef.current.focus();
                }
            }, 10);
        }

        setIsDrawing(false);
        setCurrentPath([]);
        saveToHistory();
    }, [isDrawing, getMousePos, selectedTool, startX, startY, selectedColor, penSize, sendDrawing, saveToHistory, currentPath]);

    // Handle image import and display
    const drawImportedImage = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        if (!context) return;

        // Draw imported image on top of existing content without clearing
        if (importedImage) {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                // Calculate scaling to fit the image within the canvas while maintaining aspect ratio
                const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
                const scaledWidth = img.width * scale;
                const scaledHeight = img.height * scale;
                const x = (canvas.width - scaledWidth) / 2;
                const y = (canvas.height - scaledHeight) / 2;

                context.drawImage(img, x, y, scaledWidth, scaledHeight);
                console.log('Imported image drawn on canvas');
            };
            img.src = importedImage;
        }
    }, [importedImage]);

    // Redraw image when importedImage changes
    useEffect(() => {
        drawImportedImage();
    }, [drawImportedImage]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const handleMouseDownWrapper = (event: MouseEvent) => handleMouseDown(event);
        const handleMouseMoveWrapper = (event: MouseEvent) => handleMouseMove(event);
        const handleMouseUpWrapper = (event: MouseEvent) => handleMouseUp(event);
        const handleMouseMoveCursorWrapper = (event: MouseEvent) => handleMouseMoveForCursor(event);

        canvas.addEventListener('mousedown', handleMouseDownWrapper);
        canvas.addEventListener('mousemove', handleMouseMoveWrapper);
        canvas.addEventListener('mousemove', handleMouseMoveCursorWrapper);
        canvas.addEventListener('mouseup', handleMouseUpWrapper);



        // Listen for remote drawing events
        receiveDrawing((data) => {
            console.log('Received drawing from other user:', data);
            const context = canvas.getContext('2d');
            if (!context) return;

            // Save current context state
            const originalStrokeStyle = context.strokeStyle;
            const originalLineWidth = context.lineWidth;
            const originalGlobalCompositeOperation = context.globalCompositeOperation;

            // Set context for remote drawing
            context.strokeStyle = data.color || '#000000';
            context.lineWidth = data.size || 2;

            if (data.tool === 'pen' && data.path) {
                context.beginPath();
                if (data.path.length > 0) {
                    context.moveTo(data.path[0].x, data.path[0].y);
                    for (let i = 1; i < data.path.length; i++) {
                        context.lineTo(data.path[i].x, data.path[i].y);
                    }
                    context.stroke();
                }
            } else if (data.tool === 'eraser' && data.path) {
                context.globalCompositeOperation = 'destination-out';
                context.beginPath();
                if (data.path.length > 0) {
                    context.moveTo(data.path[0].x, data.path[0].y);
                    for (let i = 1; i < data.path.length; i++) {
                        context.lineTo(data.path[i].x, data.path[i].y);
                    }
                    context.stroke();
                }
                context.globalCompositeOperation = originalGlobalCompositeOperation;
            } else if (data.tool === 'rectangle') {
                context.strokeRect(data.startX, data.startY, data.endX - data.startX, data.endY - data.startY);
            } else if (data.tool === 'circle') {
                context.beginPath();
                context.arc(data.centerX, data.centerY, data.radius, 0, 2 * Math.PI);
                context.stroke();
            } else if (data.tool === 'line') {
                context.beginPath();
                context.moveTo(data.startX, data.startY);
                context.lineTo(data.endX, data.endY);
                context.stroke();
            } else if (data.tool === 'triangle') {
                const width = data.endX - data.startX;
                const height = data.endY - data.startY;
                context.beginPath();
                context.moveTo(data.startX + width / 2, data.startY);
                context.lineTo(data.startX, data.startY + height);
                context.lineTo(data.startX + width, data.startY + height);
                context.closePath();
                context.stroke();
            } else if (data.tool === 'star') {
                const centerX = data.centerX;
                const centerY = data.centerY;
                const outerRadius = data.outerRadius;
                const innerRadius = outerRadius * 0.5;
                const spikes = 5;

                context.beginPath();
                for (let i = 0; i < spikes * 2; i++) {
                    const angle = (i * Math.PI) / spikes;
                    const radius = i % 2 === 0 ? outerRadius : innerRadius;
                    const pointX = centerX + Math.cos(angle) * radius;
                    const pointY = centerY + Math.sin(angle) * radius;

                    if (i === 0) context.moveTo(pointX, pointY);
                    else context.lineTo(pointX, pointY);
                }
                context.closePath();
                context.stroke();
            } else if (data.tool === 'arrow') {
                // Draw the main line
                context.beginPath();
                context.moveTo(data.startX, data.startY);
                context.lineTo(data.endX, data.endY);
                context.stroke();

                // Calculate arrowhead
                const angle = Math.atan2(data.endY - data.startY, data.endX - data.startX);
                const arrowLength = 20;
                const arrowAngle = Math.PI / 6;

                // Draw arrowhead
                context.beginPath();
                context.moveTo(data.endX, data.endY);
                context.lineTo(
                    data.endX - arrowLength * Math.cos(angle - arrowAngle),
                    data.endY - arrowLength * Math.sin(angle - arrowAngle)
                );
                context.moveTo(data.endX, data.endY);
                context.lineTo(
                    data.endX - arrowLength * Math.cos(angle + arrowAngle),
                    data.endY - arrowLength * Math.sin(angle + arrowAngle)
                );
                context.stroke();
            } else if (data.tool === 'text') {
                context.font = `${data.size * 2}px Arial`;
                context.fillStyle = data.color;
                context.fillText(data.text, data.x, data.y);
            }

            // Restore original context state
            context.strokeStyle = originalStrokeStyle;
            context.lineWidth = originalLineWidth;
            context.globalCompositeOperation = originalGlobalCompositeOperation;
        });

        // Listen for clear canvas events
        receiveClearCanvas((data) => {
            const context = canvas.getContext('2d');
            if (!context) return;
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.fillStyle = 'white';
            context.fillRect(0, 0, canvas.width, canvas.height);
        });

        // Listen for undo events
        receiveUndo((data) => {
            if (historyIndex > 0) {
                const context = canvas.getContext('2d');
                if (!context) return;
                const previousState = drawingHistory[historyIndex - 1];
                context.putImageData(previousState, 0, 0);
                setHistoryIndex(prev => prev - 1);
            }
        });

        // Listen for redo events
        receiveRedo((data) => {
            if (historyIndex < drawingHistory.length - 1) {
                const context = canvas.getContext('2d');
                if (!context) return;
                const nextState = drawingHistory[historyIndex + 1];
                context.putImageData(nextState, 0, 0);
                setHistoryIndex(prev => prev + 1);
            }
        });

        // Listen for image import events from other users
        receiveImageImport((data) => {
            console.log('Received image import from other user:', data.fileName);
            // Update the imported image state to trigger redraw
            if (data.imageData) {
                // We need to trigger the parent component to update the importedImage prop
                // For now, we'll directly update the canvas
                const context = canvas.getContext('2d');
                if (!context) return;

                // Draw the imported image on top of existing content
                const img = new Image();
                img.crossOrigin = 'anonymous';
                img.onload = () => {
                    // Calculate scaling to fit the image within the canvas while maintaining aspect ratio
                    const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
                    const scaledWidth = img.width * scale;
                    const scaledHeight = img.height * scale;
                    const x = (canvas.width - scaledWidth) / 2;
                    const y = (canvas.height - scaledHeight) / 2;

                    context.drawImage(img, x, y, scaledWidth, scaledHeight);
                    console.log('Remote imported image drawn on canvas');
                };
                img.src = data.imageData;
            }
        });

        return () => {
            canvas.removeEventListener('mousedown', handleMouseDownWrapper);
            canvas.removeEventListener('mousemove', handleMouseMoveWrapper);
            canvas.removeEventListener('mousemove', handleMouseMoveCursorWrapper);
            canvas.removeEventListener('mouseup', handleMouseUpWrapper);
        };
    }, [
        sendDrawing,
        receiveDrawing,
        receiveClearCanvas,
        receiveUndo,
        receiveRedo,
        receiveImageImport,
        selectedTool,
        selectedColor,
        penSize,
        isDrawing,
        handleMouseDown,
        handleMouseMove,
        handleMouseUp,
        handleMouseMoveForCursor,
        historyIndex,
        drawingHistory,
        handleTextSubmit,
        handleTextCancel,
        handleTextKeyDown
    ]);

    return (
        <div style={{ position: 'relative', display: 'inline-block' }}>
            {/* User count and status display */}
            <div style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                backgroundColor: isConnected ? 'rgba(0, 0, 0, 0.8)' : 'rgba(255, 0, 0, 0.8)',
                color: 'white',
                padding: '10px 15px',
                borderRadius: '25px',
                fontSize: '16px',
                fontWeight: 'bold',
                zIndex: 1000,
                border: '2px solid white',
                boxShadow: '0 2px 10px rgba(0,0,0,0.3)'
            }}>
                {isConnected ? `👥 ${userCount} user${userCount !== 1 ? 's' : ''} online` : `🔴 ${connectionStatus}`}
            </div>

            {/* Control buttons */}
            <div style={{
                position: 'absolute',
                top: '10px',
                left: '10px',
                display: 'flex',
                gap: '8px',
                zIndex: 1000
            }}>
                <button
                    onClick={handleClearCanvas}
                    style={{
                        padding: '8px 12px',
                        backgroundColor: '#ff4757',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '14px'
                    }}
                    title="Clear Canvas"
                >
                    🗑️ Clear
                </button>
                <button
                    onClick={handleUndo}
                    disabled={historyIndex <= 0}
                    style={{
                        padding: '8px 12px',
                        backgroundColor: historyIndex <= 0 ? '#ccc' : '#3742fa',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: historyIndex <= 0 ? 'not-allowed' : 'pointer',
                        fontSize: '14px'
                    }}
                    title="Undo"
                >
                    ↶ Undo
                </button>
                <button
                    onClick={handleRedo}
                    disabled={historyIndex >= drawingHistory.length - 1}
                    style={{
                        padding: '8px 12px',
                        backgroundColor: historyIndex >= drawingHistory.length - 1 ? '#ccc' : '#3742fa',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: historyIndex >= drawingHistory.length - 1 ? 'not-allowed' : 'pointer',
                        fontSize: '14px'
                    }}
                    title="Redo"
                >
                    ↷ Redo
                </button>
            </div>

            {/* Canvas */}
            <canvas
                ref={canvasRef}
                width={800}
                height={600}
                id="whiteboard"
                className="whiteboard"
                style={{ border: '2px solid #333', backgroundColor: 'white', cursor: 'crosshair' }}
            />

            {/* Text Input Overlay */}
            {textInputPosition && (
                <div
                    style={{
                        position: 'absolute',
                        left: textInputPosition.x,
                        top: textInputPosition.y - 5,
                        zIndex: 1000,
                        backgroundColor: 'white',
                        border: '2px solid #007bff',
                        borderRadius: '4px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                        padding: '4px'
                    }}
                >
                    <input
                        ref={textInputRef}
                        type="text"
                        value={textInputValue}
                        onChange={(e) => setTextInputValue(e.target.value)}
                        onKeyDown={handleTextKeyDown}
                        onBlur={handleTextSubmit}
                        placeholder="Type text..."
                        style={{
                            border: 'none',
                            outline: 'none',
                            fontSize: `${penSize * 2}px`,
                            fontFamily: 'Arial',
                            color: selectedColor,
                            minWidth: '100px',
                            backgroundColor: 'transparent'
                        }}
                        autoFocus
                    />
                    <div style={{
                        position: 'absolute',
                        top: '-30px',
                        left: '0',
                        backgroundColor: 'rgba(0,0,0,0.8)',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        whiteSpace: 'nowrap'
                    }}>
                        Press Enter to confirm, Escape to cancel
                    </div>
                </div>
            )}

            {/* Shape Preview Overlay */}
            {isDrawing && (selectedTool === 'rectangle' || selectedTool === 'circle' || selectedTool === 'line' || selectedTool === 'triangle' || selectedTool === 'star' || selectedTool === 'arrow') && (
                <div
                    style={{
                        position: 'absolute',
                        left: Math.min(startX, currentX),
                        top: Math.min(startY, currentY),
                        width: Math.abs(currentX - startX),
                        height: Math.abs(currentY - startY),
                        border: `2px dashed ${selectedColor}`,
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        pointerEvents: 'none',
                        zIndex: 500
                    }}
                >
                    {/* Shape dimensions display */}
                    <div style={{
                        position: 'absolute',
                        top: '-25px',
                        left: '0',
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        color: 'white',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        whiteSpace: 'nowrap'
                    }}>
                        {selectedTool === 'rectangle' && `📐 ${Math.abs(currentX - startX)} × ${Math.abs(currentY - startY)}`}
                        {selectedTool === 'circle' && `⭕ Radius: ${Math.round(Math.sqrt((currentX - startX) ** 2 + (currentY - startY) ** 2))}`}
                        {selectedTool === 'line' && `📏 Length: ${Math.round(Math.sqrt((currentX - startX) ** 2 + (currentY - startY) ** 2))}`}
                        {selectedTool === 'triangle' && `△ ${Math.abs(currentX - startX)} × ${Math.abs(currentY - startY)}`}
                        {selectedTool === 'star' && `⭐ Size: ${Math.round(Math.min(Math.abs(currentX - startX), Math.abs(currentY - startY)) / 2)}`}
                        {selectedTool === 'arrow' && `➡️ Length: ${Math.round(Math.sqrt((currentX - startX) ** 2 + (currentY - startY) ** 2))}`}
                    </div>

                    {/* Expansion indicators */}
                    {selectedTool === 'rectangle' && (
                        <>
                            {/* Horizontal rectangle indicator */}
                            <div style={{
                                position: 'absolute',
                                top: '50%',
                                right: '-25px',
                                transform: 'translateY(-50%)',
                                width: '20px',
                                height: '8px',
                                backgroundColor: selectedColor,
                                border: '1px solid #000',
                                borderRadius: '2px'
                            }}></div>
                            {/* Vertical rectangle indicator */}
                            <div style={{
                                position: 'absolute',
                                bottom: '-25px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                width: '8px',
                                height: '20px',
                                backgroundColor: selectedColor,
                                border: '1px solid #000',
                                borderRadius: '2px'
                            }}></div>
                        </>
                    )}

                    {selectedTool === 'circle' && (
                        <>
                            {/* Right circle indicator */}
                            <div style={{
                                position: 'absolute',
                                top: '50%',
                                right: '-20px',
                                transform: 'translateY(-50%)',
                                width: '16px',
                                height: '16px',
                                backgroundColor: selectedColor,
                                border: '1px solid #000',
                                borderRadius: '50%'
                            }}></div>
                            {/* Bottom circle indicator */}
                            <div style={{
                                position: 'absolute',
                                bottom: '-20px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                width: '16px',
                                height: '16px',
                                backgroundColor: selectedColor,
                                border: '1px solid #000',
                                borderRadius: '50%'
                            }}></div>
                        </>
                    )}

                    {selectedTool === 'line' && (
                        <>
                            {/* Horizontal line indicator */}
                            <div style={{
                                position: 'absolute',
                                top: '50%',
                                right: '-25px',
                                transform: 'translateY(-50%)',
                                width: '20px',
                                height: '2px',
                                backgroundColor: selectedColor,
                                border: '1px solid #000'
                            }}></div>
                            {/* Vertical line indicator */}
                            <div style={{
                                position: 'absolute',
                                bottom: '-25px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                width: '2px',
                                height: '20px',
                                backgroundColor: selectedColor,
                                border: '1px solid #000'
                            }}></div>
                        </>
                    )}

                    {selectedTool === 'triangle' && (
                        <>
                            {/* Triangle indicator */}
                            <div style={{
                                position: 'absolute',
                                top: '50%',
                                right: '-25px',
                                transform: 'translateY(-50%)',
                                width: '0',
                                height: '0',
                                borderLeft: '10px solid transparent',
                                borderRight: '10px solid transparent',
                                borderBottom: `16px solid ${selectedColor}`,
                                borderTop: 'none'
                            }}></div>
                            <div style={{
                                position: 'absolute',
                                bottom: '-25px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                width: '0',
                                height: '0',
                                borderLeft: '10px solid transparent',
                                borderRight: '10px solid transparent',
                                borderBottom: `16px solid ${selectedColor}`,
                                borderTop: 'none'
                            }}></div>
                        </>
                    )}

                    {selectedTool === 'star' && (
                        <>
                            {/* Star indicator */}
                            <div style={{
                                position: 'absolute',
                                top: '50%',
                                right: '-25px',
                                transform: 'translateY(-50%)',
                                fontSize: '16px',
                                color: selectedColor
                            }}>⭐</div>
                            <div style={{
                                position: 'absolute',
                                bottom: '-25px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                fontSize: '16px',
                                color: selectedColor
                            }}>⭐</div>
                        </>
                    )}

                    {selectedTool === 'arrow' && (
                        <>
                            {/* Arrow indicator */}
                            <div style={{
                                position: 'absolute',
                                top: '50%',
                                right: '-25px',
                                transform: 'translateY(-50%)',
                                fontSize: '16px',
                                color: selectedColor
                            }}>➡️</div>
                            <div style={{
                                position: 'absolute',
                                bottom: '-25px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                fontSize: '16px',
                                color: selectedColor
                            }}>⬇️</div>
                        </>
                    )}
                </div>
            )}

            {/* Cursor indicators for other users */}
            {connectedUsers
                .filter(user => user.id !== userId && user.cursor)
                .map(user => (
                    <div
                        key={user.id}
                        style={{
                            position: 'absolute',
                            left: user.cursor.x,
                            top: user.cursor.y,
                            pointerEvents: 'none',
                            zIndex: 999,
                            transform: 'translate(-2px, -2px)'
                        }}
                    >
                        <div style={{
                            width: '20px',
                            height: '20px',
                            backgroundColor: user.color || '#ff0000',
                            border: '2px solid white',
                            borderRadius: '50%',
                            boxShadow: '0 0 4px rgba(0,0,0,0.3)',
                            position: 'relative'
                        }}>
                            {/* Tool indicator */}
                            <div style={{
                                position: 'absolute',
                                top: '-8px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                fontSize: '12px',
                                color: user.color || '#ff0000',
                                backgroundColor: 'rgba(255,255,255,0.9)',
                                padding: '1px 3px',
                                borderRadius: '2px',
                                border: `1px solid ${user.color || '#ff0000'}`,
                                whiteSpace: 'nowrap'
                            }}>
                                {user.cursor.tool === 'pen' && '✏️'}
                                {user.cursor.tool === 'eraser' && '🧽'}
                                {user.cursor.tool === 'rectangle' && '▭'}
                                {user.cursor.tool === 'circle' && '○'}
                                {user.cursor.tool === 'line' && '━'}
                                {user.cursor.tool === 'triangle' && '△'}
                                {user.cursor.tool === 'star' && '⭐'}
                                {user.cursor.tool === 'arrow' && '➡️'}
                                {user.cursor.tool === 'text' && '📝'}
                            </div>
                        </div>
                        <div style={{
                            position: 'absolute',
                            top: '30px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            backgroundColor: 'rgba(0,0,0,0.8)',
                            color: 'white',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            whiteSpace: 'nowrap'
                        }}>
                            {user.name || `User ${user.id.slice(0, 6)}`}
                        </div>
                    </div>
                ))}
        </div>
    );
};

export default Whiteboard;
