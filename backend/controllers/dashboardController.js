import pool from "../config/db.js";

export const getStats = async (req, res) => {
  try {
    const [[{ totalStudents }]] = await pool.query(
      "SELECT COUNT(*) as totalStudents FROM students",
    );
    const [[{ todayRegs }]] = await pool.query(
      "SELECT COUNT(*) as todayRegs FROM students WHERE DATE(created_at) = CURDATE()",
    );
    const [[{ totalDept }]] = await pool.query(
      "SELECT COUNT(*) as totalDept FROM departments",
    );

    res.json({ totalStudents, todayRegs, totalDept });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getReportsSummary = async (req, res) => {
  try {
    const [byDept] = await pool.query(`
      SELECT d.name as label, COUNT(s.id) as value 
      FROM departments d LEFT JOIN students s ON d.id = s.department_id 
      GROUP BY d.id
    `);
    const [byYear] = await pool.query(`
      SELECT year_of_study as label, COUNT(*) as value 
      FROM students GROUP BY year_of_study
    `);
    const [timeline] = await pool.query(`
      SELECT DATE_FORMAT(created_at, '%Y-%m-%d') as label, COUNT(*) as value 
      FROM students GROUP BY DATE(created_at) ORDER BY label ASC LIMIT 10
    `);

    res.json({ byDept, byYear, timeline });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
