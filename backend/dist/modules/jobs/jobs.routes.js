import { Router } from 'express';
import { prisma } from '../../prisma/client.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
const router = Router();
// GET /api/v1/jobs?tradeId=...&city=...
router.get('/jobs', async (req, res) => {
    try {
        const tradeId = typeof req.query.tradeId === 'string' ? req.query.tradeId.toLowerCase() : '';
        const city = typeof req.query.city === 'string' ? req.query.city.toLowerCase() : '';
        const jobs = await prisma.jobOpportunity.findMany();
        const scored = jobs.map(job => {
            let matchScore = job.verifiedMatch;
            const isTradeMatch = tradeId && (job.tradeId.toLowerCase() === tradeId || job.tradeId === 'all');
            const isCityMatch = city && job.location.toLowerCase().includes(city.split(' ')[0]);
            if (isTradeMatch) {
                matchScore = Math.min(99, Math.max(matchScore, 95));
            }
            else if (tradeId) {
                matchScore = Math.max(55, matchScore - 20);
            }
            if (isCityMatch) {
                matchScore = Math.min(99, matchScore + 3);
            }
            return {
                ...job,
                verifiedMatch: matchScore,
                isTradeMatch: !!isTradeMatch
            };
        });
        // Sort trade matches first, then highest match score
        scored.sort((a, b) => Number(b.isTradeMatch) - Number(a.isTradeMatch) || b.verifiedMatch - a.verifiedMatch);
        res.json(scored);
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to fetch jobs' });
    }
});
// GET /api/v1/jobs/applications (Authenticated worker's persisted applications)
router.get('/jobs/applications', authMiddleware, async (req, res) => {
    try {
        const applications = await prisma.jobApplication.findMany({
            where: { userId: req.userId },
            include: { job: true },
            orderBy: { appliedAt: 'desc' }
        });
        res.json(applications);
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to fetch job applications' });
    }
});
// POST /api/v1/jobs/:id/apply
router.post('/jobs/:id/apply', authMiddleware, async (req, res) => {
    try {
        const jobId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const job = await prisma.jobOpportunity.findUnique({
            where: { id: jobId }
        });
        if (!job) {
            res.status(404).json({ error: 'Job not found' });
            return;
        }
        const user = await prisma.user.findUnique({ where: { id: req.userId } });
        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }
        // Persist in SQLite (idempotent upsert)
        const application = await prisma.jobApplication.upsert({
            where: {
                userId_jobId: {
                    userId: user.id,
                    jobId: job.id
                }
            },
            update: {},
            create: {
                userId: user.id,
                jobId: job.id,
                status: 'Applied'
            }
        });
        res.json({
            success: true,
            message: `Application saved for ${job.company} with verified Skill Passport ${user.idNumber}`,
            jobId: job.id,
            company: job.company,
            application
        });
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to submit application' });
    }
});
export const jobsRouter = router;
