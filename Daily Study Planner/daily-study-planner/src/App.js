import axios from "axios";
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [task, setTask] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchTasks();
  }, [filter]);

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/tasks?filter=${filter}`);
      setTasks(res.data);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  const addTask = async () => {
    if (!task.trim()) return;
    try {
      await axios.post("http://localhost:5000/tasks", { name: task, priority });
      setTask("");
      fetchTasks();
    } catch (err) {
      console.error("Add task error:", err);
    }
  };

  const toggleTask = async (id, done) => {
    try {
      // Convert 'yes'/'no' to boolean for toggle
      const isDone = done === 'yes';
      await axios.put(`http://localhost:5000/tasks/${id}`, { done: !isDone });
      
      if (!isDone) {
        alert("Great job! You completed a task today 🎉");
      }
      
      fetchTasks();
    } catch (err) {
      console.error("Toggle error:", err);
    }
  };

  const deleteCompleted = async () => {
    try {
      const res = await axios.delete("http://localhost:5000/tasks/completed");
      console.log("Deleted:", res.data);
      alert(`${res.data.deleted} completed task(s) deleted!`);
      fetchTasks(); // Refresh the list
    } catch (err) {
      console.error("Delete error:", err);
      alert("Error deleting completed tasks");
    }
  };

  // Count tasks properly
  const total = tasks.length;
  const completed = tasks.filter(t => t.done === 'yes').length;
  const pending = tasks.filter(t => t.done === 'no').length;

  return (
    <div className="container">
      <div className="app-card">
        <h1>📱 Smart Study Planner</h1>

        <p>📊 Total: {total} | ✅ Completed: {completed} | ⏳ Pending: {pending}</p>

        <input 
          value={task} 
          onChange={e => setTask(e.target.value)} 
          placeholder="Enter study task"
          onKeyPress={e => e.key === 'Enter' && addTask()}
        />
        <select value={priority} onChange={e => setPriority(e.target.value)}>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
        <button onClick={addTask}>Add</button>

        <div className="filters">
          <button onClick={() => setFilter("all")}>All</button>
          <button onClick={() => setFilter("completed")}>Completed</button>
          <button onClick={() => setFilter("pending")}>Pending</button>
        </div>

        <ul>
          {tasks.map(t => (
            <li key={t.id}>
              <span className={t.done === 'yes' ? "done" : ""}>
                {t.name} ({t.priority})
              </span>
              <button onClick={() => toggleTask(t.id, t.done)}>
                {t.done === 'yes' ? 'Undo' : 'Done'}
              </button>
            </li>
          ))}
        </ul>

        {completed > 0 && (
          <button className="danger" onClick={deleteCompleted}>
            🗑 Delete All Completed ({completed})
          </button>
        )}
      </div>
    </div>
  );
}

export default App;