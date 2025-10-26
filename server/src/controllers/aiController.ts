import { Request, Response } from 'express';
import { cleanDiagram } from '../services/aiService';

class AIController {
    async clean(req: Request, res: Response): Promise<void> {
        try {
            const { diagramImage } = req.body;
            const cleanedImage = await cleanDiagram(diagramImage);
            res.status(200).json({ cleanedImage });
        } catch (error) {
            res.status(500).json({ error: 'Failed to clean diagram' });
        }
    }
}

export default new AIController();