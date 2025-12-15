import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { config } from '../../config/env';

import { AuthRequest } from '../../middleware/auth.middleware';

// Mock User DB
interface User {
    id: number;
    email: string;
    password?: string;
    role: string;
}

const users: User[] = [];

export const register = async (req: Request, res: Response) => {
    const { email, password, role } = req.body;

    if (users.find(u => u.email === email)) {
        return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser: User = { id: Date.now(), email, password: hashedPassword, role: role || 'viewer' };
    users.push(newUser);

    const token = jwt.sign({ id: newUser.id, role: newUser.role }, config.jwtSecret, { expiresIn: '24h' });
    res.status(201).json({ token, user: { id: newUser.id, email, role: newUser.role } });
};

export const login = async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email);

    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, config.jwtSecret, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
};

export const getMe = (req: AuthRequest, res: Response) => {
    res.json(req.user);
};
