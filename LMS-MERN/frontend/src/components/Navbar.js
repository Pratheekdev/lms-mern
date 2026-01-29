import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-brand">LMS Platform</Link>
        <div className="nav-links">
          {!token ? (
            <>
              <Link to="/" className="nav-link">Home</Link>
              <a href="/#about" className="nav-link">About Us</a>
              <a href="/#contact" className="nav-link">Contact Us</a>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="nav-link">Register</Link>
            </>
          ) : (
            <>
              {role === "admin" && (
                <Link to="/admin-dashboard" className="nav-link">
                  Admin Dashboard
                </Link>
              )}
              {role !== "admin" && (
                <Link to="/dashboard" className="nav-link">
                  Dashboard
                </Link>
              )}
              <Link to="/courses" className="nav-link">Courses</Link>
              {role === "instructor" && (
                <Link to="/create-course" className="nav-link">
                  Create Course
                </Link>
              )}
              <button onClick={handleLogout} className="btn">Logout</button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;