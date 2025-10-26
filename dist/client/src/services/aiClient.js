"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cleanDiagram = void 0;
const axios_1 = __importDefault(require("axios"));
const AI_SERVICE_URL = 'http://localhost:5000/api/ai'; // Update with your AI service URL
const cleanDiagram = (imageData) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const response = yield axios_1.default.post(`${AI_SERVICE_URL}/clean`, { diagramImage: imageData });
        return response.data.cleanedImage; // Assuming the response contains the cleaned image
    }
    catch (error) {
        console.error('Error cleaning diagram:', error);
        throw new Error('Failed to clean diagram');
    }
});
exports.cleanDiagram = cleanDiagram;
