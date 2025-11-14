const { pool } = require('../config/database');

class Programme {
  static async create(annonce_id, date, dif1 = false, dif2 = false, dif3 = false) {
    const result = await pool.query(
      'INSERT INTO programmes (annonce_id, date, dif1, dif2, dif3) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      [annonce_id, date, dif1, dif2, dif3]
    );
    return result.rows[0].id;
  }

  static async findById(id) {
    const result = await pool.query(
      `SELECT p.*, a.title as annonce_title, a.audio_file 
       FROM programmes p 
       LEFT JOIN annonces a ON p.annonce_id = a.id 
       WHERE p.id = $1`,
      [id]
    );
    return result.rows[0];
  }

  static async findByAnnonceAndDate(annonce_id, date) {
    const result = await pool.query(
      'SELECT * FROM programmes WHERE annonce_id = $1 AND date = $2',
      [annonce_id, date]
    );
    return result.rows[0];
  }

  static async getAll() {
    const result = await pool.query(
      `SELECT p.*, a.title as annonce_title, a.audio_file, c.name as category_name
       FROM programmes p 
       LEFT JOIN annonces a ON p.annonce_id = a.id 
       LEFT JOIN categories c ON a.category_id = c.id 
       ORDER BY p.date DESC, p.id DESC`
    );
    return result.rows;
  }

  static async getByDateRange(startDate, endDate) {
    const result = await pool.query(
      `SELECT p.*, a.title as annonce_title, a.audio_file, c.name as category_name
       FROM programmes p 
       LEFT JOIN annonces a ON p.annonce_id = a.id 
       LEFT JOIN categories c ON a.category_id = c.id 
       WHERE p.date BETWEEN $1 AND $2 
       ORDER BY p.date ASC, p.id ASC`,
      [startDate, endDate]
    );
    return result.rows;
  }

  static async update(id, dif1, dif2, dif3) {
    const result = await pool.query(
      'UPDATE programmes SET dif1 = $1, dif2 = $2, dif3 = $3 WHERE id = $4',
      [dif1, dif2, dif3, id]
    );
    return result.rowCount > 0;
  }

  static async markSlotAsDone(id, slot) {
    const column = `${slot}_done`;
    const result = await pool.query(
      `UPDATE programmes SET ${column} = TRUE WHERE id = $1`,
      [id]
    );
    return result.rowCount > 0;
  }

  static async delete(id) {
    const result = await pool.query(
      'DELETE FROM programmes WHERE id = $1',
      [id]
    );
    return result.rowCount > 0;
  }

  static async deleteOldProgrammes(daysOld = 15) {
    const result = await pool.query(
      'DELETE FROM programmes WHERE date < CURRENT_DATE - INTERVAL \'$1 days\'',
      [daysOld]
    );
    return result.rowCount;
  }
}

module.exports = Programme;
