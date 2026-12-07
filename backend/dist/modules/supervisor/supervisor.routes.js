import { Router } from 'express';
import { prisma } from '../../prisma/client.js';
const router = Router();
// GET /api/v1/supervisor/workers (Site worker roster & compliance summary)
router.get('/workers', async (_req, res) => {
    try {
        const workers = await prisma.user.findMany({
            include: { badges: true },
            orderBy: { xp: 'desc' }
        });
        const formatted = workers.map(w => ({
            id: w.id,
            name: w.name,
            initials: w.initials,
            phoneNumber: w.phoneNumber,
            trade: w.trade,
            tradeId: w.tradeId,
            idNumber: w.idNumber,
            city: w.city,
            level: w.level,
            xp: w.xp,
            safetyScore: w.safetyScore,
            hours: w.hours,
            kycVerified: w.kycVerified,
            eShramId: w.eShramId,
            badgesCount: w.badges.length,
            trackProgress: JSON.parse(w.trackProgress || '{}')
        }));
        res.json(formatted);
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to fetch worker roster' });
    }
});
// GET /api/v1/supervisor/proofs (List all practical proof submissions for review)
router.get('/proofs', async (_req, res) => {
    try {
        const proofs = await prisma.proofSubmission.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        trade: true,
                        idNumber: true,
                        city: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(proofs);
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to fetch proof submissions' });
    }
});
// POST /api/v1/supervisor/proofs/:id/review (Approve or Reject a practical proof)
router.post('/proofs/:id/review', async (req, res) => {
    try {
        const proofId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const { status } = req.body;
        if (status !== 'Approved' && status !== 'Rejected') {
            res.status(400).json({ error: 'status must be Approved or Rejected' });
            return;
        }
        const existing = await prisma.proofSubmission.findUnique({ where: { id: proofId } });
        if (!existing) {
            res.status(404).json({ error: 'Proof submission not found' });
            return;
        }
        const updatedProof = await prisma.proofSubmission.update({
            where: { id: proofId },
            data: { status }
        });
        // Award XP to worker if newly approved
        if (status === 'Approved' && existing.status !== 'Approved') {
            await prisma.user.update({
                where: { id: existing.userId },
                data: {
                    xp: { increment: existing.xpAwarded }
                }
            });
        }
        res.json({
            success: true,
            proof: updatedProof
        });
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to review proof submission' });
    }
});
// POST /api/v1/supervisor/toolbox-talk (Log Morning Toolbox Talk batch attendance)
router.post('/toolbox-talk', async (req, res) => {
    try {
        const { supervisorName, topic, siteLocation, workerIds } = req.body;
        if (!topic || !Array.isArray(workerIds) || workerIds.length === 0) {
            res.status(400).json({ error: 'topic and at least 1 workerId are required' });
            return;
        }
        const log = await prisma.toolboxTalkLog.create({
            data: {
                supervisorName: supervisorName || 'Site Supervisor',
                topic,
                siteLocation: siteLocation || 'Main Site',
                workerIds: JSON.stringify(workerIds),
                workerCount: workerIds.length
            }
        });
        res.status(201).json({
            success: true,
            message: `Toolbox Talk logged for ${workerIds.length} workers!`,
            log: { ...log, workerIds }
        });
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to log toolbox talk' });
    }
});
// GET /api/v1/supervisor/toolbox-talks
router.get('/toolbox-talks', async (_req, res) => {
    try {
        const logs = await prisma.toolboxTalkLog.findMany({
            orderBy: { createdAt: 'desc' },
            take: 25
        });
        res.json(logs.map(l => ({
            ...l,
            workerIds: JSON.parse(l.workerIds || '[]')
        })));
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to fetch toolbox talk logs' });
    }
});
export const supervisorRouter = router;
