import { useState, useEffect } from "react";
import API from "../services/api";

function AdminDashboard() {
    const [users, setUsers] = useState([]);
    const [courses, setCourses] = useState([]);
    const [activeTab, setActiveTab] = useState("users");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            if (activeTab === "users") {
                const { data } = await API.get("/admin/users");
                setUsers(data);
            } else {
                const { data } = await API.get("/admin/courses");
                setCourses(data);
            }
            setLoading(false);
        } catch (err) {
            alert("Failed to fetch data");
            setLoading(false);
        }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm("Are you sure you want to delete this user?")) return;
        try {
            await API.delete(`/admin/users/${id}`);
            alert("User deleted");
            fetchData();
        } catch (err) {
            alert(err.response?.data?.message || "Delete failed");
        }
    };

    const handleDeleteCourse = async (id) => {
        if (!window.confirm("Are you sure you want to delete this course?")) return;
        try {
            await API.delete(`/admin/courses/${id}`);
            alert("Course deleted");
            fetchData();
        } catch (err) {
            alert("Delete failed");
        }
    };

    // Add User State
    const [showAddUser, setShowAddUser] = useState(false);
    const [newUser, setNewUser] = useState({ name: "", email: "", password: "", role: "student" });

    const handleAddUser = async (e) => {
        e.preventDefault();
        try {
            await API.post("/admin/users", newUser);
            alert("User created successfully");
            setNewUser({ name: "", email: "", password: "", role: "student" });
            setShowAddUser(false);
            fetchData();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to create user");
        }
    };

    return (
        <div className="container">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
                <h2 className="text-gradient" style={{ margin: 0 }}>Admin Dashboard</h2>
                {activeTab === "users" ? (
                    <button className="btn" onClick={() => setShowAddUser(!showAddUser)}>
                        {showAddUser ? "Cancel" : "+ Add User"}
                    </button>
                ) : (
                    <a href="/create-course" className="btn">
                        + Create Course
                    </a>
                )}
            </div>

            {showAddUser && activeTab === "users" && (
                <div className="glass-card" style={{ marginBottom: "2rem" }}>
                    <h3>Add New User</h3>
                    <form onSubmit={handleAddUser} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginTop: "1rem" }}>
                        <input
                            type="text"
                            placeholder="Full Name"
                            value={newUser.name}
                            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                            required
                        />
                        <input
                            type="email"
                            placeholder="Email Address"
                            value={newUser.email}
                            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                            required
                        />
                        <input
                            type="password"
                            placeholder="Password"
                            value={newUser.password}
                            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                            required
                        />
                        <select
                            value={newUser.role}
                            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                        >
                            <option value="student">Student</option>
                            <option value="instructor">Instructor</option>
                            <option value="admin">Admin</option>
                        </select>
                        <button type="submit" className="btn" style={{ gridColumn: "span 2" }}>Create User</button>
                    </form>
                </div>
            )}

            <div className="tabs">
                <button
                    className={`tab ${activeTab === "users" ? "active" : ""}`}
                    onClick={() => setActiveTab("users")}
                >
                    Manage Users
                </button>
                <button
                    className={`tab ${activeTab === "courses" ? "active" : ""}`}
                    onClick={() => setActiveTab("courses")}
                >
                    Manage Courses
                </button>
            </div>

            <div className="glass-card">
                {loading ? (
                    <p>Loading...</p>
                ) : activeTab === "users" ? (
                    <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                            <thead>
                                <tr style={{ borderBottom: "1px solid var(--glass-border)" }}>
                                    <th style={{ padding: "1rem" }}>Name</th>
                                    <th style={{ padding: "1rem" }}>Email</th>
                                    <th style={{ padding: "1rem" }}>Role</th>
                                    <th style={{ padding: "1rem" }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => (
                                    <tr key={user._id} style={{ borderBottom: "1px solid var(--glass-border)" }}>
                                        <td style={{ padding: "1rem" }}>{user.name}</td>
                                        <td style={{ padding: "1rem" }}>{user.email}</td>
                                        <td style={{ padding: "1rem" }}>
                                            <span className={`badge ${user.role}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td style={{ padding: "1rem" }}>
                                            <button onClick={() => handleDeleteUser(user._id)} className="btn" style={{ background: "#ef4444", fontSize: "0.8rem", padding: "6px 12px" }}>
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                            <thead>
                                <tr style={{ borderBottom: "1px solid var(--glass-border)" }}>
                                    <th style={{ padding: "1rem" }}>Course Title</th>
                                    <th style={{ padding: "1rem" }}>Instructor</th>
                                    <th style={{ padding: "1rem" }}>Students</th>
                                    <th style={{ padding: "1rem" }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {courses.map((course) => (
                                    <tr key={course._id} style={{ borderBottom: "1px solid var(--glass-border)" }}>
                                        <td style={{ padding: "1rem" }}>{course.title}</td>
                                        <td style={{ padding: "1rem" }}>{course.instructor}</td>
                                        <td style={{ padding: "1rem" }}>{course.studentCount}</td>
                                        <td style={{ padding: "1rem" }}>
                                            <button onClick={() => handleDeleteCourse(course._id)} className="btn" style={{ background: "#ef4444", fontSize: "0.8rem", padding: "6px 12px" }}>
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <style>{`
        .badge {
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }
        .admin { background: rgba(99, 102, 241, 0.2); color: var(--primary); }
        .instructor { background: rgba(236, 72, 153, 0.2); color: var(--secondary); }
        .student { background: rgba(100, 116, 139, 0.1); color: var(--text-muted); }
      `}</style>
        </div>
    );
}

export default AdminDashboard;
