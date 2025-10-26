import React, { useState, useEffect, useRef } from 'react';
import { cleanDiagram } from '../services/aiClient';

interface SidebarProps {
    onImageImport: (imageData: string, fileName: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onImageImport }) => {
    const [isProcessing, setIsProcessing] = useState(false);

    const handleCleanDiagram = async () => {
        setIsProcessing(true);
        try {
            // Get canvas data (this would need to be passed from parent or accessed via ref)
            const canvas = document.getElementById('whiteboard') as HTMLCanvasElement;
            if (canvas) {
                const imageData = canvas.toDataURL('image/png');
                const cleanedImage = await cleanDiagram(imageData);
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
        } catch (error) {
            console.error('Failed to clean diagram:', error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleExport = () => {
        const canvas = document.getElementById('whiteboard') as HTMLCanvasElement;
        if (canvas) {
            const link = document.createElement('a');
            link.download = 'whiteboard-diagram.png';
            link.href = canvas.toDataURL();
            link.click();
        }
    };

    const handleClear = () => {
        const canvas = document.getElementById('whiteboard') as HTMLCanvasElement;
        const context = canvas?.getContext('2d');
        if (context && canvas) {
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.fillStyle = 'white';
            context.fillRect(0, 0, canvas.width, canvas.height);
        }
    };

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageImport = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const imageData = e.target?.result as string;
                onImageImport(imageData, file.name);
            };
            reader.readAsDataURL(file);
        }
        // Reset the input so the same file can be selected again
        event.target.value = '';
    };

    return (
        <div className="sidebar">
            <h2>Tools</h2>

            <div className="sidebar-section">
                <h3>Import & Export</h3>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                />
                <button
                    onClick={handleImageImport}
                    style={{
                        width: '100%',
                        marginBottom: '10px',
                        backgroundColor: '#17a2b8',
                        color: 'white',
                        fontWeight: 'bold',
                        borderRadius: '6px',
                        padding: '10px 0',
                        cursor: 'pointer',
                        transition: 'background-color 0.3s ease'
                    }}
                >
                    📷 Import Image
                </button>
            </div>

            <div className="sidebar-section">
                <h3>Actions</h3>
                <button
                    onClick={handleExport}
                    style={{ width: '100%', marginBottom: '10px' }}
                >
                    Export PNG
                </button>
                <button
                    onClick={handleClear}
                    style={{ width: '100%', backgroundColor: '#dc3545' }}
                >
                    Clear Canvas
                </button>
            </div>

            <div className="sidebar-section">
                <h3>Instructions</h3>
                <p>Use the toolbar to select drawing tools. Click and drag on the canvas to draw.</p>
                <p>Use "Import Image" to add background images that all users can see and collaborate on.</p>
            </div>
        </div>
    );
};

export default Sidebar;
