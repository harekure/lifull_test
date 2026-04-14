import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskCard } from "./TaskCard";
import type { Task } from "../../types/task";

function createTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "test-id-1",
    title: "テストタスク",
    description: "説明",
    status: "todo",
    priority: "medium",
    assignee: "田中",
    dueDate: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("TaskCard", () => {
  it("期日が過去のタスクに 'overdue' クラスが付く", () => {
    const task = createTask({ dueDate: "2020-01-01" });
    const { container } = render(
      <TaskCard
        task={task}
        onStatusChange={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const dueDateEl = container.querySelector("[class*='overdue']");
    expect(dueDateEl).not.toBeNull();
  });

  it("「次へ →」ボタン押下で status が 'todo' → 'doing' に変わる", async () => {
    const user = userEvent.setup();
    const task = createTask({ status: "todo" });
    const onStatusChange = vi.fn();

    render(
      <TaskCard
        task={task}
        onStatusChange={onStatusChange}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    await user.click(screen.getByText("次へ →"));
    expect(onStatusChange).toHaveBeenCalledWith("test-id-1", "doing");
  });

  it("完了済みタスクのタイトルに打ち消し線が入る", () => {
    const task = createTask({ status: "done" });
    const { container } = render(
      <TaskCard
        task={task}
        onStatusChange={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const doneCard = container.querySelector("[class*='done']");
    expect(doneCard).not.toBeNull();
  });
});
