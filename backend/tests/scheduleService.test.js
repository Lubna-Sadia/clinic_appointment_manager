const ScheduleService = require('../src/schedule/ScheduleService');

function makeMockRepo() {
  return {
    createDoctor: jest.fn(),
    listDoctors: jest.fn(),
    findDoctorById: jest.fn(),
    createSlot: jest.fn(),
    findSlot: jest.fn(),
    listAvailableSlots: jest.fn(),
  };
}

describe('ScheduleService.addDoctor', () => {
  test('saves a valid doctor', () => {
    const repo = makeMockRepo();
    repo.createDoctor.mockReturnValue({ id: 1, name: 'Dr. Karim', specialization: 'Cardiology', fee: 800 });
    const service = new ScheduleService(repo);

    const result = service.addDoctor({ name: 'Dr. Karim', specialization: 'Cardiology', fee: 800 });

    expect(result.id).toBe(1);
    expect(repo.createDoctor).toHaveBeenCalledWith({
      name: 'Dr. Karim', specialization: 'Cardiology', fee: 800,
    });
  });

  test('rejects a missing name', () => {
    const service = new ScheduleService(makeMockRepo());
    expect(() => service.addDoctor({ specialization: 'ENT', fee: 500 })).toThrow(
      'Name and specialization are required'
    );
  });

  test('rejects a zero fee', () => {
    const service = new ScheduleService(makeMockRepo());
    expect(() => service.addDoctor({ name: 'A', specialization: 'ENT', fee: 0 })).toThrow(
      'Fee must be a positive number'
    );
  });

  test('rejects a fee given as text', () => {
    const service = new ScheduleService(makeMockRepo());
    expect(() => service.addDoctor({ name: 'A', specialization: 'ENT', fee: '500' })).toThrow(
      'Fee must be a positive number'
    );
  });
});

describe('ScheduleService.addSlot', () => {
  const startTime = '2026-12-01T10:00:00';

  test('rejects an unknown doctor', () => {
    const repo = makeMockRepo();
    repo.findDoctorById.mockReturnValue(undefined);
    const service = new ScheduleService(repo);

    expect(() => service.addSlot(99, startTime)).toThrow('Doctor not found');
    expect(repo.createSlot).not.toHaveBeenCalled();
  });

  test('rejects an invalid time', () => {
    const repo = makeMockRepo();
    repo.findDoctorById.mockReturnValue({ id: 1 });
    const service = new ScheduleService(repo);

    expect(() => service.addSlot(1, 'not-a-date')).toThrow('Invalid slot time');
  });

  test('rejects a duplicate slot', () => {
    const repo = makeMockRepo();
    repo.findDoctorById.mockReturnValue({ id: 1 });
    repo.findSlot.mockReturnValue({ id: 5 });
    const service = new ScheduleService(repo);

    expect(() => service.addSlot(1, startTime)).toThrow('Slot already exists');
    expect(repo.createSlot).not.toHaveBeenCalled();
  });

  test('creates a valid slot', () => {
    const repo = makeMockRepo();
    repo.findDoctorById.mockReturnValue({ id: 1 });
    repo.findSlot.mockReturnValue(undefined);
    repo.createSlot.mockReturnValue({ id: 10, doctorId: 1, startTime, isBooked: false });
    const service = new ScheduleService(repo);

    const slot = service.addSlot(1, startTime);

    expect(slot.id).toBe(10);
    expect(repo.createSlot).toHaveBeenCalledWith(1, startTime);
  });
});

describe('ScheduleService.listAvailableSlots', () => {
  test('rejects an unknown doctor', () => {
    const repo = makeMockRepo();
    repo.findDoctorById.mockReturnValue(undefined);
    const service = new ScheduleService(repo);

    expect(() => service.listAvailableSlots(42)).toThrow('Doctor not found');
  });

  test('returns the available slots of a known doctor', () => {
    const repo = makeMockRepo();
    repo.findDoctorById.mockReturnValue({ id: 1 });
    repo.listAvailableSlots.mockReturnValue([{ id: 1 }, { id: 2 }]);
    const service = new ScheduleService(repo);

    expect(service.listAvailableSlots(1)).toHaveLength(2);
  });
});