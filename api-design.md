# ShopOps Agent API Design

## 1. 设计原则
- 前端业务 API 和内部 Agent API 分层。
- MCP 工具调用接口统一格式。
- 所有接口统一返回 `code`、`message`、`data`。
- 关键任务流程支持状态追踪和错误透出。

---

## 2. 前端业务 API

### 2.1 创建任务
**POST** `/api/tasks`

请求体：
```json
{
  "taskType": "product_diagnosis",
  "taskName": "商品A近30天诊断",
  "inputPayload": {
    "productId": 10001,
    "dateRange": "30d"
  }
}
```

返回：
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "taskId": 101,
    "taskNo": "TASK202604230001",
    "status": "pending"
  }
}
```

### 2.2 查询任务列表
**GET** `/api/tasks?pageNum=1&pageSize=10&taskType=product_diagnosis&status=success`

返回：
```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "taskId": 101,
        "taskNo": "TASK202604230001",
        "taskType": "product_diagnosis",
        "taskName": "商品A近30天诊断",
        "status": "success",
        "createdAt": "2026-04-23 10:00:00"
      }
    ],
    "total": 1
  }
}
```

### 2.3 查询任务详情
**GET** `/api/tasks/{taskId}`

返回：
```json
{
  "code": 0,
  "data": {
    "taskId": 101,
    "taskNo": "TASK202604230001",
    "taskType": "product_diagnosis",
    "taskName": "商品A近30天诊断",
    "status": "success",
    "inputPayload": {
      "productId": 10001,
      "dateRange": "30d"
    },
    "startTime": "2026-04-23 10:00:00",
    "finishTime": "2026-04-23 10:00:08"
  }
}
```

### 2.4 查询任务步骤日志
**GET** `/api/tasks/{taskId}/steps`

返回：
```json
{
  "code": 0,
  "data": [
    {
      "stepNo": 1,
      "stepName": "query_product_info",
      "toolName": "ProductInfoTool",
      "status": "success",
      "durationMs": 120
    },
    {
      "stepNo": 2,
      "stepName": "query_order_stats",
      "toolName": "OrderStatsTool",
      "status": "success",
      "durationMs": 150
    }
  ]
}
```

### 2.5 查询任务结果
**GET** `/api/tasks/{taskId}/result`

返回：
```json
{
  "code": 0,
  "data": {
    "summary": "该商品近30天转化率下降，主要受差评增多与库存紧张影响。",
    "structuredResult": {
      "riskLevel": "medium",
      "issues": [
        "差评中物流慢问题上升",
        "库存低于安全阈值"
      ],
      "suggestions": [
        "优化物流说明",
        "补充安全库存",
        "优化商品标题卖点"
      ]
    },
    "reportMarkdown": "## 商品诊断报告 ..."
  }
}
```

### 2.6 提交结果反馈
**POST** `/api/tasks/{taskId}/feedback`

请求体：
```json
{
  "adopted": 1,
  "feedbackScore": 5,
  "feedbackComment": "建议基本可直接用"
}
```

### 2.7 导出报告
**POST** `/api/tasks/{taskId}/export`

请求体：
```json
{
  "format": "md"
}
```

返回：
```json
{
  "code": 0,
  "data": {
    "downloadUrl": "/exports/task_101_report.md"
  }
}
```

### 2.8 查询工具列表
**GET** `/api/tools`

返回：
```json
{
  "code": 0,
  "data": [
    {
      "toolName": "ProductInfoTool",
      "toolType": "query",
      "enabled": 1
    }
  ]
}
```

---

## 3. 内部 Agent 编排 API

### 3.1 执行任务
**POST** `/internal/agent/execute`

请求体：
```json
{
  "taskId": 101
}
```

说明：创建任务后，由异步执行器或消息队列触发。

### 3.2 更新任务状态
**POST** `/internal/tasks/{taskId}/status`

请求体：
```json
{
  "status": "invoking_tools",
  "errorMessage": ""
}
```

### 3.3 写入步骤日志
**POST** `/internal/tasks/{taskId}/steps`

请求体：
```json
{
  "stepNo": 1,
  "stepName": "query_product_info",
  "toolName": "ProductInfoTool",
  "status": "success",
  "durationMs": 120,
  "inputPayload": {
    "productId": 10001
  },
  "outputPayload": {
    "productName": "商品A"
  }
}
```

### 3.4 保存任务结果
**POST** `/internal/tasks/{taskId}/result`

请求体：
```json
{
  "summary": "该商品存在转化下滑风险",
  "structuredResult": {
    "riskLevel": "medium"
  },
  "reportMarkdown": "## 商品诊断报告 ..."
}
```

---

## 4. MCP 工具 API 设计

建议每个工具统一成：
- 路径统一
- 入参统一
- 出参统一
- 错误格式统一

### 4.1 统一请求格式
**POST** `/mcp/tools/{toolName}/invoke`

请求体：
```json
{
  "traceId": "TRACE20260423001",
  "taskId": 101,
  "params": {
    "productId": 10001,
    "dateRange": "30d"
  }
}
```

### 4.2 成功返回
```json
{
  "success": true,
  "message": "ok",
  "data": {
    "productName": "商品A",
    "stock": 12
  }
}
```

### 4.3 失败返回
```json
{
  "success": false,
  "message": "timeout",
  "errorCode": "TOOL_TIMEOUT",
  "data": null
}
```

---

## 5. 具体工具接口示例

### 5.1 ProductInfoTool
**POST** `/mcp/tools/ProductInfoTool/invoke`

params:
```json
{
  "productId": 10001
}
```

返回 data:
```json
{
  "productId": 10001,
  "productName": "商品A",
  "categoryName": "家居用品",
  "price": 129.9,
  "stock": 12,
  "rating": 4.3
}
```

### 5.2 OrderStatsTool
**POST** `/mcp/tools/OrderStatsTool/invoke`

params:
```json
{
  "productId": 10001,
  "dateRange": "30d"
}
```

返回 data:
```json
{
  "exposure": 12000,
  "clickCount": 1300,
  "addToCartCount": 260,
  "orderCount": 98,
  "payCount": 88,
  "gmv": 11431.2,
  "conversionRate": 0.0733
}
```

### 5.3 ReviewInsightTool
**POST** `/mcp/tools/ReviewInsightTool/invoke`

params:
```json
{
  "productId": 10001,
  "dateRange": "30d"
}
```

返回 data:
```json
{
  "positiveRate": 0.72,
  "negativeRate": 0.18,
  "topIssues": [
    "发货慢",
    "包装破损",
    "尺寸偏小"
  ],
  "summary": "近期差评主要集中在物流时效和包装问题。"
}
```

### 5.4 InventoryTool
**POST** `/mcp/tools/InventoryTool/invoke`

params:
```json
{
  "productId": 10001
}
```

返回 data:
```json
{
  "stock": 12,
  "safeThreshold": 30,
  "riskLevel": "high",
  "shippingDelayRate": 0.12
}
```

### 5.5 CompetitorTool
**POST** `/mcp/tools/CompetitorTool/invoke`

params:
```json
{
  "categoryName": "家居用品",
  "productName": "商品A"
}
```

返回 data:
```json
{
  "avgPrice": 119.5,
  "priceRank": "higher_than_average",
  "competitorSellingPoints": [
    "次日达",
    "加厚材质",
    "买一送一"
  ],
  "summary": "当前商品定价略高，核心卖点表达弱于竞品。"
}
```

### 5.6 NotifyTool
**POST** `/mcp/tools/NotifyTool/invoke`

params:
```json
{
  "channel": "feishu",
  "receiver": "user_001",
  "message": "商品A库存告急，请及时补货"
}
```

返回 data:
```json
{
  "sendStatus": "success",
  "sendTime": "2026-04-23 11:30:00"
}
```
