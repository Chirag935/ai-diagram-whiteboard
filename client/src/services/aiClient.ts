import axios from 'axios';

const AI_SERVICE_URL = 'http://localhost:5000/api/ai'; // Update with your AI service URL

export const cleanDiagram = async (imageData: string): Promise<string> => {
    try {
        const response = await axios.post(`${AI_SERVICE_URL}/clean`, { diagramImage: imageData });
        return response.data.cleanedImage; // Assuming the response contains the cleaned image
    } catch (error) {
        console.error('Error cleaning diagram:', error);
        throw new Error('Failed to clean diagram');
    }
};
