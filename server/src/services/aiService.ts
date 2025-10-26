import axios from 'axios';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5000/api/ai';

export const cleanDiagram = async (diagramImage: string): Promise<string> => {
    try {
        const response = await axios.post(`${AI_SERVICE_URL}/clean`, { diagramImage });
        return response.data.cleanedImage;
    } catch (error) {
        console.error('Error cleaning diagram:', error);
        throw new Error('Failed to clean diagram');
    }
};
