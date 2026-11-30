function mapPayment(row) {
  if (!row) return undefined;
  return {
    id: row.id,
    appointmentId: row.appointment_id,
    amount: row.amount,
    pricingType: row.pricing_type,
    status: row.status,
    transactionId: row.transaction_id,
  };
}

class BillingRepository {
  constructor(db) {
    this.db = db;
  }

  create({ appointmentId, amount, pricingType, status, transactionId = null }) {
    const info = this.db
      .prepare(
        'INSERT INTO payments (appointment_id, amount, pricing_type, status, transaction_id) VALUES (?, ?, ?, ?, ?)'
      )
      .run(appointmentId, amount, pricingType, status, transactionId);
    return { id: Number(info.lastInsertRowid), appointmentId, amount, pricingType, status, transactionId };
  }

  findPaidByAppointment(appointmentId) {
    const row = this.db
      .prepare("SELECT * FROM payments WHERE appointment_id = ? AND status = 'paid'")
      .get(appointmentId);
    return mapPayment(row);
  }
}

module.exports = BillingRepository;