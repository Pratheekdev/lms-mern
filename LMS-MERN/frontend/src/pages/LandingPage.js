import { useNavigate } from "react-router-dom";

function LandingPage() {
    const navigate = useNavigate();

    return (
        <div>
            {/* --- HERO SECTION --- */}
            <div
                style={{
                    height: "100vh",
                    background: `
            linear-gradient(to bottom, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.9)),
            url('/hero-bg-light.png') center/cover no-repeat
          `,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    flexDirection: "column",
                    padding: "0 20px"
                }}
                id="home"
            >
                <h1 className="text-gradient" style={{ fontSize: "4rem", marginBottom: "1rem" }}>
                    The Future of Learning
                </h1>
                <p style={{ fontSize: "1.25rem", maxWidth: "700px", color: "#475569", marginBottom: "2rem" }}>
                    Empower yourself with our cutting-edge learning management system.
                    Access world-class courses, track your progress, and achieve your goals.
                </p>
                <div style={{ display: "flex", gap: "20px" }}>
                    <button onClick={() => navigate("/register")} style={{ padding: "15px 40px", fontSize: "1.1rem" }}>Get Started</button>
                    <button
                        onClick={() => document.getElementById("about").scrollIntoView({ behavior: "smooth" })}
                        style={{ padding: "15px 40px", fontSize: "1.1rem" }}
                    >
                        Learn More
                    </button>
                </div>
            </div>

            {/* --- ABOUT SECTION --- */}
            <div id="about" className="container" style={{ padding: "100px 20px" }}>
                <h2 className="text-gradient" style={{ textAlign: "center", marginBottom: "3rem", fontSize: "2.5rem" }}>Why Choose Us?</h2>

                <div className="course-grid">
                    <div className="glass-card" style={{ padding: "40px 30px" }}>
                        <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🚀</div>
                        <h3>Fast Learning</h3>
                        <p>Optimized curriculum designed to help you master new skills quickly and efficiently.</p>
                    </div>
                    <div className="glass-card" style={{ padding: "40px 30px" }}>
                        <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>👨‍🏫</div>
                        <h3>Expert Instructors</h3>
                        <p>Learn from industry professionals who bring real-world experience to the classroom.</p>
                    </div>
                    <div className="glass-card" style={{ padding: "40px 30px" }}>
                        <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>💻</div>
                        <h3>Flexible Access</h3>
                        <p>Study anytime, anywhere, on any device. Your classroom is wherever you are.</p>
                    </div>
                </div>
            </div>

            {/* --- CONTACT SECTION --- */}
            <div id="contact" style={{ background: "rgba(99, 102, 241, 0.05)", padding: "100px 20px" }}>
                <div className="container" style={{ maxWidth: "800px" }}>
                    <h2 className="text-gradient" style={{ textAlign: "center", marginBottom: "1rem", fontSize: "2.5rem" }}>Contact Us</h2>
                    <p style={{ textAlign: "center", marginBottom: "3rem" }}>Have questions? We'd love to hear from you.</p>

                    <div className="glass-card">
                        <form onSubmit={(e) => {
                            e.preventDefault();
                            alert("Thank you for your message! We will contact you shortly.");
                        }}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "20px" }}>
                                <div>
                                    <label style={{ display: "block", marginBottom: "0.5rem" }}>Name</label>
                                    <input type="text" placeholder="Your Name" required />
                                </div>
                                <div>
                                    <label style={{ display: "block", marginBottom: "0.5rem" }}>Email</label>
                                    <input type="email" placeholder="Your Email" required />
                                </div>
                            </div>

                            <div style={{ marginBottom: "20px" }}>
                                <label style={{ display: "block", marginBottom: "0.5rem" }}>Message</label>
                                <textarea
                                    rows="5"
                                    placeholder="How can we help you?"
                                    style={{ width: "100%", padding: "12px", background: "white", border: "1px solid var(--glass-border)", borderRadius: "var(--radius)", color: "var(--text-main)" }}
                                    required
                                ></textarea>
                            </div>

                            <button type="submit" style={{ width: "100%" }}>Send Message</button>
                        </form>
                    </div>
                </div>
            </div>

            {/* --- FOOTER --- */}
            <footer style={{ padding: "40px 20px", textAlign: "center", borderTop: "1px solid var(--glass-border)", color: "var(--text-muted)" }}>
                <p>© 2026 LMS Platform. All rights reserved.</p>
            </footer>
        </div>
    );
}

export default LandingPage;
