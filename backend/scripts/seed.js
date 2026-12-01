// Fills the real database with demo data. Safe to run more than once.
const bcrypt = require('bcryptjs');
const createDatabase = require('../src/db/database');
const UserRepository = require('../src/auth/UserRepository');
const ScheduleRepository = require('../src/schedule/ScheduleRepository');

const db = createDatabase(process.env.DB_FILE || 'clinic.db');
const users = new UserRepository(db);
const schedule = new ScheduleRepository(db);

function ensureUser(name, email, password, role) {
  if (users.findByEmail(email)) {
    console.log(`Already exists: ${email}`);
    return;
  }
  users.create({ name, email, passwordHash: bcrypt.hashSync(password, 10), role });
  console.log(`Created ${role}: ${email} / ${password}`);
}

function pad(n) {
  return String(n).padStart(2, '0');
}

function slotTime(daysAhead, hour) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(hour)}:00:00`;
}

ensureUser('Clinic Admin', 'admin@clinic.com', 'admin123', 'admin');
ensureUser('Demo Patient', 'patient@clinic.com', 'patient123', 'patient');

if (schedule.listDoctors().length === 0) {
  const doctors = [
    { name: 'Dr. Karim Rahman', specialization: 'Cardiology', fee: 1000 },
    { name: 'Dr. Nusrat Jahan', specialization: 'Dermatology', fee: 800 },
    { name: 'Dr. Imran Hossain', specialization: 'General Medicine', fee: 500 },
  ];
  doctors.forEach((info) => {
    const doctor = schedule.createDoctor(info);
    [1, 2, 3].forEach((day) => {
      [10, 11, 15].forEach((hour) => schedule.createSlot(doctor.id, slotTime(day, hour)));
    });
    console.log(`Created ${doctor.name} with 9 slots`);
  });
} else {
  console.log('Doctors already exist, skipping.');
}