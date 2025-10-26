"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cleanDiagram = void 0;
const axios_1 = __importDefault(require("axios"));
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5000/api/ai';
const cleanDiagram = async (diagramImage) => {
    try {
        const response = await axios_1.default.post(`${AI_SERVICE_URL}/clean`, { image: diagramImage });
        return response.data.cleanedImage;
    }
    catch (error) {
        console.error('Error cleaning diagram:', error);
        throw new Error('Failed to clean diagram');
    }
};
exports.cleanDiagram = cleanDiagram;
