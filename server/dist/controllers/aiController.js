"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const aiService_1 = require("../services/aiService");
class AIController {
    async clean(req, res) {
        try {
            const { diagramImage } = req.body;
            const cleanedImage = await (0, aiService_1.cleanDiagram)(diagramImage);
            res.status(200).json({ cleanedImage });
        }
        catch (error) {
            res.status(500).json({ error: 'Failed to clean diagram' });
        }
    }
}
exports.default = new AIController();
