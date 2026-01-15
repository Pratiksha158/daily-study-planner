const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Pratu@01",
  database: "studyplanner"
});

db.connect(err => {
  if (err) throw err;
  console.log("MySQL Connected");
});

// GET TASKS WITH FILTER
app.get("/tasks", (req, res) => {
  const filter = req.query.filter;
  let sql = "SELECT * FROM tasks";

  if (filter === "completed") sql += " WHERE done='yes'";
  if (filter === "pending") sql += " WHERE done='no'";

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

// ADD TASK - Fixed default value
app.post("/tasks", (req, res) => {
  const { name, priority } = req.body;
  db.query(
    "INSERT INTO tasks (name, priority, done) VALUES (?, ?, 'no')",
    [name, priority],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json({ id: result.insertId, name, priority, done: 'no' });
    }
  );
});

// UPDATE TASK STATUS
app.put("/tasks/:id", (req, res) => {
  const status = req.body.done ? "yes" : "no";
  db.query("UPDATE tasks SET done=? WHERE id=?", [status, req.params.id], err => {
    if (err) return res.status(500).json(err);
    res.json({ success: true });
  });
});

// DELETE ALL COMPLETED TASKS - MUST BE BEFORE /:id route
app.delete("/tasks/completed", (req, res) => {
  db.query("DELETE FROM tasks WHERE done='yes'", (err, result) => {
    if (err) {
      console.error("Delete error:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json({ deleted: result.affectedRows, message: "Completed tasks deleted" });
  });
});

// DELETE SINGLE TASK - MUST BE AFTER /completed route
app.delete("/tasks/:id", (req, res) => {
  db.query("DELETE FROM tasks WHERE id = ?", [req.params.id], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Task deleted successfully" });
  });
});

app.listen(5000, () => console.log("Backend running on port 5000"));