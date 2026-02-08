const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

class User {
  static async findAll() {
    try {
      const [rows] = await pool.query(
        'SELECT id, first_name, last_name, email, phone, bio, photo_path, role, is_active FROM users'
      );
      return rows;
    } catch (error) {
      console.error('Error in User.findAll:', error);
      throw error;
    }
  }

  static async findByEmail(email) {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM users WHERE email = ?', 
        [email]
      );
      return rows[0];
    } catch (error) {
      console.error('Error in User.findByEmail:', error);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM users WHERE id = ?', 
        [id]
      );
      return rows[0];
    } catch (error) {
      console.error('Error in User.findById:', error);
      throw error;
    }
  }

  static async create(userData) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const { first_name, last_name, email, phone, password, bio, photo_path, role, is_active = true } = userData;
      
      // Hash password if provided
      const hashedPassword = password ? await bcrypt.hash(password, 10) : null;

      const [result] = await connection.query(
        `INSERT INTO users 
         (first_name, last_name, email, phone, password, bio, photo_path, role, is_active) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [first_name, last_name, email, phone, hashedPassword, bio, photo_path, role, is_active]
      );
      
      await connection.commit();
      return this.findById(result.insertId);
    } catch (error) {
      await connection.rollback();
      console.error('Error in User.create:', error);
      throw error;
    } finally {
      connection.release();
    }
  }

  static async update(id, updateData) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const fields = [];
      const values = [];
      
      // Build the update query dynamically
      for (const [key, value] of Object.entries(updateData)) {
        // Skip undefined values and don't allow updating ID
        if (value !== undefined && key !== 'id') {
          // Special handling for password hashing
          if (key === 'password') {
            fields.push(`${key} = ?`);
            values.push(await bcrypt.hash(value, 10));
          } else {
            fields.push(`${key} = ?`);
            values.push(value);
          }
        }
      }
      
      if (fields.length === 0) {
        throw new Error('No valid fields to update');
      }
      
      values.push(id);
      
      const [result] = await connection.query(
        `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
        values
      );
      
      if (result.affectedRows === 0) {
        throw new Error('User not found or no changes made');
      }
      
      await connection.commit();
      return this.findById(id);
    } catch (error) {
      await connection.rollback();
      console.error('Error in User.update:', error);
      throw error;
    } finally {
      connection.release();
    }
  }

  static async updateRole(id, role) {
    if (!['user', 'admin', 'manager'].includes(role)) {
      throw new Error('Invalid role specified');
    }
    return this.update(id, { role });
  }

  static async updateStatus(id, is_active) {
    return this.update(id, { is_active: Boolean(is_active) });
  }
}

module.exports = User;