import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../services/api";

function CourseDetails() {
    const { id } = useParams();
    const [course, setCourse] = useState(null);
    const [activeTab, setActiveTab] = useState("materials");
    const [role, setRole] = useState(localStorage.getItem("role"));
    const [loading, setLoading] = useState(true);
    const [studentProgress, setStudentProgress] = useState([]);

    // Instructor Forms State
    const [materialTitle, setMaterialTitle] = useState("");
    const [materialFile, setMaterialFile] = useState(null);

    const [assignmentTitle, setAssignmentTitle] = useState("");
    const [assignmentDesc, setAssignmentDesc] = useState("");

    const [quizTitle, setQuizTitle] = useState("");
    const [questions, setQuestions] = useState([
        { question: "", options: ["", "", "", ""], correct: 0 },
    ]);

    // Student Forms State
    const [assignmentFile, setAssignmentFile] = useState(null);
    const [quizAnswers, setQuizAnswers] = useState({});

    useEffect(() => {
        fetchCourse();
    }, [id]);

    const fetchCourse = async () => {
        try {
            const { data } = await API.get(`/courses/${id}`);
            setCourse(data);
            setLoading(false);

            // Fetch progress separately so it doesn't block the main course load
            try {
                const { data: progressData } = await API.get(`/courses/${id}/progress`);
                setStudentProgress(progressData);
            } catch (pErr) {
                console.log("Progress not available or not enrolled yet");
            }
        } catch (err) {
            alert("Failed to load course");
            setLoading(false);
        }
    };

    // --- Instructor Actions ---

    const handleAddMaterial = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append("title", materialTitle);
        formData.append("file", materialFile);

        try {
            await API.post(`/courses/${id}/materials`, formData);
            alert("Material added!");
            setMaterialTitle("");
            setMaterialFile(null);
            fetchCourse();
        } catch (err) {
            alert("Failed to add material");
        }
    };

    const handleAddAssignment = async (e) => {
        e.preventDefault();
        try {
            await API.post(`/courses/${id}/assignments`, {
                title: assignmentTitle,
                description: assignmentDesc,
            });
            alert("Assignment created!");
            setAssignmentTitle("");
            setAssignmentDesc("");
            fetchCourse();
        } catch (err) {
            alert("Failed to create assignment");
        }
    };

    const handleAddQuiz = async (e) => {
        e.preventDefault();
        try {
            await API.post(`/courses/${id}/quizzes`, {
                title: quizTitle,
                questions,
            });
            alert("Quiz created!");
            setQuizTitle("");
            setQuestions([{ question: "", options: ["", "", "", ""], correct: 0 }]);
            fetchCourse();
        } catch (err) {
            alert("Failed to create quiz");
        }
    };

    const handleQuestionChange = (index, field, value) => {
        const newQuestions = [...questions];
        newQuestions[index][field] = value;
        setQuestions(newQuestions);
    };

    const handleOptionChange = (qIndex, oIndex, value) => {
        const newQuestions = [...questions];
        newQuestions[qIndex].options[oIndex] = value;
        setQuestions(newQuestions);
    };

    const addQuestion = () => {
        setQuestions([
            ...questions,
            { question: "", options: ["", "", "", ""], correct: 0 },
        ]);
    };

    // --- Student Actions ---

    const handleSubmitAssignment = async (assignmentId) => {
        if (!assignmentFile) return alert("Select a file first");
        const formData = new FormData();
        formData.append("assignmentId", assignmentId);
        formData.append("file", assignmentFile);

        try {
            await API.post(`/courses/${id}/assignment-submit`, formData);
            alert("Assignment submitted!");
            setAssignmentFile(null);
            fetchCourse(); // Refresh progress
        } catch (err) {
            alert("Submission failed");
        }
    };

    const handleSubmitQuiz = async (quizId) => {
        const currentQuiz = course.quizzes.find((q) => q._id === quizId);
        if (!currentQuiz) return;

        // Convert answers object to array matching question indices
        const answersArray = currentQuiz.questions.map((_, idx) => quizAnswers[`${quizId}-${idx}`]);

        try {
            const { data } = await API.post(`/courses/${id}/quiz-submit`, {
                quizId,
                answers: answersArray,
            });
            alert(`Quiz submitted! Score: ${data.score}/${data.total}`);
            fetchCourse(); // Refresh progress
        } catch (err) {
            alert("Quiz submission failed");
        }
    };

    const handleCompleteMaterial = async (materialId) => {
        try {
            await API.post(`/courses/${id}/materials/${materialId}/complete`);
            fetchCourse(); // Refresh progress
        } catch (err) {
            alert("Failed to mark complete");
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!course) return <div>Course not found</div>;

    return (
        <div className="container">
            <div className="glass-card">
                <h1 className="text-gradient">{course.title}</h1>
                <p>{course.description}</p>
            </div>

            <div className="tabs">
                <button
                    className={`tab ${activeTab === "materials" ? "active" : ""}`}
                    onClick={() => setActiveTab("materials")}
                >
                    Materials
                </button>
                <button
                    className={`tab ${activeTab === "quizzes" ? "active" : ""}`}
                    onClick={() => setActiveTab("quizzes")}
                >
                    Quizzes
                </button>
                <button
                    className={`tab ${activeTab === "assignments" ? "active" : ""}`}
                    onClick={() => setActiveTab("assignments")}
                >
                    Assignments
                </button>
                <button
                    className={`tab ${activeTab === "students" ? "active" : ""}`}
                    onClick={() => setActiveTab("students")}
                >
                    {role === "student" ? "My Progress" : "Student Progress"}
                </button>
            </div>

            {/* MATERIALS TAB */}
            {activeTab === "materials" && (
                <div>
                    <div className="course-grid">
                        {course.materials.map((m) => {
                            const isCompleted = studentProgress[0]?.completedLessons?.includes(m._id);

                            return (
                                <div key={m._id} className="glass-card">
                                    <h4>{m.title}</h4>
                                    <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "1rem" }}>
                                        <a
                                            href={`http://localhost:5000/${m.url}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="btn btn-secondary"
                                            onClick={() => role === "student" && handleCompleteMaterial(m._id)}
                                        >
                                            {isCompleted ? "View Material (✓ Done)" : "Download Material"}
                                        </a>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {(role === "instructor" || role === "admin") && (
                        <div className="glass-card" style={{ border: "1px dashed var(--primary)", background: "rgba(99, 102, 241, 0.05)" }}>
                            <h4>+ Add New Material</h4>
                            <form onSubmit={handleAddMaterial}>
                                <input
                                    type="text"
                                    placeholder="Title"
                                    value={materialTitle}
                                    onChange={(e) => setMaterialTitle(e.target.value)}
                                    required
                                />
                                <input
                                    type="file"
                                    onChange={(e) => setMaterialFile(e.target.files[0])}
                                    style={{ padding: "10px 0" }}
                                    required
                                />
                                <button type="submit" className="btn">Upload</button>
                            </form>
                        </div>
                    )}
                </div>
            )}

            {/* QUIZZES TAB */}
            {activeTab === "quizzes" && (
                <div>
                    <div className="course-grid">
                        {course.quizzes.map((quiz) => {
                            const submission = studentProgress[0]?.submissions?.find(s => s.type === "quiz" && s.referenceId === quiz._id);

                            return (
                                <div key={quiz._id} className="glass-card">
                                    <h4>{quiz.title}</h4>
                                    {role === "student" && (
                                        <div style={{ marginTop: "1rem" }}>
                                            {submission ? (
                                                <div style={{ textAlign: "center", padding: "1rem", background: "rgba(99, 102, 241, 0.1)", borderRadius: "var(--radius)" }}>
                                                    <p style={{ color: "var(--primary)", fontWeight: "bold", fontSize: "1.2rem", marginBottom: "0" }}>
                                                        Quiz Submitted!
                                                    </p>
                                                    <p style={{ fontSize: "2rem", margin: "10px 0", color: "var(--text-main)" }}>
                                                        Score: {submission.score} / {quiz.questions.length}
                                                    </p>
                                                </div>
                                            ) : (
                                                <>
                                                    {quiz.questions.map((q, qIndex) => (
                                                        <div key={qIndex} style={{ marginBottom: "1.5rem" }}>
                                                            <p style={{ color: "var(--text-main)", marginBottom: "0.5rem" }}><strong>Q{qIndex + 1}:</strong> {q.question}</p>
                                                            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                                                {q.options.map((opt, oIndex) => (
                                                                    <label key={oIndex} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "10px" }}>
                                                                        <input
                                                                            type="radio"
                                                                            name={`quiz-${quiz._id}-${qIndex}`}
                                                                            value={oIndex}
                                                                            onChange={() =>
                                                                                setQuizAnswers({
                                                                                    ...quizAnswers,
                                                                                    [`${quiz._id}-${qIndex}`]: oIndex,
                                                                                })
                                                                            }
                                                                            style={{ width: "auto", margin: 0 }}
                                                                        />
                                                                        {opt}
                                                                    </label>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ))}
                                                    <button onClick={() => handleSubmitQuiz(quiz._id)} className="btn">Submit Quiz</button>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {(role === "instructor" || role === "admin") && (
                        <div className="glass-card" style={{ border: "1px dashed var(--primary)", background: "rgba(99, 102, 241, 0.05)", marginTop: "1rem" }}>
                            <h4>+ Add New Quiz</h4>
                            <input
                                type="text"
                                placeholder="Quiz Title"
                                value={quizTitle}
                                onChange={(e) => setQuizTitle(e.target.value)}
                            />
                            {questions.map((q, index) => (
                                <div key={index} style={{ marginBottom: "1.5rem", paddingLeft: "1rem", borderLeft: "2px solid var(--primary)" }}>
                                    <input
                                        type="text"
                                        placeholder={`Question ${index + 1}`}
                                        value={q.question}
                                        onChange={(e) => handleQuestionChange(index, "question", e.target.value)}
                                        style={{ marginBottom: "10px" }}
                                    />
                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "10px" }}>
                                        {q.options.map((opt, oIndex) => (
                                            <input
                                                key={oIndex}
                                                type="text"
                                                placeholder={`Option ${oIndex + 1}`}
                                                value={opt}
                                                onChange={(e) => handleOptionChange(index, oIndex, e.target.value)}
                                                style={{ marginBottom: 0 }}
                                            />
                                        ))}
                                    </div>
                                    <select
                                        value={q.correct}
                                        onChange={(e) => handleQuestionChange(index, "correct", parseInt(e.target.value))}
                                    >
                                        {q.options.map((_, i) => (
                                            <option key={i} value={i}>
                                                Correct Answer: Option {i + 1}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            ))}
                            <div style={{ display: "flex", gap: "10px" }}>
                                <button type="button" onClick={addQuestion} className="btn btn-secondary">+ Add Question</button>
                                <button onClick={handleAddQuiz} className="btn">Create Quiz</button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ASSIGNMENTS TAB */}
            {activeTab === "assignments" && (
                <div>
                    <div className="course-grid">
                        {course.assignments.map((assign) => (
                            <div key={assign._id} className="glass-card">
                                <h4>{assign.title}</h4>
                                <p style={{ marginBottom: "1rem" }}>{assign.description}</p>
                                {role === "student" && (
                                    <div>
                                        <input type="file" onChange={(e) => setAssignmentFile(e.target.files[0])} style={{ padding: "10px 0" }} />
                                        <button onClick={() => handleSubmitAssignment(assign._id)} className="btn">Submit Assignment</button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {(role === "instructor" || role === "admin") && (
                        <div className="glass-card" style={{ border: "1px dashed var(--primary)", background: "rgba(99, 102, 241, 0.05)", marginTop: "1rem" }}>
                            <h4>+ Post New Assignment</h4>
                            <form onSubmit={handleAddAssignment}>
                                <input
                                    type="text"
                                    placeholder="Title"
                                    value={assignmentTitle}
                                    onChange={(e) => setAssignmentTitle(e.target.value)}
                                    required
                                />
                                <div style={{ marginBottom: "15px" }}>
                                    <textarea
                                        placeholder="Description"
                                        value={assignmentDesc}
                                        onChange={(e) => setAssignmentDesc(e.target.value)}
                                        required
                                        style={{ width: "100%", padding: "12px", background: "white", border: "1px solid var(--glass-border)", borderRadius: "var(--radius)", color: "var(--text-main)" }}
                                        rows="4"
                                    />
                                </div>
                                <button type="submit" className="btn">Create</button>
                            </form>
                        </div>
                    )}
                </div>
            )}

            {/* STUDENTS / MY PROGRESS TAB */}
            {activeTab === "students" && (
                <div className="glass-card" style={{ marginTop: "2rem" }}>
                    <h3 className="text-gradient" style={{ marginBottom: "1.5rem" }}>
                        {role === "student" ? "My Progress Overview" : "Student Progress Overview"}
                    </h3>
                    {studentProgress && studentProgress.length > 0 ? (
                        <div style={{ overflowX: "auto" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", color: "var(--text-main)" }}>
                                <thead>
                                    <tr style={{ borderBottom: "1px solid var(--glass-border)" }}>
                                        <th style={{ padding: "1rem" }}>Student</th>
                                        <th style={{ padding: "1rem" }}>Progress</th>
                                        <th style={{ padding: "1rem" }}>Quizzes</th>
                                        <th style={{ padding: "1rem" }}>Assignments</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {studentProgress.map((sp) => (
                                        <tr key={sp.studentId} style={{ borderBottom: "1px solid var(--glass-border)" }}>
                                            <td style={{ padding: "1rem" }}>
                                                <div style={{ display: "flex", flexDirection: "column" }}>
                                                    <strong>{sp.name}</strong>
                                                    <span style={{ fontSize: "0.8rem", opacity: 0.7 }}>{sp.email}</span>
                                                </div>
                                            </td>
                                            <td style={{ padding: "1rem" }}>
                                                <div style={{ width: "100%", background: "rgba(0,0,0,0.05)", borderRadius: "10px", height: "8px", position: "relative", marginBottom: "5px" }}>
                                                    <div style={{ width: `${sp.progress}%`, background: "var(--primary)", height: "100%", borderRadius: "10px" }}></div>
                                                </div>
                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                    <span style={{ fontSize: "0.8rem", fontWeight: "600", color: "var(--primary)" }}>{sp.progress}%</span>
                                                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{sp.completedCount} / {sp.totalCount} Items</span>
                                                </div>
                                            </td>
                                            <td style={{ padding: "1rem" }}>
                                                {sp.submissions.filter(s => s.type === "quiz").length > 0 ? (
                                                    <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: "0.9rem" }}>
                                                        {sp.submissions.filter(s => s.type === "quiz").map((s, idx) => (
                                                            <li key={idx}>Quiz {idx + 1}: {s.score} pts</li>
                                                        ))}
                                                    </ul>
                                                ) : <span style={{ opacity: 0.5 }}>None</span>}
                                            </td>
                                            <td style={{ padding: "1rem" }}>
                                                {sp.submissions.filter(s => s.type === "assignment").length > 0 ? (
                                                    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                                                        {sp.submissions.filter(s => s.type === "assignment").map((s, idx) => (
                                                            <a key={idx} href={`http://localhost:5000/${s.fileUrl}`} target="_blank" rel="noreferrer" className="btn btn-secondary" style={{ fontSize: "0.7rem", padding: "4px 8px" }}>
                                                                View Sub {idx + 1}
                                                            </a>
                                                        ))}
                                                    </div>
                                                ) : <span style={{ opacity: 0.5 }}>None</span>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p>No students enrolled yet or no progress tracked.</p>
                    )}
                </div>
            )}
        </div>
    );
}

export default CourseDetails;
