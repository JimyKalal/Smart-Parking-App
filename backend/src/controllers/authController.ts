import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/user';

class AuthController {
    public async register(req: Request, res: Response) {
        try {
            console.log('[AuthController] Register Request Body:', req.body);
            const { name, phone_number, email, password } = req.body;

            if (!name || !phone_number || !password) {
                console.log('[AuthController] Missing required fields');
                return res.status(400).json({ error: 'Name, phone number, and password are required' });
            }

            // Check if user exists by phone or email
            const userByPhone = await User.findOne({ where: { phone_number } });
            if (userByPhone) {
                console.log('[AuthController] User already exists with phone:', phone_number);
                return res.status(400).json({ error: 'User already exists with this phone number' });
            }

            if (email) {
                const userByEmail = await User.findOne({ where: { email } });
                if (userByEmail) {
                    console.log('[AuthController] User already exists with email:', email);
                    return res.status(400).json({ error: 'User already exists with this email' });
                }
            }

            console.log('[AuthController] Hashing password...');
            const hashedPassword = await bcrypt.hash(password, 10);

            console.log('[AuthController] Creating user in DB...');
            const user = await User.create({
                name,
                phone_number,
                email: email || null,
                password: hashedPassword,
                role: 'user',
                wallet_balance: 0,
                loyalty_points: 0,
                rating: 5.0,
                is_blocked: false
            });

            console.log('[AuthController] User created successfully. ID:', user.id);

            const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'your_jwt_secret_key', {
                expiresIn: '7d',
            });

            res.status(201).json({ user, token });
        } catch (error: any) {
            console.error('[AuthController] Registration Error Details:', error);

            if (error.name === 'SequelizeValidationError') {
                console.error('[AuthController] Validation Errors:', error.errors);
                return res.status(400).json({ error: error.errors.map((e: any) => e.message).join(', ') });
            }

            if (error.name === 'SequelizeUniqueConstraintError') {
                console.error('[AuthController] Unique Constraint Error:', error.errors);
                return res.status(400).json({ error: 'User with this detail already exists' });
            }

            res.status(500).json({
                error: 'Registration failed: ' + (error.message || 'Unknown server error'),
                details: process.env.NODE_ENV === 'development' ? error : undefined
            });
        }
    }

    public async login(req: Request, res: Response) {
        try {
            console.log('[AuthController] Login Request Body:', req.body);
            const { identifier, password } = req.body; // identifier can be email or phone

            if (!identifier || !password) {
                return res.status(400).json({ error: 'Identifier and password are required' });
            }

            // Determine if identifier is email or phone
            const isEmail = identifier.includes('@');
            const whereClause = isEmail ? { email: identifier } : { phone_number: identifier };

            const user = await User.findOne({ where: whereClause });
            if (!user) {
                console.log('[AuthController] User not found during login:', identifier);
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            console.log('[AuthController] User found. ID:', user.id);
            console.log('[AuthController] User object keys:', Object.keys(user.get({ plain: true })));
            console.log('[AuthController] Is password present in DB object?', !!user.password);

            if (!user.password) {
                console.error('[AuthController] ERROR: User object is missing password field!');
            }

            console.log('[AuthController] Comparing password:', password);
            console.log('[AuthController] Stored hash:', user.password);

            // Explicitly force string comparison to debug potential type issues
            const isPasswordValid = await bcrypt.compare(String(password), String(user.password));

            console.log('[AuthController] Password match result:', isPasswordValid);

            if (!isPasswordValid) {
                console.log('[AuthController] Invalid password for user:', identifier);
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'your_jwt_secret_key', {
                expiresIn: '7d',
            });

            console.log('[AuthController] User logged in successfully. ID:', user.id);
            res.status(200).json({ user, token });
        } catch (error: any) {
            console.error('[AuthController] Login Error:', error);
            res.status(500).json({ error: 'Login failed: ' + (error.message || 'Unknown server error') });
        }
    }
}

export default new AuthController();
