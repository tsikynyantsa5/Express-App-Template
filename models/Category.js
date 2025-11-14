const { pool } = require('../config/database');

class Category {
  static async create(name) {
    const result = await pool.query(
      'INSERT INTO categories (name) VALUES ($1) RETURNING id',
      [name]
    );
    return result.rows[0].id;
  }

  static async findById(id) {
    const result = await pool.query(
      'SELECT * FROM categories WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  static async getAll() {
    const result = await pool.query(
      'SELECT * FROM categories ORDER BY name ASC'
    );
    return result.rows;
  }

  static async update(id, name) {
    const result = await pool.query(
      'UPDATE categories SET name = $1 WHERE id = $2',
      [name, id]
    );
    return result.rowCount > 0;
  }

  static async delete(id) {
    const result = await pool.query(
      'DELETE FROM categories WHERE id = $1',
      [id]
    );
    return result.rowCount > 0;
  }
}

module.exports = Category;
