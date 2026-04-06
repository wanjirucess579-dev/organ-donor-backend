const mysql = require('mysql2');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
  } else {
    console.log('Connected to MySQL server');
    // Create database if it doesn't exist
    db.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`, (createErr) => {
      if (createErr) {
        console.error('Database creation failed:', createErr.message);
      } else {
        console.log(`Database '${process.env.DB_NAME}' ready`);
        // Switch to the database
        db.changeUser({ database: process.env.DB_NAME }, (changeErr) => {
          if (changeErr) {
            console.error('Database switch failed:', changeErr.message);
          } else {
            console.log(`Switched to database '${process.env.DB_NAME}'`);
            // Create users table if it doesn't exist
            const createUsersTableQuery = `
              CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role ENUM('donor', 'hospital', 'admin') NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
              )
            `;

            const createDonorsTableQuery = `
              CREATE TABLE IF NOT EXISTS donors (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                blood_type VARCHAR(10),
                organs_to_donate VARCHAR(255),
                medical_history TEXT,
                status VARCHAR(50) DEFAULT 'inactive',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
              )
            `;

            const createHospitalsTableQuery = `
              CREATE TABLE IF NOT EXISTS hospitals (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                hospital_name VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
              )
            `;

            const createOrganRequestsTableQuery = `
              CREATE TABLE IF NOT EXISTS organ_requests (
                id INT AUTO_INCREMENT PRIMARY KEY,
                hospital_id INT NOT NULL,
                organ_needed VARCHAR(255) NOT NULL,
                blood_type VARCHAR(10) NOT NULL,
                urgency ENUM('low', 'medium', 'high') DEFAULT 'medium',
                status VARCHAR(50) DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
              )
            `;

            db.query(createUsersTableQuery, (usersErr) => {
              if (usersErr) {
                console.error('Users table creation failed:', usersErr.message);
                return;
              }

              db.query(createDonorsTableQuery, (donorsErr) => {
                if (donorsErr) {
                  console.error('Donors table creation failed:', donorsErr.message);
                  return;
                }

                db.query(createHospitalsTableQuery, (hospitalsErr) => {
                  if (hospitalsErr) {
                    console.error('Hospitals table creation failed:', hospitalsErr.message);
                    return;
                  }

                  db.query(createOrganRequestsTableQuery, (requestsErr) => {
                    if (requestsErr) {
                      console.error('Organ requests table creation failed:', requestsErr.message);
                      return;
                    }

                    console.log('Database tables ready');
                    // Now ensure admin account
                    const { ensureAdminAccount } = require('../controllers/authController');
                    ensureAdminAccount();
                  });
                });
              });
            });
          }
        });
      }
    });
  }
});

module.exports = db;
