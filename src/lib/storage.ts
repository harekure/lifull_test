import type { Task } from "../types/task";

const STORAGE_KEY = "task-manager-tasks";

export function loadTasks(): Task[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  return JSON.parse(raw) as Task[];
}

export function saveTasks(tasks: Task[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export function addTask(task: Task): Task[] {
  const tasks = loadTasks();
  tasks.push(task);
  saveTasks(tasks);
  return tasks;
}

export function updateTask(id: string, patch: Partial<Task>): Task[] {
  const tasks = loadTasks();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) {
    throw new Error(`Task with id "${id}" not found`);
  }
  const { createdAt: _c, id: _i, ...safePatch } = patch;
  tasks[index] = {
    ...tasks[index],
    ...safePatch,
    updatedAt: new Date().toISOString(),
  };
  saveTasks(tasks);
  return tasks;
}

export function deleteTask(id: string): Task[] {
  const tasks = loadTasks();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) {
    throw new Error(`Task with id "${id}" not found`);
  }
  tasks.splice(index, 1);
  saveTasks(tasks);
  return tasks;
}
