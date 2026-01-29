const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
    },
    completedLessons: [String],
    percentage: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Progress", progressSchema);
