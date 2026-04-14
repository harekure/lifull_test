import type { Task, TaskStatus } from "../../types/task";
import styles from "./TaskCard.module.css";

interface TaskCardProps {
  task: Task;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const STATUS_FLOW: TaskStatus[] = ["todo", "doing", "done"];

function getDueDateClass(dueDate: string | null): string {
  if (!dueDate) return "";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate + "T00:00:00");
  const diff = (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
  if (diff < 0) return styles.overdue;
  if (diff <= 3) return styles.dueSoon;
  return styles.dueNormal;
}

export function TaskCard({ task, onStatusChange, onEdit, onDelete }: TaskCardProps) {
  const statusIndex = STATUS_FLOW.indexOf(task.status);
  const canGoBack = statusIndex > 0;
  const canGoNext = statusIndex < STATUS_FLOW.length - 1;

  return (
    <div className={`${styles.card} ${task.status === "done" ? styles.done : ""}`} data-testid="task-card">
      <div className={styles.titleRow}>
        <span className={styles.title}>{task.title}</span>
        <span className={`${styles.badge} ${styles[task.priority]}`}>
          {task.priority === "high" ? "高" : task.priority === "medium" ? "中" : "低"}
        </span>
      </div>
      <div className={styles.meta}>担当: {task.assignee || "未設定"}</div>
      {task.dueDate && (
        <div className={`${styles.dueDate} ${getDueDateClass(task.dueDate)}`}>
          期日: {task.dueDate}
        </div>
      )}
      <div className={styles.actions}>
        {canGoBack && (
          <button onClick={() => onStatusChange(task.id, STATUS_FLOW[statusIndex - 1])}>
            ← 戻す
          </button>
        )}
        {canGoNext && (
          <button onClick={() => onStatusChange(task.id, STATUS_FLOW[statusIndex + 1])}>
            次へ →
          </button>
        )}
        <button onClick={() => onEdit(task)}>編集</button>
        <button onClick={() => onDelete(task.id)}>削除</button>
      </div>
    </div>
  );
}
