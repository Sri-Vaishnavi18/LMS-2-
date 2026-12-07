import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { authRouter } from './modules/auth/auth.routes.js';
import { usersRouter } from './modules/users/users.routes.js';
import { learningRouter } from './modules/learning/learning.routes.js';
import { jobsRouter } from './modules/jobs/jobs.routes.js';
import { passportRouter } from './modules/passport/passport.routes.js';
import { supervisorRouter } from './modules/supervisor/supervisor.routes.js';
import { adminRouter } from './modules/admin/admin.routes.js';
import { eventsRouter } from './modules/events/events.routes.js';
dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;
// Middleware
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '50mb' }));
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));
// Health check
app.get('/api/health', (_req, res) => {
    res.json({
        status: 'online',
        version: '1.0.0',
        service: 'LMS API',
        timestamp: new Date().toISOString()
    });
});
// API Routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/users', usersRouter);
app.use('/api/v1', learningRouter);
app.use('/api/v1', jobsRouter);
app.use('/api/v1/passport', passportRouter);
app.use('/api/v1/supervisor', supervisorRouter);
app.use('/api/v1/admin', adminRouter);
app.use('/api/v1/events', eventsRouter);
// Start server
app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`⚡ LMS API Server Running on port ${PORT}`);
    console.log(`👉 Health check: http://localhost:${PORT}/api/health`);
    console.log(`👉 API Base:     http://localhost:${PORT}/api/v1`);
    console.log(`=======================================================`);
});
export default app;
