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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importStar(require("react"));
const aiClient_1 = require("../services/aiClient");
const Sidebar = ({ onImageImport }) => {
    const [isProcessing, setIsProcessing] = (0, react_1.useState)(false);
    const handleCleanDiagram = () => __awaiter(void 0, void 0, void 0, function* () {
        setIsProcessing(true);
        try {
            // Get canvas data (this would need to be passed from parent or accessed via ref)
            const canvas = document.getElementById('whiteboard');
            if (canvas) {
                const imageData = canvas.toDataURL('image/png');
                const cleanedImage = yield (0, aiClient_1.cleanDiagram)(imageData);
                console.log('Diagram cleaned:', cleanedImage);
                // Update the canvas with the cleaned image
                if (cleanedImage) {
                    const context = canvas.getContext('2d');
                    if (context) {
                        const img = new Image();
                        img.crossOrigin = 'anonymous';
                        img.onload = () => {
                            context.clearRect(0, 0, canvas.width, canvas.height);
                            context.drawImage(img, 0, 0, canvas.width, canvas.height);
                        };
                        img.src = cleanedImage;
                    }
                }
            }
        }
        catch (error) {
            console.error('Failed to clean diagram:', error);
        }
        finally {
            setIsProcessing(false);
        }
    });
    const handleExport = () => {
        const canvas = document.getElementById('whiteboard');
        if (canvas) {
            const link = document.createElement('a');
            link.download = 'whiteboard-diagram.png';
            link.href = canvas.toDataURL();
            link.click();
        }
    };
    const handleClear = () => {
        const canvas = document.getElementById('whiteboard');
        const context = canvas === null || canvas === void 0 ? void 0 : canvas.getContext('2d');
        if (context && canvas) {
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.fillStyle = 'white';
            context.fillRect(0, 0, canvas.width, canvas.height);
        }
    };
    const fileInputRef = (0, react_1.useRef)(null);
    const handleImageImport = () => {
        var _a;
        (_a = fileInputRef.current) === null || _a === void 0 ? void 0 : _a.click();
    };
    const handleFileChange = (event) => {
        var _a;
        const file = (_a = event.target.files) === null || _a === void 0 ? void 0 : _a[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                var _a;
                const imageData = (_a = e.target) === null || _a === void 0 ? void 0 : _a.result;
                onImageImport(imageData, file.name);
            };
            reader.readAsDataURL(file);
        }
        // Reset the input so the same file can be selected again
        event.target.value = '';
    };
    return (react_1.default.createElement("div", { className: "sidebar" },
        react_1.default.createElement("h2", null, "Tools"),
        react_1.default.createElement("div", { className: "sidebar-section" },
            react_1.default.createElement("h3", null, "Import & Export"),
            react_1.default.createElement("input", { ref: fileInputRef, type: "file", accept: "image/*", onChange: handleFileChange, style: { display: 'none' } }),
            react_1.default.createElement("button", { onClick: handleImageImport, style: {
                    width: '100%',
                    marginBottom: '10px',
                    backgroundColor: '#17a2b8',
                    color: 'white',
                    fontWeight: 'bold',
                    borderRadius: '6px',
                    padding: '10px 0',
                    cursor: 'pointer',
                    transition: 'background-color 0.3s ease'
                } }, "\uD83D\uDCF7 Import Image")),
        react_1.default.createElement("div", { className: "sidebar-section" },
            react_1.default.createElement("h3", null, "Actions"),
            react_1.default.createElement("button", { onClick: handleExport, style: { width: '100%', marginBottom: '10px' } }, "Export PNG"),
            react_1.default.createElement("button", { onClick: handleClear, style: { width: '100%', backgroundColor: '#dc3545' } }, "Clear Canvas")),
        react_1.default.createElement("div", { className: "sidebar-section" },
            react_1.default.createElement("h3", null, "Instructions"),
            react_1.default.createElement("p", null, "Use the toolbar to select drawing tools. Click and drag on the canvas to draw."),
            react_1.default.createElement("p", null, "Use \"Import Image\" to add background images that all users can see and collaborate on."))));
};
exports.default = Sidebar;
