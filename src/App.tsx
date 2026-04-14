import { TaskBoard } from "./components/TaskBoard/TaskBoard";

function App() {
  return (
    <div>
      <header style={{ padding: "16px 24px", borderBottom: "1px solid #e0e0e0" }}>
        <h1 style={{ margin: 0, fontSize: "20px" }}>タスク管理</h1>
      </header>
      <TaskBoard />
    </div>
  );
}

export default App;
