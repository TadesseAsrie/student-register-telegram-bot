import express from "express";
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
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// Auth
router.post("/auth/login", login);

// Protected Core Actions
router.use(verifyToken);

router.get("/students", getStudents);
router.get("/students/:id", getStudentById);
router.post("/students", createStudent);
router.put("/students/:id", updateStudent);
router.delete("/students/:id", deleteStudent);

router.get("/departments", getDepartments);
router.post("/departments", createDepartment);
router.put("/departments/:id", updateDepartment);
router.delete("/departments/:id", deleteDepartment);

router.get("/dashboard/stats", getStats);
router.get("/reports/summary", getReportsSummary);

export default router;
