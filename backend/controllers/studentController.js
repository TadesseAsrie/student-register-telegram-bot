import pool from "../config/db.js";

export const getStudents = async (req, res) => {
  const { search = "", department = "", page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;

  let query = `
    SELECT s.*, d.name as department_name 
    FROM students s 
    LEFT JOIN departments d ON s.department_id = d.id 
    WHERE (s.full_name LIKE ? OR s.student_id LIKE ? OR s.registration_number LIKE ?)
  `;
  const params = [`%${search}%`, `%${search}%`, `%${search}%`];

  if (department) {
    query += ` AND s.department_id = ?`;
    params.push(department);
  }

  query += ` ORDER BY s.created_at DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), parseInt(offset));

  try {
    const [rows] = await pool.query(query, params);
    const [countRows] = await pool.query(
      "SELECT COUNT(*) as total FROM students",
    );
    res.json({ students: rows, total: countRows[0].total });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getStudentById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT s.*, d.name as department_name FROM students s LEFT JOIN departments d ON s.department_id = d.id WHERE s.id = ?",
      [req.params.id],
    );
    if (rows.length === 0)
      return res.status(404).json({ message: "Student not found" });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createStudent = async (req, res) => {
  const {
    full_name,
    student_id,
    department_id,
    year_of_study,
    phone,
    email,
    telegram_id,
  } = req.body;
  const regNum = `REG-${Date.now().toString().slice(-6)}`;
  try {
    const [result] = await pool.query(
      "INSERT INTO students (registration_number, telegram_id, full_name, student_id, department_id, year_of_study, phone, email) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [
        regNum,
        telegram_id || "N/A",
        full_name,
        student_id,
        department_id,
        year_of_study,
        phone,
        email,
      ],
    );
    res.status(201).json({ id: result.insertId, registration_number: regNum });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateStudent = async (req, res) => {
  const {
    full_name,
    student_id,
    department_id,
    year_of_study,
    phone,
    email,
    status,
  } = req.body;
  try {
    await pool.query(
      "UPDATE students SET full_name=?, student_id=?, department_id=?, year_of_study=?, phone=?, email=?, status=? WHERE id=?",
      [
        full_name,
        student_id,
        department_id,
        year_of_study,
        phone,
        email,
        status,
        req.params.id,
      ],
    );
    res.json({ message: "Student information updated" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteStudent = async (req, res) => {
  try {
    await pool.query("DELETE FROM students WHERE id = ?", [req.params.id]);
    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
