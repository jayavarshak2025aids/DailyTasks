import express from "express";

const app = express();
const port = process.env.PORT || 3000;
const students = [];
let nextStudentId = 1;

app.use(express.json());

function getStudentFields(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  const { id, ...fields } = body;
  return Object.keys(fields).length > 0 ? fields : null;
}

app.post("/students", (req, res) => {
  const fields = getStudentFields(req.body);
  if (!fields) {
    return res.status(400).json({ error: "Student data must be a non-empty JSON object." });
  }

  const student = { id: nextStudentId++, ...fields };
  students.push(student);
  return res.status(201).location(`/students/${student.id}`).json(student);
});

app.get("/students", (_req, res) => {
  res.status(200).json(students);
});

app.get("/students/:id", (req, res) => {
  const student = students.find((item) => item.id === Number(req.params.id));
  if (!student) {
    return res.status(404).json({ error: "Student not found." });
  }

  return res.status(200).json(student);
});

app.put("/students/:id", (req, res) => {
  const studentIndex = students.findIndex((item) => item.id === Number(req.params.id));
  if (studentIndex === -1) {
    return res.status(404).json({ error: "Student not found." });
  }

  const fields = getStudentFields(req.body);
  if (!fields) {
    return res.status(400).json({ error: "Student data must be a non-empty JSON object." });
  }

  const student = { id: students[studentIndex].id, ...fields };
  students[studentIndex] = student;
  return res.status(200).json(student);
});

app.delete("/students/:id", (req, res) => {
  const studentIndex = students.findIndex((item) => item.id === Number(req.params.id));
  if (studentIndex === -1) {
    return res.status(404).json({ error: "Student not found." });
  }

  students.splice(studentIndex, 1);
  return res.status(204).end();
});

app.listen(port, () => {
  console.log(`Student Management API listening on port ${port}`);
});
