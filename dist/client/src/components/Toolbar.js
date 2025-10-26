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
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importStar(require("react"));
const Toolbar = ({ selectedTool, selectedColor, penSize, onToolChange, onColorChange, onPenSizeChange }) => {
    const [showSizeDropdown, setShowSizeDropdown] = (0, react_1.useState)(false);
    // Close dropdown when clicking outside
    (0, react_1.useEffect)(() => {
        const handleClickOutside = (event) => {
            if (showSizeDropdown && event.target instanceof HTMLElement && !event.target.closest('.size-dropdown-container')) {
                setShowSizeDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showSizeDropdown]);
    const colors = ['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500'];
    const penSizes = [1, 2, 5, 10, 15, 20, 25, 30, 35, 40];
    const getShapeExpansionInfo = (tool) => {
        switch (tool) {
            case 'rectangle':
                return 'Drag to expand width & height';
            case 'circle':
                return 'Drag to expand radius';
            case 'line':
                return 'Drag to extend length';
            case 'triangle':
                return 'Drag to expand triangle size';
            case 'star':
                return 'Drag to expand star size';
            case 'arrow':
                return 'Drag to extend arrow length';
            case 'text':
                return 'Click to add text';
            default:
                return '';
        }
    };
    return (react_1.default.createElement("div", { className: "toolbar" },
        react_1.default.createElement("div", { className: "tool-group" },
            react_1.default.createElement("button", { className: `tool-button ${selectedTool === 'pen' ? 'active' : ''}`, onClick: () => onToolChange('pen'), title: "Pen - Free drawing" }, "\u270F\uFE0F Pen"),
            react_1.default.createElement("button", { className: `tool-button ${selectedTool === 'eraser' ? 'active' : ''}`, onClick: () => onToolChange('eraser'), title: "Eraser - Remove content" }, "\uD83E\uDDFD Eraser"),
            react_1.default.createElement("button", { className: `tool-button ${selectedTool === 'rectangle' ? 'active' : ''}`, onClick: () => onToolChange('rectangle'), title: `Rectangle - ${getShapeExpansionInfo('rectangle')}` },
                "\u25A1 Rectangle",
                selectedTool === 'rectangle' && (react_1.default.createElement("span", { style: { fontSize: '10px', marginLeft: '5px', color: '#666' } }, "\u2194\u2195"))),
            react_1.default.createElement("button", { className: `tool-button ${selectedTool === 'circle' ? 'active' : ''}`, onClick: () => onToolChange('circle'), title: `Circle - ${getShapeExpansionInfo('circle')}` },
                "\u25CB Circle",
                selectedTool === 'circle' && (react_1.default.createElement("span", { style: { fontSize: '10px', marginLeft: '5px', color: '#666' } }, "\u2194"))),
            react_1.default.createElement("button", { className: `tool-button ${selectedTool === 'line' ? 'active' : ''}`, onClick: () => onToolChange('line'), title: `Line - ${getShapeExpansionInfo('line')}` },
                "\u2015 Line",
                selectedTool === 'line' && (react_1.default.createElement("span", { style: { fontSize: '10px', marginLeft: '5px', color: '#666' } }, "\u2194"))),
            react_1.default.createElement("button", { className: `tool-button ${selectedTool === 'triangle' ? 'active' : ''}`, onClick: () => onToolChange('triangle'), title: `Triangle - ${getShapeExpansionInfo('triangle')}` },
                "\u25B3 Triangle",
                selectedTool === 'triangle' && (react_1.default.createElement("span", { style: { fontSize: '10px', marginLeft: '5px', color: '#666' } }, "\u2194\u2195"))),
            react_1.default.createElement("button", { className: `tool-button ${selectedTool === 'star' ? 'active' : ''}`, onClick: () => onToolChange('star'), title: `Star - ${getShapeExpansionInfo('star')}` },
                "\u2B50 Star",
                selectedTool === 'star' && (react_1.default.createElement("span", { style: { fontSize: '10px', marginLeft: '5px', color: '#666' } }, "\u2194\u2195"))),
            react_1.default.createElement("button", { className: `tool-button ${selectedTool === 'arrow' ? 'active' : ''}`, onClick: () => onToolChange('arrow'), title: `Arrow - ${getShapeExpansionInfo('arrow')}` },
                "\u27A1\uFE0F Arrow",
                selectedTool === 'arrow' && (react_1.default.createElement("span", { style: { fontSize: '10px', marginLeft: '5px', color: '#666' } }, "\u2194"))),
            react_1.default.createElement("button", { className: `tool-button ${selectedTool === 'text' ? 'active' : ''}`, onClick: () => onToolChange('text'), title: `Text - ${getShapeExpansionInfo('text')}` },
                "\uD83D\uDCDD Text",
                selectedTool === 'text' && (react_1.default.createElement("span", { style: { fontSize: '10px', marginLeft: '5px', color: '#666' } }, "\u270F\uFE0F")))),
        react_1.default.createElement("div", { className: "color-group" },
            react_1.default.createElement("span", { className: "label" }, "\uD83C\uDFA8 Color:"),
            react_1.default.createElement("div", { className: "color-palette" }, colors.map(color => (react_1.default.createElement("button", { key: color, className: `color-button ${selectedColor === color ? 'active' : ''}`, style: { backgroundColor: color }, onClick: () => onColorChange(color), title: `Color: ${color}` }))))),
        react_1.default.createElement("div", { className: "size-group" },
            react_1.default.createElement("span", { className: "label" }, "\uD83D\uDCCF Size:"),
            react_1.default.createElement("div", { className: "size-dropdown-container", style: { position: 'relative' } },
                react_1.default.createElement("button", { className: "size-dropdown-button", onClick: () => setShowSizeDropdown(!showSizeDropdown), title: `Current size: ${penSize}px - Click to change`, style: {
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '8px 12px',
                        border: '2px solid #007bff',
                        borderRadius: '6px',
                        backgroundColor: '#f8f9fa',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        fontSize: '14px',
                        minWidth: '70px',
                        justifyContent: 'center',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                        transition: 'all 0.2s ease'
                    }, onMouseEnter: (e) => e.target.style.boxShadow = '0 2px 6px rgba(0,0,0,0.15)', onMouseLeave: (e) => e.target.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)' },
                    penSize,
                    "px \u25BC"),
                showSizeDropdown && (react_1.default.createElement("div", { className: "size-dropdown", style: {
                        position: 'absolute',
                        top: 'calc(100% + 4px)',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        backgroundColor: 'white',
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        zIndex: 1000,
                        maxHeight: '200px',
                        overflowY: 'auto',
                        width: '90px',
                        minWidth: '90px'
                    } }, penSizes.map(size => (react_1.default.createElement("button", { key: size, className: `size-option ${penSize === size ? 'active' : ''}`, onClick: () => {
                        onPenSizeChange(size);
                        setShowSizeDropdown(false);
                    }, title: `Size: ${size}px`, style: {
                        width: '100%',
                        padding: '10px 12px',
                        border: 'none',
                        backgroundColor: penSize === size ? '#007bff' : 'transparent',
                        color: penSize === size ? 'white' : '#333',
                        textAlign: 'center',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: penSize === size ? 'bold' : 'normal',
                        transition: 'all 0.2s ease',
                        borderBottom: size < penSizes[penSizes.length - 1] ? '1px solid #f0f0f0' : 'none'
                    }, onMouseEnter: (e) => {
                        if (penSize !== size) {
                            e.target.style.backgroundColor = '#f0f8ff';
                            e.target.style.color = '#007bff';
                        }
                    }, onMouseLeave: (e) => {
                        if (penSize !== size) {
                            e.target.style.backgroundColor = 'transparent';
                            e.target.style.color = '#333';
                        }
                    } },
                    size,
                    "px")))))))));
};
exports.default = Toolbar;
