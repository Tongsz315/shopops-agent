import { Routes, Route, NavLink } from 'react-router-dom';
import TaskList from './pages/TaskList';
import CreateTask from './pages/CreateTask';
import TaskDetail from './pages/TaskDetail';
import ToolList from './pages/ToolList';

function App() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          ShopOps Agent
          <span>电商运营智能体平台</span>
        </div>
        <ul className="sidebar-nav">
          <li>
            <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>
              任务列表
            </NavLink>
          </li>
          <li>
            <NavLink to="/create" className={({ isActive }) => isActive ? 'active' : ''}>
              创建任务
            </NavLink>
          </li>
          <li>
            <NavLink to="/tools" className={({ isActive }) => isActive ? 'active' : ''}>
              工具管理
            </NavLink>
          </li>
        </ul>
      </aside>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<TaskList />} />
          <Route path="/create" element={<CreateTask />} />
          <Route path="/tasks/:taskId" element={<TaskDetail />} />
          <Route path="/tools" element={<ToolList />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
