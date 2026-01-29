const Course = require("../models/Course");
const Submission = require("../models/Submission");
const Progress = require("../models/Progress");

// HELPER: Update Progress %
const updateProgress = async (studentId, courseId) => {
  try {
    const course = await Course.findById(courseId);
    if (!course) return;

    const materials = course.materials || [];
    const quizzes = course.quizzes || [];
    const assignments = course.assignments || [];

    const totalItems = materials.length + quizzes.length + assignments.length;
    if (totalItems === 0) return { percentage: 0, completedCount: 0, totalItems: 0 };

    // Get current progress record
    let progress = await Progress.findOne({ student: studentId, course: courseId });
    if (!progress) {
      progress = await Progress.create({ student: studentId, course: courseId, completedLessons: [] });
    }

    // 1. Count valid completed materials (only those still in the course)
    const validMaterialIds = new Set(materials.map(m => m._id.toString()));
    const completedMaterialsCount = progress.completedLessons.filter(id => validMaterialIds.has(id)).length;

    // 2. Count valid submissions (only for quizzes/assignments still in the course)
    const validQuizIds = new Set(quizzes.map(q => q._id.toString()));
    const validAssignmentIds = new Set(assignments.map(a => a._id.toString()));

    const submissions = await Submission.find({ student: studentId, course: courseId });
    const uniqueValidSubmissions = new Set();

    submissions.forEach(s => {
      const refId = s.referenceId.toString();
      if (validQuizIds.has(refId) || validAssignmentIds.has(refId)) {
        uniqueValidSubmissions.add(refId);
      }
    });

    const completedCount = completedMaterialsCount + uniqueValidSubmissions.size;
    const percentage = Math.min(Math.round((completedCount / totalItems) * 100), 100);

    progress.percentage = percentage;
    await progress.save();
    return { percentage, completedCount, totalItems };
  } catch (error) {
    console.error("Error updating progress:", error);
    return null; // Return null or throw error to indicate failure
  }
};

// CREATE COURSE (Instructor)
exports.createCourse = async (req, res) => {
  try {
    // 🔍 Debug log (temporary)
    console.log("USER:", req.user);

    if (!req.user || (req.user.role !== "instructor" && req.user.role !== "admin")) {
      return res
        .status(403)
        .json({ message: "Only instructors and admins can create courses" });
    }

    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const course = await Course.create({
      title,
      description,
      instructor: req.user.id,
    });

    res.status(201).json(course);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// GET ALL COURSES
exports.getCourses = async (req, res) => {
  const courses = await Course.find().populate(
    "instructor",
    "name"
  );
  res.json(courses);
};

// ENROLL COURSE (Student)
exports.enrollCourse = async (req, res) => {
  const course = await Course.findById(req.params.id);

  if (!course)
    return res.status(404).json({ message: "Course not found" });

  if (course.students.includes(req.user.id))
    return res.status(400).json({ message: "Already enrolled" });

  course.students.push(req.user.id);
  await course.save();

  res.json({ message: "Enrolled successfully" });
};

// GET SINGLE COURSE
exports.getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("instructor", "name")
      .populate("students", "name");
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADD MATERIAL (Instructor)
exports.addMaterial = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (course.instructor.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    const { title } = req.body;
    const url = req.file ? req.file.path : null;

    if (!title || !url) {
      return res.status(400).json({ message: "Title and file are required" });
    }

    course.materials.push({ title, url });
    await course.save();

    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADD ASSIGNMENT (Instructor)
exports.addAssignment = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (course.instructor.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    const { title, description } = req.body;
    course.assignments.push({ title, description });
    await course.save();

    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADD QUIZ (Instructor)
exports.addQuiz = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (course.instructor.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    const { title, questions } = req.body;
    // Questions is expected to be a JSON string if sent via FormData, or array if JSON
    // If sent as JSON body:
    course.quizzes.push({ title, questions });
    await course.save();

    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// SUBMIT QUIZ
exports.submitQuiz = async (req, res) => {
  try {
    const { quizId, answers } = req.body; // answers: [index of selected option]
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    const quiz = course.quizzes.id(quizId);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    let score = 0;
    quiz.questions.forEach((q, index) => {
      if (answers[index] === q.correct) {
        score++;
      }
    });

    const submission = await Submission.create({
      student: req.user.id,
      course: course._id,
      type: "quiz",
      referenceId: quizId,
      score,
    });

    // Trigger progress update
    await updateProgress(req.user.id, course._id);

    res.status(201).json({ message: "Quiz submitted", score, total: quiz.questions.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// SUBMIT ASSIGNMENT
exports.submitAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.body;
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (!req.file) return res.status(400).json({ message: "File required" });

    const submission = await Submission.create({
      student: req.user.id,
      course: course._id,
      type: "assignment",
      referenceId: assignmentId,
      fileUrl: req.file.path,
    });

    // Trigger progress update
    await updateProgress(req.user.id, course._id);

    res.status(201).json({ message: "Assignment submitted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET COURSE PROGRESS
exports.getCourseProgress = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate("students", "name email");
    if (!course) return res.status(404).json({ message: "Course not found" });

    let studentsToFetch = [];
    if (req.user.role === "admin") {
      // Admins can see all students in any course
      studentsToFetch = course.students;
    } else if (req.user.role === "instructor") {
      if (course.instructor.toString() !== req.user.id) {
        return res.status(403).json({ message: "Not authorized" });
      }
      studentsToFetch = course.students;
    } else {
      // Student can only see their own progress
      const student = course.students.find(s => s._id.toString() === req.user.id);
      if (!student) return res.status(403).json({ message: "Not enrolled in this course" });
      studentsToFetch = [student];
    }

    const progressData = await Promise.all(
      studentsToFetch.map(async (student) => {
        // Reuse the helper for consistency
        const stats = await updateProgress(student._id, course._id);

        const studentProgress = await Progress.findOne({
          student: student._id,
          course: course._id,
        });

        const studentSubmissions = await Submission.find({
          student: student._id,
          course: course._id,
        });

        return {
          studentId: student._id,
          name: student.name,
          email: student.email,
          progress: stats ? stats.percentage : 0,
          completedCount: stats ? stats.completedCount : 0,
          totalCount: stats ? stats.totalItems : 0,
          completedLessons: studentProgress ? studentProgress.completedLessons : [],
          submissions: studentSubmissions,
        };
      })
    );

    res.json(progressData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// MARK MATERIAL COMPLETE
exports.completeMaterial = async (req, res) => {
  try {
    const { id, materialId } = req.params;
    const studentId = req.user.id;

    let progress = await Progress.findOne({ student: studentId, course: id });
    if (!progress) {
      progress = await Progress.create({ student: studentId, course: id, completedLessons: [] });
    }

    if (!progress.completedLessons.includes(materialId)) {
      progress.completedLessons.push(materialId);
      await progress.save();
      await updateProgress(studentId, id);
    }

    res.json({ message: "Material marked as complete", percentage: progress.percentage });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
