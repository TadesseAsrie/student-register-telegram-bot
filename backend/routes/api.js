import express from "express";
import bcrypt from "bcrypt";
import pool from "../config/db.js";
import { verifyToken } from "../middleware/auth.js";

import { login } from "../controllers/authController.js";
import {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} from "../controllers/studentController.js";
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from "../controllers/departmentController.js";
import {
  getStats,
  getReportsSummary,
} from "../controllers/dashboardController.js";

// 1. Initialize the router instance FIRST
const router = express.Router();

// 2. Public Auth Routes (Accessible without JWT)
router.post("/auth/login", login);

// TEMP SIGNUP ROUTE (Now safely positioned after router initialization)
router.post("/auth/signup", async (req, res) => {
  const { username, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      "INSERT INTO admins (username, password, role) VALUES (?, ?, ?)",
      [username, hashedPassword, "admin"],
    );
    res.status(201).json({
      message: "Admin deployed successfully",
      adminId: result.insertId,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Security Gate Interceptor (Everything below this line requires a token)
router.use(verifyToken);

// 4. Protected Student Management Pipelines
router.get("/students", getStudents);
router.get("/students/:id", getStudentById);
router.post("/students", createStudent);
router.put("/students/:id", updateStudent);
router.delete("/students/:id", deleteStudent);

// 5. Protected Department Mappings
router.get("/departments", getDepartments);
router.post("/departments", createDepartment);
router.put("/departments/:id", updateDepartment);
router.delete("/departments/:id", deleteDepartment);

// 6. Protected Operational Monitoring
router.get("/dashboard/stats", getStats);
router.get("/reports/summary", getReportsSummary);

export default router;
