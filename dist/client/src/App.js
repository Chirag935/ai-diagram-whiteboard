"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importStar(require("react"));
const Whiteboard_1 = __importDefault(require("./components/Whiteboard"));
const Toolbar_1 = __importDefault(require("./components/Toolbar"));
const Sidebar_1 = __importDefault(require("./components/Sidebar"));
const useRealtime_1 = __importDefault(require("./hooks/useRealtime"));
require("./styles/main.css");
const App = () => {
    const [selectedTool, setSelectedTool] = (0, react_1.useState)('pen');
    const [selectedColor, setSelectedColor] = (0, react_1.useState)('#000000');
    const [penSize, setPenSize] = (0, react_1.useState)(2);
    const [fillShapes, setFillShapes] = (0, react_1.useState)(false);
    const [zoomLevel, setZoomLevel] = (0, react_1.useState)(1);
    const [importedImage, setImportedImage] = (0, react_1.useState)(null);
    const { sendDrawing, sendCursorMove, clearCanvas, undo, redo, receiveDrawing, receiveClearCanvas, receiveUndo, receiveRedo, sendImageImport, receiveImageImport, userCount, connectedUsers, userId, isConnected, connectionStatus } = (0, useRealtime_1.default)();
    const handleImageImport = (imageData, fileName) => {
        setImportedImage(imageData);
        sendImageImport(imageData, fileName);
        console.log('Image imported and broadcasted:', fileName);
    };
    // Listen for image imports from other users
    react_1.default.useEffect(() => {
        const handleImageImport = (data) => {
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
    return (react_1.default.createElement("div", { className: "app" },
        react_1.default.createElement(Toolbar_1.default, { selectedTool: selectedTool, selectedColor: selectedColor, penSize: penSize, fillShapes: fillShapes, zoomLevel: zoomLevel, onToolChange: setSelectedTool, onColorChange: setSelectedColor, onPenSizeChange: setPenSize, onFillToggle: () => setFillShapes(prev => !prev), onZoomChange: setZoomLevel }),
        react_1.default.createElement("div", { className: "main-content" },
            react_1.default.createElement("div", { className: "whiteboard-container" },
                react_1.default.createElement(Whiteboard_1.default, { selectedTool: selectedTool, selectedColor: selectedColor, penSize: penSize, importedImage: importedImage, sendDrawing: sendDrawing, sendCursorMove: sendCursorMove, clearCanvas: clearCanvas, undo: undo, redo: redo, receiveDrawing: receiveDrawing, receiveClearCanvas: receiveClearCanvas, receiveUndo: receiveUndo, receiveRedo: receiveRedo, receiveImageImport: receiveImageImport, userCount: userCount, connectedUsers: connectedUsers, userId: userId, isConnected: isConnected, connectionStatus: connectionStatus })),
            react_1.default.createElement(Sidebar_1.default, { onImageImport: handleImageImport }))));
};
exports.default = App;
