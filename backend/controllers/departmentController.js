import pool from "../config/db.js";

export const getDepartments = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM departments ORDER BY created_at DESC",
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createDepartment = async (req, res) => {
  const { name, description } = req.body;
  try {
    const [result] = await pool.query(
      "INSERT INTO departments (name, description) VALUES (?, ?)",
      [name, description],
    );
    res.status(201).json({ id: result.insertId, name, description });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateDepartment = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  try {
    await pool.query(
      "UPDATE departments SET name = ?, description = ? WHERE id = ?",
      [name, description, id],
    );
    res.json({ id, name, description });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteDepartment = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM departments WHERE id = ?", [id]);
    res.json({ message: "Department deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
