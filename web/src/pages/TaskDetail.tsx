import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { taskApi } from '../api';
import type { TaskDetail, StepLog, TaskResultData } from '../api';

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

export default function TaskDetail() {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const [task, setTask] = useState<TaskDetail | null>(null);
  const [steps, setSteps] = useState<StepLog[]>([]);
  const [result, setResult] = useState<TaskResultData | null>(null);
  const [feedbackScore, setFeedbackScore] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchDetail = async () => {
    if (!taskId) return;
    setLoading(true);
    try {
      const [taskRes, stepsRes, resultRes] = await Promise.all([
        taskApi.getDetail(Number(taskId)),
        taskApi.getSteps(Number(taskId)),
        taskApi.getResult(Number(taskId)).catch(() => ({ data: null })),
      ]);
      setTask(taskRes.data);
      setSteps(stepsRes.data || []);
      setResult(resultRes.data);
    } catch (err) {
      console.error('Failed to fetch task detail:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
    const interval = setInterval(() => {
      if (task && (task.status === 'pending' || task.status === 'invoking_tools' || task.status === 'generating_result')) {
        fetchDetail();
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [taskId, task?.status]);

  const handleFeedback = async () => {
    if (!taskId) return;
    try {
      await taskApi.submitFeedback(Number(taskId), {
        adopted: 1,
        feedbackScore,
        feedbackComment,
      });
      alert('反馈提交成功');
    } catch (err) {
      alert('反馈提交失败');
    }
  };

  const handleExport = async (format: 'md' | 'json') => {
    if (!taskId) return;
    try {
      const res = await taskApi.exportReport(Number(taskId), format);
      if (res.code === 0) {
        window.open(res.data.downloadUrl, '_blank');
      }
    } catch (err) {
      alert('导出失败');
    }
  };

  if (loading) {
    return <div className="empty-state">加载中...</div>;
  }

  if (!task) {
    return <div className="empty-state">任务不存在</div>;
  }

  const structuredResult = result?.structuredResult as any;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn btn-sm" onClick={() => navigate('/')}>← 返回</button>
          <h1>{task.taskName}</h1>
          <span className={`status-tag status-${task.status}`}>
            {STATUS_LABELS[task.status] || task.status}
          </span>
        </div>
        <p>
          {task.taskNo} · {TASK_TYPE_LABELS[task.taskType] || task.taskType}
          {task.startTime && ` · 开始: ${new Date(task.startTime).toLocaleString('zh-CN')}`}
          {task.finishTime && ` · 完成: ${new Date(task.finishTime).toLocaleString('zh-CN')}`}
        </p>
      </div>

      {task.errorMessage && (
        <div className="card" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
          错误信息：{task.errorMessage}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <div className="card">
            <h3 style={{ marginBottom: 16 }}>执行步骤</h3>
            {steps.length === 0 ? (
              <div className="empty-state">暂无步骤日志</div>
            ) : (
              <div className="step-timeline">
                {steps.map((step) => (
                  <div key={step.stepNo} className={`step-item step-${step.status}`}>
                    <div className="step-name">{step.stepName}</div>
                    <div className="step-meta">
                      {step.toolName && `工具: ${step.toolName} · `}
                      耗时: {step.durationMs}ms · {step.status === 'success' ? '成功' : '失败'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          {result && (
            <>
              <div className="card">
                <h3 style={{ marginBottom: 12 }}>分析摘要</h3>
                <p style={{ fontSize: 14, lineHeight: 1.6 }}>{result.summary}</p>

                {structuredResult && (
                  <div style={{ marginTop: 16 }}>
                    {structuredResult.riskLevel && (
                      <div style={{ marginBottom: 12 }}>
                        <strong>风险等级：</strong>
                        <span className={`risk-${structuredResult.riskLevel}`}>
                          {structuredResult.riskLevel === 'low' ? '低' :
                           structuredResult.riskLevel === 'medium' ? '中' : '高'}
                        </span>
                      </div>
                    )}

                    {structuredResult.anomalyLevel && (
                      <div style={{ marginBottom: 12 }}>
                        <strong>异常等级：</strong>
                        <span className={`risk-${structuredResult.anomalyLevel}`}>
                          {structuredResult.anomalyLevel === 'low' ? '低' :
                           structuredResult.anomalyLevel === 'medium' ? '中' : '高'}
                        </span>
                      </div>
                    )}

                    {structuredResult.issues && structuredResult.issues.length > 0 && (
                      <div style={{ marginBottom: 12 }}>
                        <strong>发现问题：</strong>
                        <ul className="issue-list">
                          {structuredResult.issues.map((issue: string, i: number) => (
                            <li key={i}>{issue}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {structuredResult.suggestions && structuredResult.suggestions.length > 0 && (
                      <div>
                        <strong>优化建议：</strong>
                        <ul className="suggestion-list">
                          {structuredResult.suggestions.map((s: string, i: number) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {structuredResult.rootCause && (
                      <div style={{ marginTop: 12 }}>
                        <strong>根因分析：</strong>
                        <p style={{ fontSize: 14, marginTop: 4 }}>{structuredResult.rootCause}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="card">
                <h3 style={{ marginBottom: 12 }}>诊断报告</h3>
                <div className="report-content" dangerouslySetInnerHTML={{
                  __html: result.reportMarkdown
                    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
                    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
                    .replace(/^- (.+)$/gm, '<li>$1</li>')
                    .replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
                    .replace(/\n/g, '<br/>')
                }} />

                <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                  <button className="btn btn-sm" onClick={() => handleExport('md')}>导出 Markdown</button>
                  <button className="btn btn-sm" onClick={() => handleExport('json')}>导出 JSON</button>
                </div>

                {task.status === 'success' && (
                  <div className="feedback-section">
                    <span style={{ fontSize: 14 }}>评价：</span>
                    <input
                      type="number"
                      className="score-input"
                      min={1}
                      max={5}
                      value={feedbackScore}
                      onChange={(e) => setFeedbackScore(Number(e.target.value))}
                    />
                    <input
                      type="text"
                      placeholder="反馈意见（可选）"
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                      style={{ flex: 1, padding: '6px 10px', border: '1px solid var(--border)', borderRadius: 4 }}
                    />
                    <button className="btn btn-sm btn-primary" onClick={handleFeedback}>提交反馈</button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
