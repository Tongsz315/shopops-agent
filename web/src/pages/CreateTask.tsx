import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { taskApi } from '../api';

export default function CreateTask() {
  const navigate = useNavigate();
  const [taskType, setTaskType] = useState('product_diagnosis');
  const [taskName, setTaskName] = useState('');
  const [productId, setProductId] = useState('');
  const [dateRange, setDateRange] = useState('30d');
  const [campaignName, setCampaignName] = useState('');
  const [channel, setChannel] = useState('feishu');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!taskName) {
      alert('请输入任务名称');
      return;
    }

    let inputPayload: Record<string, unknown> = {};
    if (taskType === 'product_diagnosis') {
      if (!productId) { alert('请输入商品ID'); return; }
      inputPayload = { productId: Number(productId), dateRange };
    } else if (taskType === 'campaign_review') {
      if (!productId) { alert('请输入商品ID'); return; }
      inputPayload = { productId: Number(productId), dateRange, campaignName };
    } else if (taskType === 'anomaly_alert') {
      if (!productId) { alert('请输入商品ID'); return; }
      inputPayload = { productId: Number(productId), monitorScope: `商品${productId}`, channel };
    }

    setSubmitting(true);
    try {
      const res = await taskApi.create({ taskType, taskName, inputPayload });
      if (res.code === 0) {
        navigate(`/tasks/${res.data.taskId}`);
      } else {
        alert('创建失败: ' + (res.message || '未知错误'));
      }
    } catch (err: any) {
      alert('创建失败: ' + (err.message || '网络错误'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>创建任务</h1>
        <p>选择任务类型并填写参数，系统将自动执行分析</p>
      </div>

      <div className="card" style={{ maxWidth: 600 }}>
        <div className="form-group">
          <label>任务类型</label>
          <select value={taskType} onChange={(e) => setTaskType(e.target.value)}>
            <option value="product_diagnosis">商品诊断</option>
            <option value="campaign_review">活动复盘</option>
            <option value="anomaly_alert">异常预警</option>
          </select>
        </div>

        <div className="form-group">
          <label>任务名称</label>
          <input
            type="text"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            placeholder={
              taskType === 'product_diagnosis' ? '如：商品A近30天诊断' :
              taskType === 'campaign_review' ? '如：618活动复盘' : '如：库存异常预警'
            }
          />
        </div>

        <div className="form-group">
          <label>商品ID</label>
          <input
            type="number"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            placeholder="如：1001"
          />
        </div>

        {(taskType === 'product_diagnosis' || taskType === 'campaign_review') && (
          <div className="form-group">
            <label>时间范围</label>
            <select value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
              <option value="7d">近7天</option>
              <option value="30d">近30天</option>
              <option value="90d">近90天</option>
            </select>
          </div>
        )}

        {taskType === 'campaign_review' && (
          <div className="form-group">
            <label>活动名称</label>
            <input
              type="text"
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              placeholder="如：618大促"
            />
          </div>
        )}

        {taskType === 'anomaly_alert' && (
          <div className="form-group">
            <label>通知渠道</label>
            <select value={channel} onChange={(e) => setChannel(e.target.value)}>
              <option value="feishu">飞书</option>
              <option value="wecom">企微</option>
            </select>
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
            {submitting ? '提交中...' : '创建并执行'}
          </button>
          <button className="btn" onClick={() => navigate('/')}>取消</button>
        </div>
      </div>
    </div>
  );
}
