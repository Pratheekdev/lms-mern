import { useState } from "react";
import API from "../services/api";

function CreateCourse() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleCreateCourse = async (e) => {
    e.preventDefault();

    try {
      await API.post("/courses", {
        title,
        description,
      });
      alert("Course created successfully");
      setTitle("");
      setDescription("");
    } catch (error) {
      alert("Failed to create course");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Create Course (Instructor)</h2>

      <form onSubmit={handleCreateCourse}>
        <input
          placeholder="Course Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <br /><br />

        <textarea
          placeholder="Course Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
        <br /><br />

        <button type="submit">Create Course</button>
      </form>
    </div>
  );
}

export default CreateCourse;