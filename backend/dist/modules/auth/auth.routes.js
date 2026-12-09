import { Router } from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { prisma } from '../../prisma/client.js';
const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'lms_super_secret_jwt_key_2026';
// Sliding-window IP rate limiter for auth endpoints (max 25 requests / 5 mins)
const AUTH_RATE_MAP = new Map();
function authRateLimit(req, res, next) {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const windowMs = 5 * 60 * 1000;
    const maxAttempts = 25;
    const timestamps = (AUTH_RATE_MAP.get(ip) || []).filter(t => now - t < windowMs);
    if (timestamps.length >= maxAttempts) {
        res.status(429).json({ error: 'Too many authentication attempts. Please wait a few minutes.' });
        return;
    }
    timestamps.push(now);
    AUTH_RATE_MAP.set(ip, timestamps);
    next();
}
router.use(authRateLimit);
function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${derived}`;
}
function verifyPassword(password, storedHash) {
    const parts = storedHash.split(':');
    if (parts.length !== 2)
        return false;
    const [salt, keyHex] = parts;
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length)
        return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
}
/**
 * POST /api/v1/auth/admin-login
 * Body: { username: string, password: string }
 */
router.post('/admin-login', async (req, res) => {
    const { username, password } = req.body;
    const cleanUser = (username || '').trim().toLowerCase();
    const cleanPhone = cleanUser.replace(/[^0-9]/g, '').slice(-10);
    if (!cleanUser || !password) {
        res.status(400).json({ error: 'Admin username/phone and password are required' });
        return;
    }
    // Lookup admin by phone number, or fallback to default admin phone when username === 'admin'
    const targetPhone = cleanUser === 'admin' ? '9999999999' : cleanPhone;
    let adminUser = targetPhone
        ? await prisma.user.findUnique({
            where: { phoneNumber: targetPhone },
            include: { badges: true }
        })
        : null;
    if (!adminUser && cleanUser === 'admin') {
        adminUser = await prisma.user.create({
            data: {
                phoneNumber: '9999999999',
                passwordHash: hashPassword('admin123'),
                name: 'Platform Admin',
                initials: 'PA',
                trade: 'Administrator',
                tradeId: 'all',
                idNumber: '#LMS-ADM-00001',
                city: 'New Delhi',
                level: 'System Admin',
                role: 'admin',
                xp: 0,
                xpMax: 1000,
                streak: 1,
                safetyScore: 100,
                hours: 0
            },
            include: { badges: true }
        });
    }
    if (!adminUser || adminUser.role !== 'admin') {
        res.status(401).json({ error: 'No admin account found for that username or mobile number.' });
        return;
    }
    const isPasswordMatch = adminUser.passwordHash && verifyPassword(password, adminUser.passwordHash);
    if (!isPasswordMatch) {
        res.status(401).json({ error: 'Invalid admin credentials. Please check and try again.' });
        return;
    }
    const token = jwt.sign({ userId: adminUser.id, phone: adminUser.phoneNumber, role: 'admin' }, JWT_SECRET, { expiresIn: '30d' });
    const { passwordHash: _ph, ...safeUser } = adminUser;
    res.json({
        success: true,
        token,
        user: {
            ...safeUser,
            trackProgress: JSON.parse(adminUser.trackProgress || '{}'),
            activeCourse: adminUser.activeCourse ? JSON.parse(adminUser.activeCourse) : null
        }
    });
});
/**
 * POST /api/v1/auth/admin-register
 * Body: { name: string, phone: string, password: string, city?: string }
 */
router.post('/admin-register', async (req, res) => {
    const { name, phone, password, city } = req.body;
    const cleanPhone = (phone || '').replace(/[^0-9]/g, '').slice(-10);
    if (!name || !name.trim()) {
        res.status(400).json({ error: 'Admin full name is required' });
        return;
    }
    if (!cleanPhone || cleanPhone.length < 10) {
        res.status(400).json({ error: 'Valid 10-digit mobile number is required' });
        return;
    }
    if (!password || typeof password !== 'string' || password.length < 4) {
        res.status(400).json({ error: 'Password must be at least 4 characters long' });
        return;
    }
    const existing = await prisma.user.findUnique({
        where: { phoneNumber: cleanPhone }
    });
    if (existing) {
        res.status(409).json({
            error: `An account already exists for +91 ${cleanPhone} (${existing.name}). Please sign in instead.`
        });
        return;
    }
    const nameParts = name.trim().split(' ').filter(Boolean);
    const initials = nameParts.length > 1
        ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
        : name.trim().slice(0, 2).toUpperCase();
    const randomId = '#LMS-ADM-' + Math.floor(10000 + Math.random() * 90000);
    const newAdmin = await prisma.user.create({
        data: {
            name: name.trim(),
            initials,
            phoneNumber: cleanPhone,
            passwordHash: hashPassword(password),
            trade: 'Administrator',
            tradeId: 'all',
            idNumber: randomId,
            city: city || 'New Delhi',
            level: 'System Admin',
            role: 'admin',
            xp: 0,
            xpMax: 1000,
            streak: 1,
            safetyScore: 100,
            hours: 0,
            trackProgress: JSON.stringify({})
        },
        include: { badges: true }
    });
    const token = jwt.sign({ userId: newAdmin.id, phone: newAdmin.phoneNumber, role: 'admin' }, JWT_SECRET, { expiresIn: '30d' });
    const { passwordHash: _ph, ...safeAdmin } = newAdmin;
    res.status(201).json({
        success: true,
        token,
        user: {
            ...safeAdmin,
            trackProgress: {},
            activeCourse: null
        }
    });
});
/**
 * POST /api/v1/auth/login
 * Body: { phone: string, password: string }
 */
router.post('/login', async (req, res) => {
    const { phone, password } = req.body;
    const cleanPhone = (phone || '').replace(/[^0-9]/g, '').slice(-10);
    if (!cleanPhone || cleanPhone.length < 10) {
        res.status(400).json({ error: 'Please provide a valid 10-digit mobile number' });
        return;
    }
    if (!password || typeof password !== 'string') {
        res.status(400).json({ error: 'Please enter your password' });
        return;
    }
    const user = await prisma.user.findUnique({
        where: { phoneNumber: cleanPhone },
        include: { badges: true }
    });
    if (!user) {
        res.status(404).json({
            error: `No worker account registered for +91 ${cleanPhone}. Please switch to New Worker registration.`,
            needsRegistration: true
        });
        return;
    }
    if (!user.passwordHash || !verifyPassword(password, user.passwordHash)) {
        res.status(401).json({ error: 'Incorrect password. Please check and try again.' });
        return;
    }
    const token = jwt.sign({ userId: user.id, phone: user.phoneNumber }, JWT_SECRET, { expiresIn: '30d' });
    const { passwordHash: _ph, ...safeUser } = user;
    res.json({
        success: true,
        token,
        user: {
            ...safeUser,
            trackProgress: JSON.parse(user.trackProgress || '{}'),
            activeCourse: user.activeCourse ? JSON.parse(user.activeCourse) : null
        }
    });
});
/**
 * POST /api/v1/auth/register
 * Body: { name, phone, password, trade, tradeId, city, level }
 */
router.post('/register', async (req, res) => {
    const { name, phone, password, trade, tradeId, city, level } = req.body;
    const cleanPhone = (phone || '').replace(/[^0-9]/g, '').slice(-10);
    if (!name || !name.trim()) {
        res.status(400).json({ error: 'Full name is required' });
        return;
    }
    if (!cleanPhone || cleanPhone.length < 10) {
        res.status(400).json({ error: 'Valid 10-digit mobile number is required' });
        return;
    }
    if (!password || typeof password !== 'string' || password.length < 4) {
        res.status(400).json({ error: 'Password must be at least 4 characters long' });
        return;
    }
    // Duplicate check
    const existing = await prisma.user.findUnique({
        where: { phoneNumber: cleanPhone }
    });
    if (existing) {
        res.status(409).json({
            error: `An account already exists for +91 ${cleanPhone} (${existing.name}). Please sign in instead.`
        });
        return;
    }
    const nameParts = name.trim().split(' ').filter(Boolean);
    const initials = nameParts.length > 1
        ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
        : name.trim().slice(0, 2).toUpperCase();
    const randomId = '#LMS-IND-' + Math.floor(10000 + Math.random() * 90000);
    const initialTrackProgress = {
        'track-safety': 0,
        'track-electric': 0,
        'track-logistics': 0,
        'track-construction': 0,
        'track-finance': 0
    };
    const initialActiveCourse = {
        id: "track-electric",
        title: `${trade || 'Industrial'} Diagnostics & Safety Standard`,
        moduleCurrent: 1,
        moduleTotal: 5,
        moduleTitle: "Basic Equipment Safety & Standard Tools",
        progress: 0
    };
    const newUser = await prisma.user.create({
        data: {
            name: name.trim(),
            initials,
            phoneNumber: cleanPhone,
            passwordHash: hashPassword(password),
            trade: trade || 'Electrician',
            tradeId: tradeId || 'electrician',
            idNumber: randomId,
            city: city || 'Delhi NCR',
            level: level || 'NSQF L1 Certified',
            xp: 100,
            xpMax: 1000,
            streak: 1,
            safetyScore: 100,
            hours: 0,
            trackProgress: JSON.stringify(initialTrackProgress),
            activeCourse: JSON.stringify(initialActiveCourse),
            badges: {
                create: [
                    { badgeId: 'rookie', name: 'Rookie Learner', icon: 'school', level: 'Level 1', date: 'Joined Today', signature: 'SIG_NSQF_ROOKIE' },
                    { id: undefined, badgeId: 'welcome', name: 'Skill India Registered', icon: 'verified', level: 'Verified', date: 'Nov 2026', signature: 'SIG_NSQF_SKILL_INDIA' }
                ]
            }
        },
        include: { badges: true }
    });
    const token = jwt.sign({ userId: newUser.id, phone: newUser.phoneNumber }, JWT_SECRET, { expiresIn: '30d' });
    const { passwordHash: _ph, ...safeUser } = newUser;
    res.status(201).json({
        success: true,
        token,
        user: {
            ...safeUser,
            trackProgress: initialTrackProgress,
            activeCourse: initialActiveCourse
        }
    });
});
export const authRouter = router;
