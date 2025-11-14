const { pool } = require('../config/database');

class Annonce {
  static async create(title, category_id, audio_file, nbrPrev = 0) {
    const result = await pool.query(
      'INSERT INTO annonces (title, category_id, audio_file, nbrPrev) VALUES ($1, $2, $3, $4) RETURNING id',
      [title, category_id, audio_file, nbrPrev]
    );
    return result.rows[0].id;
  }

  static async findById(id) {
    const result = await pool.query(
      `SELECT a.*, c.name as category_name 
       FROM annonces a 
       LEFT JOIN categories c ON a.category_id = c.id 
       WHERE a.id = $1`,
      [id]
    );
    return result.rows[0];
  }

  static async getAll(includeArchived = false) {
    let query = `
      SELECT a.*, c.name as category_name 
      FROM annonces a 
      LEFT JOIN categories c ON a.category_id = c.id
    `;
    
    if (!includeArchived) {
      query += ' WHERE a.isArchived = FALSE';
    }
    
    query += ' ORDER BY a.created_at DESC';
    
    const result = await pool.query(query);
    return result.rows;
  }

  static async update(id, title, category_id, nbrPrev) {
    const result = await pool.query(
      'UPDATE annonces SET title = $1, category_id = $2, nbrPrev = $3 WHERE id = $4',
      [title, category_id, nbrPrev, id]
    );
    return result.rowCount > 0;
  }

  static async incrementNbrDone(id) {
    const result = await pool.query(
      'UPDATE annonces SET nbrDone = nbrDone + 1 WHERE id = $1',
      [id]
    );
    return result.rowCount > 0;
  }

  static async archive(id) {
    const result = await pool.query(
      'UPDATE annonces SET isArchived = TRUE WHERE id = $1',
      [id]
    );
    return result.rowCount > 0;
  }

  static async delete(id) {
    const result = await pool.query(
      'DELETE FROM annonces WHERE id = $1',
      [id]
    );
    return result.rowCount > 0;
  }

  static async updateAudioFile(id, audio_file) {
    const result = await pool.query(
      'UPDATE annonces SET audio_file = $1 WHERE id = $2',
      [audio_file, id]
    );
    return result.rowCount > 0;
  }
}

module.exports = Annonce;
