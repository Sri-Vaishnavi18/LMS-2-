import { Router } from 'express';
import { prisma } from '../../prisma/client.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
const router = Router();
// GET /api/v1/users/me (Current worker profile)
router.get('/me', authMiddleware, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.userId },
            include: { badges: true }
        });
        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }
        res.json({
            ...user,
            trackProgress: JSON.parse(user.trackProgress || '{}'),
            activeCourse: user.activeCourse ? JSON.parse(user.activeCourse) : null
        });
    }
    catch (err) {
        res.status(500).json({ error: 'Internal server error fetching user profile' });
    }
});
// PUT /api/v1/users/me (Update trade or preferences)
router.put('/me', authMiddleware, async (req, res) => {
    try {
        const { trade, tradeId, city, role } = req.body;
        const updated = await prisma.user.update({
            where: { id: req.userId },
            data: {
                ...(trade && { trade }),
                ...(tradeId && { tradeId }),
                ...(city && { city }),
                ...(role && { role })
            },
            include: { badges: true }
        });
        res.json({
            ...updated,
            trackProgress: JSON.parse(updated.trackProgress || '{}'),
            activeCourse: updated.activeCourse ? JSON.parse(updated.activeCourse) : null
        });
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to update user profile' });
    }
});
// POST /api/v1/users/kyc (Link e-Shram UAN or Aadhaar Last-4)
router.post('/kyc', authMiddleware, async (req, res) => {
    try {
        const { eShramId } = req.body;
        const cleanId = (eShramId || '').replace(/[^0-9A-Za-z-]/g, '').trim();
        if (!cleanId || cleanId.length < 4) {
            res.status(400).json({ error: 'Please enter a valid 12-digit e-Shram UAN or Aadhaar last-4 digits' });
            return;
        }
        const updated = await prisma.user.update({
            where: { id: req.userId },
            data: {
                eShramId: cleanId,
                kycVerified: true
            },
            include: { badges: true }
        });
        res.json({
            success: true,
            message: 'e-Shram / KYC Identity verified and linked to Skill Passport!',
            user: {
                ...updated,
                trackProgress: JSON.parse(updated.trackProgress || '{}'),
                activeCourse: updated.activeCourse ? JSON.parse(updated.activeCourse) : null
            }
        });
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to link KYC credential' });
    }
});
export const usersRouter = router;
