/**
 * Appointments API - create and list appointments
 */
import { Router } from 'express';
import { createAppointment, getAppointmentById } from '../data/store.js';

const router = Router();

// Validation helper
function validateAppointment(body) {
  const { patientName, email, phone, preferredDate, preferredTime, reason } = body;
  const errors = [];
  if (!patientName?.trim()) errors.push('patientName is required');
  if (!email?.trim()) errors.push('email is required');
  if (!phone?.trim()) errors.push('phone is required');
  if (!preferredDate?.trim()) errors.push('preferredDate is required');
  if (!preferredTime?.trim()) errors.push('preferredTime is required');
  if (!reason?.trim()) errors.push('reason is required');
  return { valid: errors.length === 0, errors };
}

// Create appointment
router.post('/', (req, res) => {
  const { valid, errors } = validateAppointment(req.body);
  if (!valid) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }
  const appointment = createAppointment({
    patientName: req.body.patientName.trim(),
    email: req.body.email.trim(),
    phone: req.body.phone.trim(),
    preferredDate: req.body.preferredDate.trim(),
    preferredTime: req.body.preferredTime.trim(),
    reason: req.body.reason.trim(),
  });
  // Simulate sending confirmation email (in production, integrate SendGrid/Mailgun etc.)
  res.status(201).json({
    success: true,
    appointment,
    confirmationMessage: `Your appointment is confirmed for ${appointment.preferredDate} at ${appointment.preferredTime}. A confirmation email has been sent to ${appointment.email}.`,
  });
});

// Get single appointment (e.g. for confirmation page)
router.get('/:id', (req, res) => {
  const appointment = getAppointmentById(req.params.id);
  if (!appointment) return res.status(404).json({ error: 'Appointment not found' });
  res.json(appointment);
});

export const appointmentsRouter = router;
