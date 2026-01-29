function Dashboard() {
  const role = localStorage.getItem("role");

  return (
    <div className="container">
      <h2 className="text-gradient" style={{ marginBottom: "2rem" }}>Dashboard</h2>

      <div className="course-grid">
        {role === "student" && (
          <div className="glass-card">
            <h3>🎓 Student Portal</h3>
            <p>Welcome back! You can view your enrolled courses, track your progress, and continue learning from where you left off.</p>
            <div style={{ marginTop: "20px" }}>
              <a href="/courses" className="btn">Browse Courses</a>
            </div>
          </div>
        )}

        {role === "instructor" && (
          <div className="glass-card">
            <h3>👨‍🏫 Instructor Hub</h3>
            <p>Manage your courses, create new content, and track student progress from your dedicated command center.</p>
            <div style={{ marginTop: "20px" }}>
              <a href="/create-course" className="btn">Create Course</a>
            </div>
          </div>
        )}

        {role === "admin" && (
          <div className="glass-card">
            <h3>🛠️ Admin Control</h3>
            <p>System overview, user management, and platform analytics.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;