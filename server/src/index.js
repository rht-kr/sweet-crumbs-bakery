import 'dotenv/config';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import webhookRoutes from './routes/webhookRoutes.js';

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use('/api/webhooks', webhookRoutes);
app.use(express.json());
app.use(cookieParser());
app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'sweet-crumbs-api' }));
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);

connectDB()
  .then(() => app.listen(port, () => console.log(`Sweet Crumbs API running on http://localhost:${port}`)))
  .catch(error => {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  });
