const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        type: {
            type: String,
            enum: ["quiz", "assignment"],
            required: true,
        },
        referenceId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
        },
        score: Number, // For quizzes
        fileUrl: String, // For assignments
    },
    { timestamps: true }
);

module.exports = mongoose.model("Submission", submissionSchema);
