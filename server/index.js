/**
 * AI Clinic Assistant - Backend Server
 * Express API with OpenAI chat and appointment storage
 */
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { chatRouter } from './routes/chat.js';
import { appointmentsRouter } from './routes/appointments.js';
import { adminRouter } from './routes/admin.js';
import { clinicRouter } from './routes/clinic.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: true }));
app.use(express.json());

// API routes
app.use('/api/chat', chatRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/clinic', clinicRouter);

// Health check
app.get('/api/health', (_, res) => res.json({ ok: true }));

// On Vercel, the app is used as serverless handler – don't call listen
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`AI Clinic Assistant server running at http://localhost:${PORT}`);
  });
}

export default app;
