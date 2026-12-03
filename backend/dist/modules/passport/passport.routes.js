import { Router } from 'express';
import { prisma } from '../../prisma/client.js';
const router = Router();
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
        res.json({
            valid: true,
            idNumber: user.idNumber,
            name: user.name,
            trade: user.trade,
            level: user.level,
            safetyScore: user.safetyScore,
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
export const passportRouter = router;
