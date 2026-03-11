/**
 * Clinic info API - hours, services, location for chatbot context
 */
import { Router } from 'express';

const router = Router();

const CLINIC_INFO = {
  name: 'Sunrise Family Clinic',
  hours: '9 AM – 6 PM Monday to Friday',
  location: '123 Health Street, Suite 100, Your City',
  phone: '(555) 123-4567',
  email: 'contact@sunriseclinic.demo',
  services: [
    'General consultation',
    'Child care',
    'Vaccinations',
    'Blood tests',
  ],
  // Slots for "available times" in chatbot
  availableTimeSlots: [
    '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM',
  ],
};

router.get('/info', (_, res) => res.json(CLINIC_INFO));

export const clinicRouter = router;
