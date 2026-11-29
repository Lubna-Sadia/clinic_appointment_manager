class ScheduleService {
  constructor(repository) {
    this.repository = repository;
  }

  addDoctor({ name, specialization, fee }) {
    if (!name || !specialization) {
      throw new Error('Name and specialization are required');
    }
    if (typeof fee !== 'number' || Number.isNaN(fee) || fee <= 0) {
      throw new Error('Fee must be a positive number');
    }
    return this.repository.createDoctor({ name, specialization, fee });
  }

  listDoctors() {
    return this.repository.listDoctors();
  }

  addSlot(doctorId, startTime) {
    if (!this.repository.findDoctorById(doctorId)) {
      throw new Error('Doctor not found');
    }
    if (!startTime || Number.isNaN(Date.parse(startTime))) {
      throw new Error('Invalid slot time');
    }
    if (this.repository.findSlot(doctorId, startTime)) {
      throw new Error('Slot already exists');
    }
    return this.repository.createSlot(doctorId, startTime);
  }

  listAvailableSlots(doctorId) {
    if (!this.repository.findDoctorById(doctorId)) {
      throw new Error('Doctor not found');
    }
    return this.repository.listAvailableSlots(doctorId);
  }
}

module.exports = ScheduleService;