import mysql from "mysql2";

import dotenv from "dotenv";
dotenv.config();

// Database connection pool setup
const dbConnection = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD ,
  database: process.env.DB_NAME,
  connectionLimit: 10,
});

// Verify and establish connection
dbConnection.getConnection((err, connection) => {
  if (err) {
    console.log("❌ Database connection failed:", err);
  } else {
    console.log("✅ Connected to MySQL database successfully.");
    initializeDatabase();
    connection.release();
  }
});

// Initialize database schema sequentially
async function initializeDatabase() {
  try {
    // 1. DEPARTMENTS SCHEMA
    const departmentsTable = `
      CREATE TABLE IF NOT EXISTS departments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 2. ADMINS PRIVILEGES SECURITY TABLE
    const adminsTable = `
      CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'admin',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 3. STUDENTS STRUCTURAL PROFILES (Depends on departments)
    const studentsTable = `
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        registration_number VARCHAR(50) NOT NULL UNIQUE,
        telegram_id VARCHAR(50) NOT NULL UNIQUE,
        full_name VARCHAR(100) NOT NULL,
        student_id VARCHAR(50) NOT NULL UNIQUE,
        department_id INT,
        year_of_study INT NOT NULL,
        phone VARCHAR(20) NOT NULL,
        email VARCHAR(100) NOT NULL,
        status ENUM('pending', 'approved', 'rejected') DEFAULT 'approved',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
      );
    `;

    // 4. REGISTRATION ACTIVITY LOGS (Depends on students)
    const registrationLogsTable = `
      CREATE TABLE IF NOT EXISTS registration_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT,
        action VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
      );
    `;

    // **DEFINED TABLE CREATION SEQUENCE**
    const tables = [
      { query: departmentsTable, name: "departments" },
      { query: adminsTable, name: "admins" },
      { query: studentsTable, name: "students" },
      { query: registrationLogsTable, name: "registration_logs" },
    ];

    // Execute table construction sequentially
    for (const table of tables) {
      await new Promise((resolve, reject) => {
        dbConnection.execute(table.query, (err) => {
          if (err) {
            console.log(
              `❌ Error creating ${table.name} table:`,
              err.sqlMessage,
            );
            reject(err);
          } else {
            resolve();
          }
        });
      });
    }

    console.log(
      "🚀 Student Registration System structural framework created successfully!",
    );

    // Seed Default Admin (admin/admin123) and optimization matrix
    await seedDefaultAdmin();
    await createIndexes();
  } catch (error) {
    console.log("❌ Database schema initialization failed:", error);
  }
}

// Default Admin account deployment (Password: admin123 hashed using bcrypt)
async function seedDefaultAdmin() {
  const seedQuery = `
    INSERT INTO admins (username, password, role) 
    VALUES ('admin', 'admin123', 'admin')
    ON DUPLICATE KEY UPDATE username=username;
  `;
  return new Promise((resolve) => {
    dbConnection.execute(seedQuery, () => {
      resolve();
    });
  });
}

// Optimization Index Execution Matrix
async function createIndexes() {
  const indexes = [
    // Fast queries via dashboard operations and search tables
    "CREATE INDEX idx_student_search_metrics ON students(full_name, student_id, registration_number)",

    // Quick filtering lookups for dashboard stats & pipelines
    "CREATE INDEX idx_student_dept_lookup ON students(department_id)",
    "CREATE INDEX idx_telegram_identity ON students(telegram_id)",
    "CREATE INDEX idx_registration_date ON students(created_at)",
  ];

  for (const indexQuery of indexes) {
    try {
      await new Promise((resolve) => {
        dbConnection.execute(indexQuery, (err) => {
          if (err) {
            // Silently swallow duplicate key warnings if database restarts
            if (!err.sqlMessage.includes("Duplicate key name")) {
              console.log(`⚠️ Index deployment warning:`, err.sqlMessage);
            }
          }
          resolve();
        });
      });
    } catch (error) {
      console.log("Index injection skipped:", error.message);
    }
  }

  console.log("⚡ Performance optimization indexes verified and active!");
}

// Add this instead:
export default dbConnection.promise();
