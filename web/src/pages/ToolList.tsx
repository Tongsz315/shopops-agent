import { useState, useEffect } from 'react';
import { toolApi, ToolItem } from '../api';

export default function ToolList() {
  const [tools, setTools] = useState<ToolItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTools = async () => {
    setLoading(true);
    try {
      const res = await toolApi.getList();
      setTools(res.data || []);
    } catch (err) {
      console.error('Failed to fetch tools:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTools();
  }, []);

  const TOOL_TYPE_LABELS: Record<string, string> = {
    query: '查询类',
    analysis: '分析类',
    notify: '通知类',
  };

  return (
    <div>
      <div className="page-header">
        <h1>工具管理</h1>
        <p>查看已注册的 MCP 工具及其状态</p>
      </div>

      <div className="card">
        {loading ? (
          <div className="empty-state">加载中...</div>
        ) : tools.length === 0 ? (
          <div className="empty-state">暂无工具数据</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>工具名称</th>
                <th>工具类型</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              {tools.map((tool) => (
                <tr key={tool.toolName}>
                  <td style={{ fontFamily: 'monospace' }}>{tool.toolName}</td>
                  <td>{TOOL_TYPE_LABELS[tool.toolType] || tool.toolType}</td>
                  <td>
                    <span className={`status-tag ${tool.enabled ? 'status-success' : 'status-failed'}`}>
                      {tool.enabled ? '已启用' : '已禁用'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
