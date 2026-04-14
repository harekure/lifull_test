import { useState, useCallback, useMemo } from "react";
import type { Task, TaskStatus, TaskPriority } from "../types/task";
import { loadTasks, addTask, updateTask, deleteTask } from "../lib/storage";

export type SortKey = "updatedAt" | "createdAt" | "dueDate" | "priority";
export type SortOrder = "asc" | "desc";

export interface TaskFilters {
  status: TaskStatus | "all";
  priority: TaskPriority | "all";
  search: string;
}

const PRIORITY_ORDER: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [sortKey, setSortKey] = useState<SortKey>("updatedAt");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [filters, setFilters] = useState<TaskFilters>({
    status: "all",
    priority: "all",
    search: "",
  });

  const handleSort = useCallback(
    (key: SortKey) => {
      if (sortKey === key) {
        setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
      } else {
        setSortKey(key);
        setSortOrder("desc");
      }
    },
    [sortKey]
  );

  const handleAdd = useCallback((task: Omit<Task, "id" | "createdAt" | "updatedAt">) => {
    const now = new Date().toISOString();
    const newTask: Task = {
      ...task,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    setTasks(addTask(newTask));
  }, []);

  const handleUpdate = useCallback((id: string, patch: Partial<Task>) => {
    setTasks(updateTask(id, patch));
  }, []);

  const handleDelete = useCallback((id: string) => {
    setTasks(deleteTask(id));
  }, []);

  const filteredAndSorted = useMemo(() => {
    let result = [...tasks];

    if (filters.status !== "all") {
      result = result.filter((t) => t.status === filters.status);
    }
    if (filters.priority !== "all") {
      result = result.filter((t) => t.priority === filters.priority);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.assignee.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "priority":
          cmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
          break;
        case "dueDate": {
          const ad = a.dueDate ?? "";
          const bd = b.dueDate ?? "";
          cmp = ad < bd ? -1 : ad > bd ? 1 : 0;
          break;
        }
        default:
          cmp = a[sortKey] < b[sortKey] ? -1 : a[sortKey] > b[sortKey] ? 1 : 0;
      }
      return sortOrder === "asc" ? cmp : -cmp;
    });

    return result;
  }, [tasks, filters, sortKey, sortOrder]);

  return {
    tasks: filteredAndSorted,
    sortKey,
    sortOrder,
    filters,
    setFilters,
    handleSort,
    handleAdd,
    handleUpdate,
    handleDelete,
  };
}
