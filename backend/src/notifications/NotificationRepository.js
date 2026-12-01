function mapNotification(row) {
  return {
    id: row.id,
    userId: row.user_id,
    appointmentId: row.appointment_id,
    channel: row.channel,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
  };
}

class NotificationRepository {
  constructor(db) {
    this.db = db;
  }

  create({ userId, appointmentId, channel, message, status }) {
    const info = this.db
      .prepare(
        'INSERT INTO notifications (user_id, appointment_id, channel, message, status) VALUES (?, ?, ?, ?, ?)'
      )
      .run(userId, appointmentId, channel, message, status);
    return { id: Number(info.lastInsertRowid), userId, appointmentId, channel, message, status };
  }

  listByUser(userId) {
    return this.db
      .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC')
      .all(userId)
      .map(mapNotification);
  }
}

module.exports = NotificationRepository;