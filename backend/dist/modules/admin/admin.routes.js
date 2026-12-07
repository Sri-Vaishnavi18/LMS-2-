import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { prisma } from '../../prisma/client.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
const router = Router();
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads', 'videos');
// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
// Admin Role Guard
async function adminOnly(req, res, next) {
    if (!req.userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user || user.role !== 'admin') {
        res.status(403).json({ error: 'Forbidden: Admin access required' });
        return;
    }
    next();
}
// GET /api/v1/admin/stats
router.get('/stats', authMiddleware, adminOnly, async (_req, res) => {
    try {
        const [users, tracks, shorts, jobs, pendingProofs] = await Promise.all([
            prisma.user.count(),
            prisma.skillTrack.count(),
            prisma.shortVideo.count(),
            prisma.jobOpportunity.count(),
            prisma.proofSubmission.count({ where: { status: 'Pending' } })
        ]);
        res.json({ users, tracks, shorts, jobs, pendingProofs });
    }
    catch {
        res.status(500).json({ error: 'Failed to load admin stats' });
    }
});
// POST /api/v1/admin/upload-video (Base64 video upload -> saved to /uploads/videos)
router.post('/upload-video', authMiddleware, adminOnly, async (req, res) => {
    try {
        const { filename, base64Data } = req.body;
        if (!base64Data || typeof base64Data !== 'string') {
            res.status(400).json({ error: 'Video file data is required' });
            return;
        }
        const cleanBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
        const buffer = Buffer.from(cleanBase64, 'base64');
        const ext = path.extname(filename || 'video.mp4').toLowerCase() || '.mp4';
        const allowedExts = ['.mp4', '.webm', '.mov', '.m4v'];
        const safeExt = allowedExts.includes(ext) ? ext : '.mp4';
        const outName = `vid_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${safeExt}`;
        const outPath = path.join(UPLOADS_DIR, outName);
        fs.writeFileSync(outPath, buffer);
        const host = req.get('host') || 'localhost:5000';
        const protocol = req.protocol || 'http';
        const url = `${protocol}://${host}/uploads/videos/${outName}`;
        res.json({ success: true, url, filename: outName, sizeBytes: buffer.length });
    }
    catch (err) {
        console.error('Video upload error:', err);
        res.status(500).json({ error: 'Failed to save uploaded video' });
    }
});
// POST /api/v1/admin/tracks (Create role-specific course / SkillTrack)
router.post('/tracks', authMiddleware, adminOnly, async (req, res) => {
    try {
        const { id, title, titleHi, tradeId, tag, modules, duration, xp, icon, color, bg, badge, activeLesson, videoUrl, sops, visualQuiz, checklist } = req.body;
        if (!title || !title.trim()) {
            res.status(400).json({ error: 'Course title is required' });
            return;
        }
        const trackId = id || `track-${Date.now()}`;
        const defaultSops = Array.isArray(sops) && sops.length > 0
            ? sops
            : [
                { step: 1, title: 'PPE & Pre-Check', desc: `Verify safety gear before starting ${title}.`, icon: 'verified_user' },
                { step: 2, title: 'Core Procedure', desc: activeLesson || `Follow standard SOP for ${title}.`, icon: 'build' }
            ];
        const defaultChecklist = Array.isArray(checklist) && checklist.length > 0
            ? checklist
            : [
                { id: `${trackId}-c1`, label: 'Wear required safety PPE', checked: false },
                { id: `${trackId}-c2`, label: 'Inspect tools and workspace', checked: false }
            ];
        const defaultQuiz = visualQuiz && visualQuiz.question
            ? visualQuiz
            : {
                question: `Which safety check is mandatory for ${title}?`,
                options: [
                    { id: 'a', name: 'Full PPE & Isolation Check', icon: 'verified_user', correct: true, tag: 'Correct SOP' },
                    { id: 'b', name: 'Skip Inspection', icon: 'warning', correct: false, tag: 'Unsafe' }
                ]
            };
        const created = await prisma.skillTrack.create({
            data: {
                id: trackId,
                title: title.trim(),
                titleHi: (titleHi || title).trim(),
                tradeId: tradeId || 'all',
                tag: (tag || `${(tradeId || 'ALL').toUpperCase()} SOP`).trim(),
                modules: Number(modules) || 4,
                duration: duration || '30 mins',
                xp: Number(xp) || 250,
                icon: icon || 'school',
                color: color || '#2563EB',
                bg: bg || 'rgba(37, 99, 235, 0.12)',
                badge: badge || 'NSQF Certified',
                activeLesson: activeLesson || 'Module 1: Safety & Core SOP',
                videoUrl: videoUrl || null,
                sops: JSON.stringify(defaultSops),
                visualQuiz: JSON.stringify(defaultQuiz),
                checklist: JSON.stringify(defaultChecklist)
            }
        });
        res.status(201).json({
            success: true,
            track: {
                ...created,
                sops: defaultSops,
                visualQuiz: defaultQuiz,
                checklist: defaultChecklist
            }
        });
    }
    catch (err) {
        console.error('Create track error:', err);
        res.status(500).json({ error: 'Failed to create course track' });
    }
});
// DELETE /api/v1/admin/tracks/:id
router.delete('/tracks/:id', authMiddleware, adminOnly, async (req, res) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        await prisma.skillTrack.delete({ where: { id } });
        res.json({ success: true });
    }
    catch {
        res.status(404).json({ error: 'Track not found' });
    }
});
// POST /api/v1/admin/shorts (Add pre-recorded or external video short)
router.post('/shorts', authMiddleware, adminOnly, async (req, res) => {
    try {
        const { title, trainer, org, category, tradeId, audioLang, xpReward, videoUrl, quiz } = req.body;
        if (!title || !title.trim()) {
            res.status(400).json({ error: 'Video title is required' });
            return;
        }
        const existing = await prisma.shortVideo.findMany({ select: { id: true } });
        const nextId = existing.length > 0 ? Math.max(...existing.map(e => e.id)) + 1 : 101;
        const defaultQuiz = quiz && quiz.question
            ? quiz
            : {
                question: `What is the key takeaway from "${title.trim()}"?`,
                options: ['Follow standard safety SOP', 'Skip safety gear', 'Work without inspection'],
                correct: 0,
                explanation: 'Always follow verified standard operating procedures on site.'
            };
        const created = await prisma.shortVideo.create({
            data: {
                id: nextId,
                title: title.trim(),
                trainer: (trainer || 'Kaushal Pro Instructor').trim(),
                org: (org || 'Skill India Academy').trim(),
                category: category || 'Safety First',
                tradeId: tradeId || 'all',
                categoryColor: '#2563EB',
                views: '120',
                likes: 1,
                shares: 0,
                audioLang: audioLang || 'हिन्दी / English',
                availableAudio: JSON.stringify(['हिन्दी', 'English', 'தமிழ்', 'తెలుగు']),
                xpReward: Number(xpReward) || 25,
                videoUrl: videoUrl || null,
                videoBgGradient: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                simulatedAnimation: 'safety',
                quiz: JSON.stringify(defaultQuiz)
            }
        });
        res.status(201).json({
            success: true,
            short: {
                ...created,
                availableAudio: JSON.parse(created.availableAudio),
                quiz: defaultQuiz
            }
        });
    }
    catch (err) {
        console.error('Create short error:', err);
        res.status(500).json({ error: 'Failed to create short video' });
    }
});
// DELETE /api/v1/admin/shorts/:id
router.delete('/shorts/:id', authMiddleware, adminOnly, async (req, res) => {
    try {
        const id = Number(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id);
        await prisma.shortVideo.delete({ where: { id } });
        res.json({ success: true });
    }
    catch {
        res.status(404).json({ error: 'Short video not found' });
    }
});
export const adminRouter = router;
