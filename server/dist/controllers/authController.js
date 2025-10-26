"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const user_1 = __importDefault(require("../models/user"));
const auth_1 = require("../utils/auth");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const SECRET_KEY = process.env.JWT_SECRET || 'your_secret_key';
const verifyToken = (token) => {
    return jsonwebtoken_1.default.verify(token, SECRET_KEY);
};
class AuthController {
    async register(req, res) {
        const { username, password, email } = req.body;
        // Logic for user registration
        const newUser = new user_1.default({ username, password, email });
        await newUser.save();
        res.status(201).json({ message: 'User registered successfully' });
    }
    async login(req, res) {
        const { username, password } = req.body;
        // Logic for user login
        const user = await user_1.default.findOne({ username });
        if (!user || user.password !== password) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        const token = (0, auth_1.generateToken)(user._id.toString());
        res.status(200).json({ token });
    }
    async authenticate(req, res, next) {
        const token = req.headers['authorization'];
        if (!token) {
            return res.status(403).json({ message: 'No token provided' });
        }
        try {
            const decoded = verifyToken(token);
            req.userId = decoded.id;
            next();
        }
        catch (error) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
    }
}
exports.AuthController = AuthController;
