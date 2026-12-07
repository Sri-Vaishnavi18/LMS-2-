import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../../prisma/client.js';
const router = Router();
const PASSPORT_SIGNING_SECRET = process.env.PASSPORT_SIGNING_SECRET || process.env.JWT_SECRET || 'lms_passport_signing_secret_2026';
// GET /api/v1/passport/verify/:idNumber
// Public verification endpoint for employers scanning QR codes on job sites
router.get('/verify/:idNumber', async (req, res) => {
    try {
        const rawId = Array.isArray(req.params.idNumber) ? req.params.idNumber[0] : req.params.idNumber;
        const idNumber = decodeURIComponent(rawId);
        const user = await prisma.user.findUnique({
            where: { idNumber },
            include: { badges: true }
        });
        if (!user) {
            res.status(404).json({
                valid: false,
                error: `No verified credential found for ${idNumber}`
            });
            return;
        }
        const signedToken = jwt.sign({
            id: user.idNumber,
            name: user.name,
            trade: user.trade,
            level: user.level,
            safetyScore: user.safetyScore,
            kycVerified: user.kycVerified
        }, PASSPORT_SIGNING_SECRET, { expiresIn: '90d', issuer: 'LMS-Skill-India' });
        res.json({
            valid: true,
            cryptographicallySigned: true,
            signedToken,
            idNumber: user.idNumber,
            name: user.name,
            trade: user.trade,
            level: user.level,
            city: user.city,
            safetyScore: user.safetyScore,
            kycVerified: user.kycVerified,
            totalHours: user.hours,
            xp: user.xp,
            certifiedBadges: user.badges.map(b => ({
                name: b.name,
                level: b.level,
                signature: b.signature,
                date: b.date
            })),
            issuer: "National Skill Development Mission & Skill India Digital",
            verifiedAt: new Date().toISOString()
        });
    }
    catch (err) {
        res.status(500).json({ error: 'Verification check failed' });
    }
});
// GET /api/v1/passport/sign/:idNumber
// Generates a compact signed JWS/JWT token for embedding inside offline QR codes
router.get('/sign/:idNumber', async (req, res) => {
    try {
        const rawId = Array.isArray(req.params.idNumber) ? req.params.idNumber[0] : req.params.idNumber;
        const idNumber = decodeURIComponent(rawId);
        const user = await prisma.user.findUnique({ where: { idNumber } });
        if (!user) {
            res.status(404).json({ error: 'Worker passport not found' });
            return;
        }
        const token = jwt.sign({
            id: user.idNumber,
            name: user.name,
            trade: user.trade,
            level: user.level,
            safetyScore: user.safetyScore,
            kycVerified: user.kycVerified
        }, PASSPORT_SIGNING_SECRET, { expiresIn: '90d', issuer: 'LMS-Skill-India' });
        res.json({ success: true, token });
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to sign skill passport' });
    }
});
// POST /api/v1/passport/verify-token
// Verifies a compact signed QR token cryptographically
router.post('/verify-token', (req, res) => {
    try {
        const { token } = req.body;
        if (!token || typeof token !== 'string') {
            res.status(400).json({ valid: false, error: 'Signed passport token is required' });
            return;
        }
        const decoded = jwt.verify(token, PASSPORT_SIGNING_SECRET, { issuer: 'LMS-Skill-India' });
        res.json({
            valid: true,
            cryptographicallySigned: true,
            idNumber: decoded.id,
            name: decoded.name,
            trade: decoded.trade,
            level: decoded.level,
            safetyScore: decoded.safetyScore,
            kycVerified: decoded.kycVerified,
            issuer: "National Skill Development Mission & Skill India Digital",
            verifiedAt: new Date().toISOString()
        });
    }
    catch (err) {
        res.status(401).json({ valid: false, error: 'Invalid or tampered Skill Passport signature' });
    }
});
export const passportRouter = router;
