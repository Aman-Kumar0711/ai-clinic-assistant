/**
 * Admin API - list appointments for dashboard
 */
import { Router } from 'express';
import { getAllAppointments } from '../data/store.js';

const router = Router();

// In production, protect with auth (e.g. JWT, session)
router.get('/appointments', (req, res) => {
  const appointments = getAllAppointments();
  // Sort by date descending
  appointments.sort((a, b) => new Date(b.preferredDate) - new Date(a.preferredDate));
  res.json(appointments);
});

export const adminRouter = router;
