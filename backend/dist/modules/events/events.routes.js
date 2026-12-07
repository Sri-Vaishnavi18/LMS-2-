import { Router } from 'express';
import { prisma } from '../../prisma/client.js';
const router = Router();
const ALLOWED_EVENTS = new Set([
    'onboarding_completed',
    'sop_checklist_completed',
    'qr_passport_shared',
    'job_applied_verified'
]);
// POST /api/v1/events
router.post('/', async (req, res) => {
    try {
        const { eventName, userId, metadata } = req.body;
        if (!eventName || typeof eventName !== 'string') {
            res.status(400).json({ error: 'eventName is required' });
            return;
        }
        const cleanEvent = ALLOWED_EVENTS.has(eventName) ? eventName : eventName.slice(0, 64);
        const record = await prisma.analyticsEvent.create({
            data: {
                eventName: cleanEvent,
                userId: userId || null,
                metadata: metadata ? JSON.stringify(metadata) : null
            }
        });
        res.status(201).json({ success: true, event: record });
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to log analytics event' });
    }
});
// GET /api/v1/events/summary
router.get('/summary', async (_req, res) => {
    try {
        const events = await prisma.analyticsEvent.findMany({
            orderBy: { createdAt: 'desc' },
            take: 500
        });
        const counts = {
            onboarding_completed: 0,
            sop_checklist_completed: 0,
            qr_passport_shared: 0,
            job_applied_verified: 0
        };
        for (const ev of events) {
            counts[ev.eventName] = (counts[ev.eventName] || 0) + 1;
        }
        res.json({
            totalEvents: events.length,
            funnel: counts,
            recent: events.slice(0, 10)
        });
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to fetch analytics summary' });
    }
});
export const eventsRouter = router;
