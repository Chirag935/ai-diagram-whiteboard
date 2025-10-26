import { Request, Response } from 'express';
import User from '../models/user';
import { generateToken } from '../utils/auth';
import jwt from 'jsonwebtoken';

const SECRET_KEY = process.env.JWT_SECRET || 'your_secret_key';

const verifyToken = (token: string) => {
    return jwt.verify(token, SECRET_KEY) as jwt.JwtPayload;
};

declare global {
    namespace Express {
        interface Request {
            userId?: string;
        }
    }
}

export class AuthController {
    async register(req: Request, res: Response) {
        const { username, password, email } = req.body;
        // Logic for user registration
        const newUser = new User({ username, password, email });
        await newUser.save();
        res.status(201).json({ message: 'User registered successfully' });
    }

    async login(req: Request, res: Response) {
        const { username, password } = req.body;
        // Logic for user login
        const user = await User.findOne({ username });
        if (!user || user.password !== password) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        const token = generateToken(user._id.toString());
        res.status(200).json({ token });
    }

    async authenticate(req: Request, res: Response, next: Function) {
        const token = req.headers['authorization'];
        if (!token) {
            return res.status(403).json({ message: 'No token provided' });
        }
        try {
            const decoded = verifyToken(token);
            req.userId = decoded.id;
            next();
        } catch (error) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
    }
}