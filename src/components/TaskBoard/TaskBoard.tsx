import { useState } from "react";
import type { Task, TaskStatus, TaskPriority } from "../../types/task";
import type { SortKey } from "../../hooks/useTasks";
import { useTasks } from "../../hooks/useTasks";
import { TaskCard } from "../TaskCard/TaskCard";
import { TaskModal } from "../TaskModal/TaskModal";
import styles from "./TaskBoard.module.css";

const SORT_LABELS: Record<SortKey, string> = {
  updatedAt: "更新日時",
  createdAt: "作成日時",
  dueDate: "期日",
  priority: "優先度",
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "未着手",
  doing: "進行中",
  done: "完了",
};

const COLUMNS: TaskStatus[] = ["todo", "doing", "done"];

export function TaskBoard() {
  const {
    tasks,
    sortKey,
    sortOrder,
    filters,
    setFilters,
    handleSort,
    handleAdd,
    handleUpdate,
    handleDelete,
  } = useTasks();

  const [modalTask, setModalTask] = useState<Task | null | undefined>(undefined);
  // undefined = closed, null = new task, Task = editing

  const openNewModal = () => setModalTask(null);
  const openEditModal = (task: Task) => setModalTask(task);
  const closeModal = () => setModalTask(undefined);

  const handleSave = (data: Partial<Task> & { title: string }) => {
    if (modalTask === null) {
      handleAdd({
        title: data.title,
        description: data.description ?? "",
        status: data.status ?? "todo",
        priority: data.priority ?? "medium",
        assignee: data.assignee ?? "",
        dueDate: data.dueDate ?? null,
      });
    } else if (modalTask) {
      handleUpdate(modalTask.id, data);
    }
    closeModal();
  };

  const handleStatusChange = (id: string, status: TaskStatus) => {
    handleUpdate(id, { status });
  };

  const handleDeleteTask = (id: string) => {
    if (window.confirm("このタスクを削除しますか？")) {
      handleDelete(id);
    }
  };

  return (
    <div className={styles.board}>
      <div className={styles.toolbar}>
        <div className={styles.sortButtons}>
          {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
            <button
              key={key}
              className={`${styles.sortBtn} ${sortKey === key ? styles.sortBtnActive : ""}`}
              onClick={() => handleSort(key)}
            >
              {SORT_LABELS[key]}
              {sortKey === key && (sortOrder === "asc" ? " ↑" : " ↓")}
            </button>
          ))}
        </div>

        <label>
          ステータス
          <select
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value as TaskStatus | "all" }))}
          >
            <option value="all">すべて</option>
            <option value="todo">未着手</option>
            <option value="doing">進行中</option>
            <option value="done">完了</option>
          </select>
        </label>

        <label>
          優先度
          <select
            value={filters.priority}
            onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value as TaskPriority | "all" }))}
          >
            <option value="all">すべて</option>
            <option value="high">高</option>
            <option value="medium">中</option>
            <option value="low">低</option>
          </select>
        </label>

        <input
          type="text"
          placeholder="検索..."
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
        />

        <button className={styles.addBtn} onClick={openNewModal}>
          + 新規作成
        </button>
      </div>

      <div className={styles.columns}>
        {COLUMNS.map((status) => {
          const columnTasks = tasks.filter((t) => t.status === status);
          return (
            <div key={status} className={styles.column}>
              <div className={styles.columnHeader}>
                {STATUS_LABELS[status]}
                <span className={styles.count}>({columnTasks.length})</span>
              </div>
              {columnTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onStatusChange={handleStatusChange}
                  onEdit={openEditModal}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          );
        })}
      </div>

      {modalTask !== undefined && (
        <TaskModal task={modalTask} onSave={handleSave} onClose={closeModal} />
      )}
    </div>
  );
}
