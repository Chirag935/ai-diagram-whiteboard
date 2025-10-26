import React, { useState, useEffect } from 'react';

interface ToolbarProps {
    selectedTool: 'pen' | 'eraser' | 'rectangle' | 'circle' | 'line' | 'triangle' | 'star' | 'arrow' | 'text';
    selectedColor: string;
    penSize: number;
    fillShapes: boolean;
    zoomLevel: number;
    onToolChange: (tool: 'pen' | 'eraser' | 'rectangle' | 'circle' | 'line' | 'triangle' | 'star' | 'arrow' | 'text') => void;
    onColorChange: (color: string) => void;
    onPenSizeChange: (size: number) => void;
    onFillToggle: () => void;
    onZoomChange: (zoom: number) => void;
}

const Toolbar: React.FC<ToolbarProps> = ({
    selectedTool,
    selectedColor,
    penSize,
    onToolChange,
    onColorChange,
    onPenSizeChange
}) => {
    const [showSizeDropdown, setShowSizeDropdown] = useState(false);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (showSizeDropdown && event.target instanceof HTMLElement && !event.target.closest('.size-dropdown-container')) {
                setShowSizeDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showSizeDropdown]);

    const colors = ['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500'];
    const penSizes = [1, 2, 5, 10, 15, 20, 25, 30, 35, 40];

    const getShapeExpansionInfo = (tool: string) => {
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

    return (
        <div className="toolbar">
            <div className="tool-group">
                <button
                    className={`tool-button ${selectedTool === 'pen' ? 'active' : ''}`}
                    onClick={() => onToolChange('pen')}
                    title="Pen - Free drawing"
                >
                    ✏️ Pen
                </button>
                <button
                    className={`tool-button ${selectedTool === 'eraser' ? 'active' : ''}`}
                    onClick={() => onToolChange('eraser')}
                    title="Eraser - Remove content"
                >
                    🧽 Eraser
                </button>
                <button
                    className={`tool-button ${selectedTool === 'rectangle' ? 'active' : ''}`}
                    onClick={() => onToolChange('rectangle')}
                    title={`Rectangle - ${getShapeExpansionInfo('rectangle')}`}
                >
                    □ Rectangle
                    {selectedTool === 'rectangle' && (
                        <span style={{ fontSize: '10px', marginLeft: '5px', color: '#666' }}>
                            ↔↕
                        </span>
                    )}
                </button>
                <button
                    className={`tool-button ${selectedTool === 'circle' ? 'active' : ''}`}
                    onClick={() => onToolChange('circle')}
                    title={`Circle - ${getShapeExpansionInfo('circle')}`}
                >
                    ○ Circle
                    {selectedTool === 'circle' && (
                        <span style={{ fontSize: '10px', marginLeft: '5px', color: '#666' }}>
                            ↔
                        </span>
                    )}
                </button>
                <button
                    className={`tool-button ${selectedTool === 'line' ? 'active' : ''}`}
                    onClick={() => onToolChange('line')}
                    title={`Line - ${getShapeExpansionInfo('line')}`}
                >
                    ― Line
                    {selectedTool === 'line' && (
                        <span style={{ fontSize: '10px', marginLeft: '5px', color: '#666' }}>
                            ↔
                        </span>
                    )}
                </button>
                <button
                    className={`tool-button ${selectedTool === 'triangle' ? 'active' : ''}`}
                    onClick={() => onToolChange('triangle')}
                    title={`Triangle - ${getShapeExpansionInfo('triangle')}`}
                >
                    △ Triangle
                    {selectedTool === 'triangle' && (
                        <span style={{ fontSize: '10px', marginLeft: '5px', color: '#666' }}>
                            ↔↕
                        </span>
                    )}
                </button>
                <button
                    className={`tool-button ${selectedTool === 'star' ? 'active' : ''}`}
                    onClick={() => onToolChange('star')}
                    title={`Star - ${getShapeExpansionInfo('star')}`}
                >
                    ⭐ Star
                    {selectedTool === 'star' && (
                        <span style={{ fontSize: '10px', marginLeft: '5px', color: '#666' }}>
                            ↔↕
                        </span>
                    )}
                </button>
                <button
                    className={`tool-button ${selectedTool === 'arrow' ? 'active' : ''}`}
                    onClick={() => onToolChange('arrow')}
                    title={`Arrow - ${getShapeExpansionInfo('arrow')}`}
                >
                    ➡️ Arrow
                    {selectedTool === 'arrow' && (
                        <span style={{ fontSize: '10px', marginLeft: '5px', color: '#666' }}>
                            ↔
                        </span>
                    )}
                </button>
                <button
                    className={`tool-button ${selectedTool === 'text' ? 'active' : ''}`}
                    onClick={() => onToolChange('text')}
                    title={`Text - ${getShapeExpansionInfo('text')}`}
                >
                    📝 Text
                    {selectedTool === 'text' && (
                        <span style={{ fontSize: '10px', marginLeft: '5px', color: '#666' }}>
                            ✏️
                        </span>
                    )}
                </button>
            </div>

            <div className="color-group">
                <span className="label">🎨 Color:</span>
                <div className="color-palette">
                    {colors.map(color => (
                        <button
                            key={color}
                            className={`color-button ${selectedColor === color ? 'active' : ''}`}
                            style={{ backgroundColor: color }}
                            onClick={() => onColorChange(color)}
                            title={`Color: ${color}`}
                        />
                    ))}
                </div>
            </div>

            <div className="size-group">
                <span className="label">📏 Size:</span>
                <div className="size-dropdown-container" style={{ position: 'relative' }}>
                    <button
                        className="size-dropdown-button"
                        onClick={() => setShowSizeDropdown(!showSizeDropdown)}
                        title={`Current size: ${penSize}px - Click to change`}
                        style={{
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
                        }}
                        onMouseEnter={(e) => (e.target as HTMLButtonElement).style.boxShadow = '0 2px 6px rgba(0,0,0,0.15)'}
                        onMouseLeave={(e) => (e.target as HTMLButtonElement).style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)'}
                    >
                        {penSize}px ▼
                    </button>
                    {showSizeDropdown && (
                        <div
                            className="size-dropdown"
                            style={{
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
                            }}
                        >
                            {penSizes.map(size => (
                                <button
                                    key={size}
                                    className={`size-option ${penSize === size ? 'active' : ''}`}
                                    onClick={() => {
                                        onPenSizeChange(size);
                                        setShowSizeDropdown(false);
                                    }}
                                    title={`Size: ${size}px`}
                                    style={{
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
                                    }}
                                    onMouseEnter={(e) => {
                                        if (penSize !== size) {
                                            (e.target as HTMLButtonElement).style.backgroundColor = '#f0f8ff';
                                            (e.target as HTMLButtonElement).style.color = '#007bff';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (penSize !== size) {
                                            (e.target as HTMLButtonElement).style.backgroundColor = 'transparent';
                                            (e.target as HTMLButtonElement).style.color = '#333';
                                        }
                                    }}
                                >
                                    {size}px
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Toolbar;
