const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const { getUsers, deleteUser, createUser, getCourses, deleteCourse, getAllProgress } = require("../controllers/adminController");

// Admin check middleware
const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === "admin") {
        next();
    } else {
        res.status(403).json({ message: "Access denied. Admin only." });
    }
};

// Users
router.get("/users", auth, adminOnly, getUsers);
router.post("/users", auth, adminOnly, createUser);
router.delete("/users/:id", auth, adminOnly, deleteUser);

// Courses
router.get("/courses", auth, adminOnly, getCourses);
router.get("/progress", auth, adminOnly, getAllProgress);
router.delete("/courses/:id", auth, adminOnly, deleteCourse);

module.exports = router;
