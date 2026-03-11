/**
 * Simple JSON file storage for appointments (demo purposes).
 * In production, replace with SQLite/PostgreSQL.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// On Vercel, filesystem is read-only except /tmp – use /tmp for demo (data may reset when function cold-starts)
const dataDir = process.env.VERCEL ? '/tmp' : __dirname;
const DATA_FILE = path.join(dataDir, 'appointments.json');

function readAppointments() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

function writeAppointments(appointments) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(appointments, null, 2), 'utf8');
}

export function getAllAppointments() {
  return readAppointments();
}

export function getAppointmentById(id) {
  const list = readAppointments();
  return list.find((a) => a.id === id) ?? null;
}

export function createAppointment(appointment) {
  const list = readAppointments();
  const newAppointment = {
    id: uuidv4(),
    ...appointment,
    createdAt: new Date().toISOString(),
    confirmedEmailSent: false,
  };
  list.push(newAppointment);
  writeAppointments(list);
  return newAppointment;
}

export function updateAppointment(id, updates) {
  const list = readAppointments();
  const idx = list.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...updates };
  writeAppointments(list);
  return list[idx];
}
