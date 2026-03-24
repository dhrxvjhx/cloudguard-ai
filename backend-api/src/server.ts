import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db';
import authRoutes from './routes/authRoutes';
import tenantRoutes from './routes/tenantRoutes';
import policyRoutes from './routes/policyRoutes';
import scanRoutes from './routes/scanRoutes';
import findingRoutes from './routes/findingRoutes';
import complianceRoutes from './routes/complianceRoutes';

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tenants', tenantRoutes);
app.use('/api/v1/policies', policyRoutes);
app.use('/api/v1/scans', scanRoutes);
app.use('/api/v1/findings', findingRoutes);
app.use('/api/v1/compliance', complianceRoutes);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'cloudguard-backend-api' });
});

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((_req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
});

// ── Start server ──────────────────────────────────────────────────────────────
const start = async () => {
    await connectDB();
    app.listen(PORT, () => {
        console.log(`🚀 CloudGuard Backend API running on http://localhost:${PORT}`);
    });
};

start();

export default app;