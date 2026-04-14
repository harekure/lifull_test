import { describe, it, expect, beforeEach } from "vitest";
import { loadTasks, saveTasks, addTask, updateTask, deleteTask } from "./storage";
import type { Task } from "../types/task";

function createTask(overrides: Partial<Task> = {}): Task {
  return {
    id: crypto.randomUUID(),
    title: "テストタスク",
    description: "説明文",
    status: "todo",
    priority: "medium",
    assignee: "田中",
    dueDate: "2026-12-31",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

beforeEach(() => {
  localStorage.clear();
});

describe("storage", () => {
  it("loadTasks returns empty array when no data", () => {
    expect(loadTasks()).toEqual([]);
  });

  it("saveTasks and loadTasks round-trip", () => {
    const tasks = [createTask()];
    saveTasks(tasks);
    expect(loadTasks()).toEqual(tasks);
  });

  it("addTask appends a task", () => {
    const task = createTask();
    const result = addTask(task);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(task.id);
  });

  it("updateTask でタイトルのみ変更しても status が変わらない", () => {
    const task = createTask({ status: "done" });
    addTask(task);

    updateTask(task.id, { title: "変更後タイトル" });
    const updated = loadTasks().find((t) => t.id === task.id)!;

    expect(updated.title).toBe("変更後タイトル");
    expect(updated.status).toBe("done");
  });

  it("updateTask で status のみ変更してもタイトルが変わらない", () => {
    const task = createTask({ title: "元タイトル" });
    addTask(task);

    updateTask(task.id, { status: "doing" });
    const updated = loadTasks().find((t) => t.id === task.id)!;

    expect(updated.status).toBe("doing");
    expect(updated.title).toBe("元タイトル");
  });

  it("存在しないIDにupdateTaskを呼ぶとエラーがスローされる", () => {
    expect(() => updateTask("non-existent-id", { title: "test" })).toThrow(
      'Task with id "non-existent-id" not found'
    );
  });

  it("updatedAt が保存のたびに更新される", () => {
    const task = createTask();
    addTask(task);
    const originalUpdatedAt = task.updatedAt;

    updateTask(task.id, { title: "新タイトル" });
    const updated = loadTasks().find((t) => t.id === task.id)!;

    expect(updated.updatedAt).not.toBe(originalUpdatedAt);
  });

  it("createdAt は更新されない", () => {
    const task = createTask({ createdAt: "2026-01-01T00:00:00.000Z" });
    addTask(task);

    updateTask(task.id, { title: "新タイトル" });
    const updated = loadTasks().find((t) => t.id === task.id)!;

    expect(updated.createdAt).toBe("2026-01-01T00:00:00.000Z");
  });

  it("deleteTask removes the task", () => {
    const task = createTask();
    addTask(task);
    const result = deleteTask(task.id);
    expect(result).toHaveLength(0);
  });

  it("deleteTask throws for non-existent id", () => {
    expect(() => deleteTask("non-existent")).toThrow();
  });
});
