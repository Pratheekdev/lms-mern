const mongoose = require("mongoose");

const lessonSchema = new mongoose.Schema({
  title: String,
  videoUrl: String,
  pdfUrl: String,
});

const materialSchema = new mongoose.Schema({
  title: { type: String, required: true },
  url: { type: String, required: true }, // URL to uploaded file
});

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{ type: String, required: true }],
  correct: { type: Number, required: true }, // Index of correct option
});

const quizSchema = new mongoose.Schema({
  title: { type: String, required: true },
  questions: [questionSchema],
});

const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
});

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    lessons: [lessonSchema],
    materials: [materialSchema],
    quizzes: [quizSchema],
    assignments: [assignmentSchema],
    students: [
      { type: mongoose.Schema.Types.ObjectId, ref: "User" }
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);
