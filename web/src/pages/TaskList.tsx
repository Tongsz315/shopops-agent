import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { taskApi, TaskListItem } from '../api';

const TASK_TYPE_LABELS: Record<string, string> = {
  product_diagnosis: '商品诊断',
  campaign_review: '活动复盘',
  anomaly_alert: '异常预警',
};

const STATUS_LABELS: Record<string, string> = {
  pending: '等待中',
  invoking_tools: '执行中',
  generating_result: '生成结果',
  success: '已完成',
  failed: '失败',
};

export default function TaskList() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<TaskListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [pageSize] = useState(10);
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const params: any = { pageNum, pageSize };
      if (filterType) params.taskType = filterType;
      if (filterStatus) params.status = filterStatus;
      const res = await taskApi.getList(params);
      setTasks(res.data?.list || []);
      setTotal(res.data?.total || 0);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [pageNum, filterType, filterStatus]);

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div>
      <div className="page-header">
        <h1>任务列表</h1>
        <p>查看和管理所有运营任务</p>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          <select value={filterType} onChange={(e) => { setFilterType(e.target.value); setPageNum(1); }}>
            <option value="">全部类型</option>
            <option value="product_diagnosis">商品诊断</option>
            <option value="campaign_review">活动复盘</option>
            <option value="anomaly_alert">异常预警</option>
          </select>
          <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPageNum(1); }}>
            <option value="">全部状态</option>
            <option value="pending">等待中</option>
            <option value="invoking_tools">执行中</option>
            <option value="generating_result">生成结果</option>
            <option value="success">已完成</option>
            <option value="failed">失败</option>
          </select>
          <button className="btn btn-primary" onClick={() => navigate('/create')}>+ 创建任务</button>
        </div>

        {loading ? (
          <div className="empty-state">加载中...</div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">暂无任务数据</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>任务编号</th>
                <th>任务名称</th>
                <th>类型</th>
                <th>状态</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.taskId}>
                  <td>{task.taskNo}</td>
                  <td>{task.taskName}</td>
                  <td>{TASK_TYPE_LABELS[task.taskType] || task.taskType}</td>
                  <td>
                    <span className={`status-tag status-${task.status}`}>
                      {STATUS_LABELS[task.status] || task.status}
                    </span>
                  </td>
                  <td>{task.createdAt ? new Date(task.createdAt).toLocaleString('zh-CN') : '-'}</td>
                  <td>
                    <button className="btn btn-sm" onClick={() => navigate(`/tasks/${task.taskId}`)}>
                      查看详情
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {totalPages > 1 && (
          <div className="pagination">
            <button className="btn btn-sm" disabled={pageNum <= 1} onClick={() => setPageNum(pageNum - 1)}>上一页</button>
            <span>{pageNum} / {totalPages}</span>
            <button className="btn btn-sm" disabled={pageNum >= totalPages} onClick={() => setPageNum(pageNum + 1)}>下一页</button>
          </div>
        )}
      </div>
    </div>
  );
}
