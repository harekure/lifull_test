import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskBoard } from "./TaskBoard";
import { saveTasks } from "../../lib/storage";
import type { Task } from "../../types/task";

function createTask(overrides: Partial<Task> = {}): Task {
  return {
    id: crypto.randomUUID(),
    title: "タスク",
    description: "",
    status: "todo",
    priority: "medium",
    assignee: "",
    dueDate: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

beforeEach(() => {
  localStorage.clear();
});

describe("TaskBoard", () => {
  it("更新日時ソートで最新のタスクが先頭に来る", async () => {
    const user = userEvent.setup();
    const tasks = [
      createTask({ title: "古いタスク", updatedAt: "2026-01-01T00:00:00.000Z" }),
      createTask({ title: "新しいタスク", updatedAt: "2026-06-01T00:00:00.000Z" }),
    ];
    saveTasks(tasks);

    render(<TaskBoard />);

    // Default sort is updatedAt desc, so 新しいタスク should be first
    const cards = screen.getAllByTestId("task-card");
    expect(cards[0]).toHaveTextContent("新しいタスク");

    // Click 更新日時 to toggle to asc
    await user.click(screen.getByText(/更新日時/));
    const cardsAsc = screen.getAllByTestId("task-card");
    expect(cardsAsc[0]).toHaveTextContent("古いタスク");
  });

  it("優先度フィルターで「高」を選ぶと高優先度タスクのみ表示される", async () => {
    const user = userEvent.setup();
    const tasks = [
      createTask({ title: "高優先", priority: "high" }),
      createTask({ title: "低優先", priority: "low" }),
    ];
    saveTasks(tasks);

    render(<TaskBoard />);

    expect(screen.getByText("高優先")).toBeInTheDocument();
    expect(screen.getByText("低優先")).toBeInTheDocument();

    const prioritySelect = screen.getAllByRole("combobox").find(
      (el) => (el as HTMLSelectElement).options[1]?.textContent === "高"
    ) as HTMLSelectElement;

    await user.selectOptions(prioritySelect, "high");

    expect(screen.getByText("高優先")).toBeInTheDocument();
    expect(screen.queryByText("低優先")).not.toBeInTheDocument();
  });
});
