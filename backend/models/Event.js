class Event {
  constructor(pool) {
    this.pool = pool;
  }

  async createEvent({ title, date, reminder, userId }) {
    const [result] = await this.pool.execute(
      'INSERT INTO events (title, date, reminder, user_id) VALUES (?, ?, ?, ?)',
      [title, date, reminder, userId]
    );
    return this.getEventById(result.insertId);
  }

  async getEventsByUser(userId) {
    const [rows] = await this.pool.execute(
      'SELECT * FROM events WHERE user_id = ? ORDER BY date',
      [userId]
    );
    return rows;
  }

  async updateEvent(id, updates, userId) {
    const allowedUpdates = ['title', 'date', 'reminder'];
    const updatesToApply = Object.keys(updates)
      .filter(key => allowedUpdates.includes(key))
      .map(key => `${key} = ?`)
      .join(', ');

    const values = Object.values(updates);
    values.push(id, userId);

    await this.pool.execute(
      `UPDATE events SET ${updatesToApply} WHERE id = ? AND user_id = ?`,
      values
    );

    return this.getEventById(id);
  }

  async deleteEvent(id, userId) {
    const [result] = await this.pool.execute(
      'DELETE FROM events WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  }

  async getEventById(id) {
    const [rows] = await this.pool.execute(
      'SELECT * FROM events WHERE id = ?',
      [id]
    );
    return rows[0];
  }
}

module.exports = Event;