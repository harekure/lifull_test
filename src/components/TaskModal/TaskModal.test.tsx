import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskModal } from "./TaskModal";
import type { Task } from "../../types/task";

function createDoneTask(): Task {
  return {
    id: "test-id-1",
    title: "完了タスク",
    description: "完了した説明",
    status: "done",
    priority: "high",
    assignee: "田中",
    dueDate: "2026-12-31",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

describe("TaskModal", () => {
  it("完了済みタスクを編集モーダルで開いたとき、status フィールドが 'done' で表示される", () => {
    const task = createDoneTask();
    render(<TaskModal task={task} onSave={vi.fn()} onClose={vi.fn()} />);

    const statusSelect = screen.getByLabelText("ステータス") as HTMLSelectElement;
    expect(statusSelect.value).toBe("done");
  });

  it("タイトルを変更して保存したとき、status は 'done' のまま", async () => {
    const user = userEvent.setup();
    const task = createDoneTask();
    const onSave = vi.fn();

    render(<TaskModal task={task} onSave={onSave} onClose={vi.fn()} />);

    const titleInput = screen.getByLabelText("タイトル");
    await user.clear(titleInput);
    await user.type(titleInput, "変更後タイトル");

    await user.click(screen.getByText("保存"));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "変更後タイトル",
        status: "done",
      })
    );
  });

  it("タイトルが空のまま保存しようとするとエラーが表示される", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(<TaskModal task={null} onSave={onSave} onClose={vi.fn()} />);

    await user.click(screen.getByText("保存"));

    expect(screen.getByRole("alert")).toHaveTextContent("タイトルは必須です");
    expect(onSave).not.toHaveBeenCalled();
  });
});
