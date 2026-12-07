import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { prisma } from '../../prisma/client.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
const router = Router();
const PROOFS_DIR = path.resolve(process.cwd(), 'uploads', 'proofs');
if (!fs.existsSync(PROOFS_DIR)) {
    fs.mkdirSync(PROOFS_DIR, { recursive: true });
}
// GET /api/v1/tracks (List all skill tracks)
router.get('/tracks', async (_req, res) => {
    try {
        const tracks = await prisma.skillTrack.findMany();
        const parsed = tracks.map(t => ({
            ...t,
            sops: JSON.parse(t.sops || '[]'),
            visualQuiz: JSON.parse(t.visualQuiz || '{}'),
            checklist: JSON.parse(t.checklist || '[]')
        }));
        res.json(parsed);
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to fetch skill tracks' });
    }
});
// GET /api/v1/tracks/:id
router.get('/tracks/:id', async (req, res) => {
    try {
        const trackId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const track = await prisma.skillTrack.findUnique({
            where: { id: trackId }
        });
        if (!track) {
            res.status(404).json({ error: 'Track not found' });
            return;
        }
        res.json({
            ...track,
            sops: JSON.parse(track.sops || '[]'),
            visualQuiz: JSON.parse(track.visualQuiz || '{}'),
            checklist: JSON.parse(track.checklist || '[]')
        });
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to fetch track' });
    }
});
// POST /api/v1/progress/sync (Batch offline sync of completed SOPs, quizzes & XP)
router.post('/progress/sync', authMiddleware, async (req, res) => {
    try {
        const { trackId, progress, xpEarned } = req.body;
        const user = await prisma.user.findUnique({ where: { id: req.userId } });
        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }
        const currentTrackProgress = JSON.parse(user.trackProgress || '{}');
        if (trackId && typeof progress === 'number') {
            currentTrackProgress[trackId] = Math.min(100, Math.max(currentTrackProgress[trackId] || 0, progress));
        }
        const newXp = user.xp + (typeof xpEarned === 'number' ? xpEarned : 0);
        const updated = await prisma.user.update({
            where: { id: req.userId },
            data: {
                trackProgress: JSON.stringify(currentTrackProgress),
                xp: newXp
            },
            include: { badges: true }
        });
        res.json({
            success: true,
            user: {
                ...updated,
                trackProgress: currentTrackProgress,
                activeCourse: updated.activeCourse ? JSON.parse(updated.activeCourse) : null
            }
        });
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to sync progress' });
    }
});
// GET /api/v1/shorts (Micro-learning video feed)
router.get('/shorts', async (_req, res) => {
    try {
        const shorts = await prisma.shortVideo.findMany();
        const parsed = shorts.map(s => ({
            ...s,
            availableAudio: JSON.parse(s.availableAudio || '[]'),
            quiz: JSON.parse(s.quiz || '{}')
        }));
        res.json(parsed);
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to fetch shorts' });
    }
});
// POST /api/v1/learning/complete-step
// Server-side transactional XP & Badge integrity (never trusts raw client XP deltas)
const ACTION_REWARDS = {
    checklist: { xp: 20, minProgress: 35 },
    quiz: { xp: 50, minProgress: 50 },
    lesson: { xp: 30, minProgress: 60 },
    short_quiz: { xp: 20, minProgress: 0 }
};
router.post('/learning/complete-step', authMiddleware, async (req, res) => {
    try {
        const { trackId, action, progress } = req.body;
        const reward = ACTION_REWARDS[action];
        if (!reward) {
            res.status(400).json({ error: 'Invalid learning action type' });
            return;
        }
        const updated = await prisma.$transaction(async (tx) => {
            const user = await tx.user.findUnique({
                where: { id: req.userId },
                include: { badges: true }
            });
            if (!user)
                throw new Error('USER_NOT_FOUND');
            const trackProg = JSON.parse(user.trackProgress || '{}');
            if (trackId) {
                const requestedProg = typeof progress === 'number' ? progress : reward.minProgress;
                trackProg[trackId] = Math.min(100, Math.max(trackProg[trackId] || 0, requestedProg));
            }
            const nextXp = user.xp + reward.xp;
            // Automatic server-side badge unlock at 100% track completion
            if (trackId && trackProg[trackId] >= 100) {
                const badgeId = `master-${trackId}`;
                const hasBadge = user.badges.some(b => b.badgeId === badgeId);
                if (!hasBadge) {
                    await tx.userBadge.create({
                        data: {
                            userId: user.id,
                            badgeId,
                            name: `${trackId.replace('track-', '').toUpperCase()} Certified`,
                            icon: 'verified',
                            level: 'Grade A',
                            date: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
                            signature: `SIG_SERVER_${trackId.toUpperCase()}`
                        }
                    });
                }
            }
            return tx.user.update({
                where: { id: user.id },
                data: {
                    xp: nextXp,
                    trackProgress: JSON.stringify(trackProg)
                },
                include: { badges: true }
            });
        });
        res.json({
            success: true,
            xpAwarded: reward.xp,
            user: {
                ...updated,
                trackProgress: JSON.parse(updated.trackProgress || '{}'),
                activeCourse: updated.activeCourse ? JSON.parse(updated.activeCourse) : null
            }
        });
    }
    catch (err) {
        if (err?.message === 'USER_NOT_FOUND') {
            res.status(404).json({ error: 'User not found' });
            return;
        }
        res.status(500).json({ error: 'Failed to complete learning step' });
    }
});
// POST /api/v1/learning/proof (Submit practical site photo proof-of-work saved to uploads/proofs/)
router.post('/learning/proof', authMiddleware, async (req, res) => {
    try {
        const { trackId, trackTitle, imageData, notes } = req.body;
        if (!trackId || !imageData) {
            res.status(400).json({ error: 'trackId and imageData are required' });
            return;
        }
        let storedImageUrl = imageData;
        const dataUriMatch = typeof imageData === 'string' && imageData.match(/^data:image\/(\w+);base64,(.+)$/);
        if (dataUriMatch) {
            const ext = dataUriMatch[1] === 'jpeg' ? 'jpg' : dataUriMatch[1];
            const buffer = Buffer.from(dataUriMatch[2], 'base64');
            const filename = `proof-${Date.now()}-${Math.round(Math.random() * 1e6)}.${ext}`;
            fs.writeFileSync(path.join(PROOFS_DIR, filename), buffer);
            storedImageUrl = `/uploads/proofs/${filename}`;
        }
        const proof = await prisma.proofSubmission.create({
            data: {
                userId: req.userId,
                trackId,
                trackTitle: trackTitle || trackId,
                imageData: storedImageUrl,
                notes: notes || '',
                status: 'Pending',
                xpAwarded: 75
            }
        });
        res.status(201).json({
            success: true,
            message: 'Practical site proof submitted for supervisor verification!',
            proof
        });
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to submit proof-of-work' });
    }
});
// GET /api/v1/learning/proofs (List worker's submitted proofs)
router.get('/learning/proofs', authMiddleware, async (req, res) => {
    try {
        const proofs = await prisma.proofSubmission.findMany({
            where: { userId: req.userId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(proofs);
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to fetch proofs' });
    }
});
export const learningRouter = router;
