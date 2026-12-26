"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { Button, TextField } from "@/components/kit";
import { useStored } from "@/lib/storage";

interface Task {
  id: number;
  text: string;
  done: boolean;
}
const NONE: Task[] = [];

export default function ToDoList() {
  const [tasks, setTasks] = useStored("tasks", NONE);
  const [text, setText] = useState("");
  const left = tasks.filter((task) => !task.done).length;
  return (
    <div className="stack narrow">
      <form
        className="row"
        onSubmit={(event) => {
          event.preventDefault();
          if (!text.trim()) return;
          setTasks([...tasks, { id: Math.max(0, ...tasks.map((task) => task.id)) + 1, text: text.trim(), done: false }]);
          setText("");
        }}
      >
        <TextField label="Add a task" value={text} onChange={setText} />
        <Button type="submit" variant="primary">
          Add
        </Button>
      </form>
      <ul className="file-list">
        {tasks.map((task) => (
          <li key={task.id}>
            <label className="check" style={{ flex: 1 }}>
              <input type="checkbox" checked={task.done} onChange={() => setTasks(tasks.map((item) => (item.id === task.id ? { ...item, done: !item.done } : item)))} />
              <span style={task.done ? { textDecoration: "line-through", color: "var(--muted)" } : undefined}>{task.text}</span>
            </label>
            <button type="button" className="icon-button" aria-label={`Delete ${task.text}`} onClick={() => setTasks(tasks.filter((item) => item.id !== task.id))}>
              <X aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <p className="muted">{tasks.length ? `${left} left to do.` : "Nothing here yet."} Saved in this browser.</p>
      {tasks.length > left && (
        <Button variant="quiet" onClick={() => setTasks(tasks.filter((task) => !task.done))}>
          Clear finished tasks
        </Button>
      )}
    </div>
  );
}
