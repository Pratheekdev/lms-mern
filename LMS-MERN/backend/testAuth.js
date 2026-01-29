const axios = require("axios");

const API_URL = "http://localhost:5000/api/auth";

const testAuth = async () => {
    const email = `test_${Date.now()}@example.com`;
    const password = "password123";

    try {
        console.log("Registering user...");
        await axios.post(`${API_URL}/register`, {
            name: "Test User",
            email,
            password,
            role: "student",
        });
        console.log("Registration successful.");

        console.log("Logging in...");
        const res = await axios.post(`${API_URL}/login`, {
            email,
            password,
        });
        console.log("Login successful. Token:", res.data.token ? "RECEIVED" : "MISSING");
    } catch (error) {
        console.error("Auth Test Failed:", error.response ? error.response.data : error.message);
    }
};

testAuth();
