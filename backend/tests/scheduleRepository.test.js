const createDatabase = require('../src/db/database');
const ScheduleRepository = require('../src/schedule/ScheduleRepository');

describe('ScheduleRepository (real in-memory SQLite)', () => {
  let repo;
  const startTime = '2026-12-01T10:00:00';

  beforeEach(() => {
    repo = new ScheduleRepository(createDatabase(':memory:'));
  });

  test('createDoctor and listDoctors', () => {
    const doctor = repo.createDoctor({ name: 'Dr. Karim', specialization: 'Cardiology', fee: 800 });
    expect(doctor.id).toBeDefined();
    expect(repo.listDoctors()).toHaveLength(1);
  });

  test('findDoctorById returns undefined for a missing doctor', () => {
    expect(repo.findDoctorById(123)).toBeUndefined();
  });

  test('createSlot then listAvailableSlots returns it', () => {
    const doctor = repo.createDoctor({ name: 'A', specialization: 'ENT', fee: 500 });
    repo.createSlot(doctor.id, startTime);

    const slots = repo.listAvailableSlots(doctor.id);
    expect(slots).toHaveLength(1);
    expect(slots[0].startTime).toBe(startTime);
    expect(slots[0].isBooked).toBe(false);
  });

  test('booked slots are hidden from the available list', () => {
    const doctor = repo.createDoctor({ name: 'A', specialization: 'ENT', fee: 500 });
    const slot = repo.createSlot(doctor.id, startTime);

    repo.setSlotBooked(slot.id, true);

    expect(repo.listAvailableSlots(doctor.id)).toHaveLength(0);
    expect(repo.findSlotById(slot.id).isBooked).toBe(true);
  });

  test('findSlot finds a slot by doctor and time', () => {
    const doctor = repo.createDoctor({ name: 'A', specialization: 'ENT', fee: 500 });
    repo.createSlot(doctor.id, startTime);

    expect(repo.findSlot(doctor.id, startTime)).toBeDefined();
    expect(repo.findSlot(doctor.id, '2026-12-02T10:00:00')).toBeUndefined();
  });

  test('the same doctor cannot have two slots at the same time', () => {
    const doctor = repo.createDoctor({ name: 'A', specialization: 'ENT', fee: 500 });
    repo.createSlot(doctor.id, startTime);
    expect(() => repo.createSlot(doctor.id, startTime)).toThrow();
  });
});