const User = require("../models/User");
const bcrypt = require("bcryptjs");
const Course = require("../models/Course");
const Submission = require("../models/Submission");
const Progress = require("../models/Progress");

// GET ALL USERS
exports.getUsers = async (req, res) => {
    try {
        const users = await User.find({}, "name email role");
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE USER
exports.deleteUser = async (req, res) => {
    try {
        const userToDelete = await User.findById(req.params.id);
        if (!userToDelete) return res.status(404).json({ message: "User not found" });

        // Prevent admin from deleting themselves
        if (userToDelete._id.toString() === req.user.id) {
            return res.status(400).json({ message: "You cannot delete your own admin account" });
        }

        await User.findByIdAndDelete(req.params.id);
        // Note: In a real app, you might also want to delete their submissions/progress/courses here
        res.json({ message: "User deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE USER (Admin only)
exports.createUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role,
        });

        res.status(201).json({ message: "User created successfully", user: { id: user._id, name, email, role } });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET ALL COURSES
exports.getCourses = async (req, res) => {
    try {
        const courses = await Course.find()
            .populate("instructor", "name")
            .select("title instructor students");

        const coursesWithCount = courses.map(c => ({
            _id: c._id,
            title: c.title,
            instructor: c.instructor ? c.instructor.name : "Unknown",
            studentCount: c.students.length
        }));

        res.json(coursesWithCount);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE COURSE
exports.deleteCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ message: "Course not found" });

        await Course.findByIdAndDelete(req.params.id);
        // Clean up related data
        await Submission.deleteMany({ course: req.params.id });
        await Progress.deleteMany({ course: req.params.id });

        res.json({ message: "Course and related data deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET GLOBAL STUDENT PROGRESS
exports.getAllProgress = async (req, res) => {
    try {
        const courses = await Course.find().populate("students", "name email");

        const allProgress = [];

        for (const course of courses) {
            const materials = course.materials || [];
            const quizzes = course.quizzes || [];
            const assignments = course.assignments || [];
            const totalItems = materials.length + quizzes.length + assignments.length;

            const validMaterialIds = new Set(materials.map(m => m._id.toString()));
            const validQuizIds = new Set(quizzes.map(q => q._id.toString()));
            const validAssignmentIds = new Set(assignments.map(a => a._id.toString()));

            for (const student of course.students) {
                let progress = await Progress.findOne({ student: student._id, course: course._id });
                const submissions = await Submission.find({ student: student._id, course: course._id });

                const completedMaterialsCount = progress ? progress.completedLessons.filter(id => validMaterialIds.has(id)).length : 0;

                const uniqueValidSubmissions = new Set();
                submissions.forEach(s => {
                    const refId = s.referenceId.toString();
                    if (validQuizIds.has(refId) || validAssignmentIds.has(refId)) {
                        uniqueValidSubmissions.add(refId);
                    }
                });

                const completedCount = completedMaterialsCount + uniqueValidSubmissions.size;
                const percentage = totalItems > 0 ? Math.min(Math.round((completedCount / totalItems) * 100), 100) : 0;

                allProgress.push({
                    studentName: student.name,
                    studentEmail: student.email,
                    courseTitle: course.title,
                    progress: percentage,
                    completedCount,
                    totalCount: totalItems
                });
            }
        }

        res.json(allProgress);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
