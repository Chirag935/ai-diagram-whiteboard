import React, { useState } from 'react';
import Whiteboard from './components/Whiteboard';
import Toolbar from './components/Toolbar';
import Sidebar from './components/Sidebar';
import useRealtime from './hooks/useRealtime';
import './styles/main.css';

const App: React.FC = () => {
    const [selectedTool, setSelectedTool] = useState<'pen' | 'eraser' | 'rectangle' | 'circle' | 'line' | 'triangle' | 'star' | 'arrow' | 'text'>('pen');
    const [selectedColor, setSelectedColor] = useState<string>('#000000');
    const [penSize, setPenSize] = useState<number>(2);
    const [fillShapes, setFillShapes] = useState<boolean>(false);
    const [zoomLevel, setZoomLevel] = useState<number>(1);
    const [importedImage, setImportedImage] = useState<string | null>(null);

    const {
        sendDrawing,
        sendCursorMove,
        clearCanvas,
        undo,
        redo,
        receiveDrawing,
        receiveClearCanvas,
        receiveUndo,
        receiveRedo,
        sendImageImport,
        receiveImageImport,
        userCount,
        connectedUsers,
        userId,
        isConnected,
        connectionStatus
    } = useRealtime();

    const handleImageImport = (imageData: string, fileName: string) => {
        setImportedImage(imageData);
        sendImageImport(imageData, fileName);
        console.log('Image imported and broadcasted:', fileName);
    };

    // Listen for image imports from other users
    React.useEffect(() => {
        const handleImageImport = (data: any) => {
            console.log('Received image import from other user:', data.fileName);
            setImportedImage(data.imageData);
        };

        // Register the event listener
        receiveImageImport(handleImageImport);

        // Cleanup function to remove the listener when component unmounts
        return () => {
            // Note: Socket.IO automatically handles cleanup, but we could add cleanup logic here if needed
        };
    }, [receiveImageImport]);

    return (
        <div className="app">
            <Toolbar
                selectedTool={selectedTool}
                selectedColor={selectedColor}
                penSize={penSize}
                fillShapes={fillShapes}
                zoomLevel={zoomLevel}
                onToolChange={setSelectedTool}
                onColorChange={setSelectedColor}
                onPenSizeChange={setPenSize}
                onFillToggle={() => setFillShapes(prev => !prev)}
                onZoomChange={setZoomLevel}
            />
            <div className="main-content">
                <div className="whiteboard-container">
                <Whiteboard
                    selectedTool={selectedTool}
                    selectedColor={selectedColor}
                    penSize={penSize}
                    importedImage={importedImage}
                    sendDrawing={sendDrawing}
                    sendCursorMove={sendCursorMove}
                    clearCanvas={clearCanvas}
                    undo={undo}
                    redo={redo}
                    receiveDrawing={receiveDrawing}
                    receiveClearCanvas={receiveClearCanvas}
                    receiveUndo={receiveUndo}
                    receiveRedo={receiveRedo}
                    receiveImageImport={receiveImageImport}
                    userCount={userCount}
                    connectedUsers={connectedUsers}
                    userId={userId}
                    isConnected={isConnected}
                    connectionStatus={connectionStatus}
                />
                </div>
                <Sidebar
                    onImageImport={handleImageImport}
                />
            </div>
        </div>
    );
};

export default App;
