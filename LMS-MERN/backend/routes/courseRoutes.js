const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const {
  createCourse,
  getCourses,
  getCourse,
  enrollCourse,
  addMaterial,
  addAssignment,
  addQuiz,
  submitQuiz,
  submitAssignment,
  getCourseProgress,
  completeMaterial,
} = require("../controllers/courseController");

router.post("/", auth, createCourse);
router.get("/", getCourses);
router.get("/:id", auth, getCourse); // Get single course details

router.post("/enroll/:id", auth, enrollCourse);

// Instructor Routes
router.post("/:id/materials", auth, upload.single("file"), addMaterial);
router.post("/:id/quizzes", auth, addQuiz);
router.post("/:id/assignments", auth, addAssignment);
router.get("/:id/progress", auth, getCourseProgress);

// Student Routes
router.post("/:courseId/quiz-submit", auth, submitQuiz);
router.post("/:courseId/assignment-submit", auth, upload.single("file"), submitAssignment);
router.post("/:id/materials/:materialId/complete", auth, completeMaterial);

module.exports = router;
