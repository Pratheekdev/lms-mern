import { useEffect, useState } from "react";
import API from "../services/api";

function Courses() {
  const [courses, setCourses] = useState([]);
  const role = localStorage.getItem("role");
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    const fetchCourses = async () => {
      const res = await API.get("/courses");
      setCourses(res.data);
    };
    fetchCourses();
  }, []);

  const handleEnroll = async (courseId) => {
    try {
      await API.post(`/courses/enroll/${courseId}`);
      alert("Enrolled successfully");
      // Update local state to reflect enrollment
      setCourses(courses.map(course =>
        course._id === courseId
          ? { ...course, students: [...course.students, userId] }
          : course
      ));
    } catch {
      alert("Enrollment failed");
    }
  };

  return (
    <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h2 className="text-gradient" style={{ margin: 0 }}>Available Courses</h2>
        {role === "admin" && (
          <a href="/create-course" className="btn">
            + Create New Course
          </a>
        )}
      </div>

      <div className="course-grid">
        {courses.map((course) => (
          <div key={course._id} className="glass-card course-card">
            <h3>{course.title}</h3>
            <p style={{ flex: 1, marginBottom: "20px" }}>{course.description}</p>

            <div style={{ display: "flex", gap: "10px", marginTop: "auto" }}>
              <a href={`/course/${course._id}`} className="btn">View Details</a>

              {role === "student" && !course.students.includes(userId) && (
                <button onClick={() => handleEnroll(course._id)} className="btn">
                  Enroll
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Courses;
