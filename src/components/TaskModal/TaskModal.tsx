import { useReducer, useState } from "react";
import type { Task, TaskStatus, TaskPriority } from "../../types/task";
import styles from "./TaskModal.module.css";

interface TaskModalProps {
  task: Task | null; // null = new task
  onSave: (data: Partial<Task> & { title: string }) => void;
  onClose: () => void;
}

interface FieldState {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  dueDate: string;
}

type FieldAction =
  | { type: "SET_TITLE"; value: string }
  | { type: "SET_DESCRIPTION"; value: string }
  | { type: "SET_STATUS"; value: TaskStatus }
  | { type: "SET_PRIORITY"; value: TaskPriority }
  | { type: "SET_ASSIGNEE"; value: string }
  | { type: "SET_DUE_DATE"; value: string };

function fieldReducer(state: FieldState, action: FieldAction): FieldState {
  switch (action.type) {
    case "SET_TITLE":
      return { ...state, title: action.value };
    case "SET_DESCRIPTION":
      return { ...state, description: action.value };
    case "SET_STATUS":
      return { ...state, status: action.value };
    case "SET_PRIORITY":
      return { ...state, priority: action.value };
    case "SET_ASSIGNEE":
      return { ...state, assignee: action.value };
    case "SET_DUE_DATE":
      return { ...state, dueDate: action.value };
    default:
      return state;
  }
}

export function TaskModal({ task, onSave, onClose }: TaskModalProps) {
  const isEditing = task !== null;

  const [fields, dispatch] = useReducer(fieldReducer, {
    title: task?.title ?? "",
    description: task?.description ?? "",
    status: task?.status ?? "todo",
    priority: task?.priority ?? "medium",
    assignee: task?.assignee ?? "",
    dueDate: task?.dueDate ?? "",
  });

  const [error, setError] = useState("");

  const handleSave = () => {
    if (!fields.title.trim()) {
      setError("タイトルは必須です");
      return;
    }
    setError("");

    const data: Partial<Task> & { title: string } = {
      title: fields.title.trim(),
      description: fields.description,
      status: fields.status,
      priority: fields.priority,
      assignee: fields.assignee,
      dueDate: fields.dueDate || null,
    };

    onSave(data);
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={isEditing ? "タスク編集" : "タスク新規作成"}>
        <h2>{isEditing ? "タスク編集" : "タスク新規作成"}</h2>

        <div className={styles.field}>
          <label htmlFor="task-title">タイトル</label>
          <input
            id="task-title"
            value={fields.title}
            onChange={(e) => dispatch({ type: "SET_TITLE", value: e.target.value })}
          />
          {error && <div className={styles.error} role="alert">{error}</div>}
        </div>

        <div className={styles.field}>
          <label htmlFor="task-description">説明</label>
          <textarea
            id="task-description"
            value={fields.description}
            onChange={(e) => dispatch({ type: "SET_DESCRIPTION", value: e.target.value })}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="task-status">ステータス</label>
          <select
            id="task-status"
            value={fields.status}
            onChange={(e) => dispatch({ type: "SET_STATUS", value: e.target.value as TaskStatus })}
          >
            <option value="todo">未着手</option>
            <option value="doing">進行中</option>
            <option value="done">完了</option>
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="task-priority">優先度</label>
          <select
            id="task-priority"
            value={fields.priority}
            onChange={(e) => dispatch({ type: "SET_PRIORITY", value: e.target.value as TaskPriority })}
          >
            <option value="high">高</option>
            <option value="medium">中</option>
            <option value="low">低</option>
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="task-assignee">担当者</label>
          <input
            id="task-assignee"
            value={fields.assignee}
            onChange={(e) => dispatch({ type: "SET_ASSIGNEE", value: e.target.value })}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="task-dueDate">期日</label>
          <input
            id="task-dueDate"
            type="date"
            value={fields.dueDate}
            onChange={(e) => dispatch({ type: "SET_DUE_DATE", value: e.target.value })}
          />
        </div>

        <div className={styles.actions}>
          <button className={styles.cancelBtn} onClick={onClose}>キャンセル</button>
          <button className={styles.saveBtn} onClick={handleSave}>保存</button>
        </div>
      </div>
    </div>
  );
}
