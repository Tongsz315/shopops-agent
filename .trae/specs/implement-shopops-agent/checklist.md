# Checklist

## Phase 1: 项目基础架构与数据层

* [x] 项目可正常启动，后端服务监听指定端口

* [x] MySQL 数据库连接成功，10 张表全部创建

* [x] task 表具备 idx\_task\_type、idx\_status、idx\_created\_by 索引

* [x] 4 张 mock 表已填充演示数据（product 10+、review 30+、campaign 50+、competitor 10+）

* [x] tool\_registry 表已注册 6 个工具

* [x] user 表已插入默认测试用户

* [x] 统一 API 响应格式中间件生效（所有接口返回 code/message/data）

## Phase 2: MCP 工具层

* [x] `POST /mcp/tools/:toolName/invoke` 统一路由可正常工作

* [x] 工具调用返回统一格式 { success, message, data } 或 { success, message, errorCode, data: null }

* [x] 工具调用超时控制生效（超过 timeout\_ms 返回 TOOL\_TIMEOUT 错误）

* [x] 工具 enabled=false 时调用返回工具已禁用提示

* [x] ProductInfoTool 能从 product\_mock\_data 返回商品基础画像

* [x] OrderStatsTool 能从 campaign\_mock\_data 聚合返回订单漏斗统计

* [x] ReviewInsightTool 能从 review\_mock\_data 返回评论情感分析与问题标签

* [x] InventoryTool 能从 product\_mock\_data 返回库存风险等级

* [x] CompetitorTool 能从 competitor\_mock\_data 返回竞品对比数据

* [x] NotifyTool 能写入 notify\_record 表并模拟通知发送

## Phase 3: 核心业务 API

* [x] `POST /api/tasks` 创建任务成功，返回 taskId、taskNo（格式 TASK+日期+序号）、status=pending

* [x] `GET /api/tasks` 返回分页任务列表，支持 taskType/status 筛选

* [x] `GET /api/tasks/:taskId` 返回任务详情含 inputPayload、时间戳

* [x] `GET /api/tasks/:taskId/steps` 返回有序步骤日志列表

* [x] `GET /api/tasks/:taskId/result` 返回 summary + structuredResult + reportMarkdown

* [x] `POST /api/tasks/:taskId/feedback` 反馈数据持久化到 task\_result

* [x] `POST /api/tasks/:taskId/export` 支持 md/json 格式导出，返回 downloadUrl

* [x] `GET /api/tools` 返回已注册工具列表及启停状态

* [x] `POST /internal/agent/execute` 能触发任务执行

* [x] `POST /internal/tasks/:taskId/status` 能更新任务状态

* [x] `POST /internal/tasks/:taskId/steps` 能写入步骤日志

* [x] `POST /internal/tasks/:taskId/result` 能保存任务结果

## Phase 4: Agent 编排引擎

* [x] 任务状态机正确流转：pending → invoking\_tools → generating\_result → success / failed

* [x] product\_diagnosis 编排按顺序调用 5 个工具（ProductInfo → OrderStats → ReviewInsight → Inventory → Competitor）

* [x] campaign\_review 编排调用工具并完成基线期对比

* [x] anomaly\_alert 编排调用工具并判断异常规则

* [x] 工具调用失败时自动重试（最多 3 次，指数退避）

* [x] taskNo 生成格式正确（TASK + YYYYMMDD + 4位序号）

* [x] 商品诊断结果包含 riskLevel、issues、suggestions

* [x] 活动复盘结果包含漏斗对比、SKU 排名、运营建议

* [x] 异常预警结果包含异常等级、根因分析、处理建议

* [x] structuredResult 通过 JSON Schema 校验后才入库

* [x] 报告导出 md/json 文件可正常下载

## Phase 5: 异常预警定时任务

* [x] 定时扫描器按配置周期运行

* [x] 库存低于安全阈值时触发预警任务

* [x] 差评率超过阈值时触发预警任务

* [x] 转化率下降超过阈值时触发预警任务

* [x] 预警任务 triggered\_by=scheduled

* [x] 预警任务完成后通过 NotifyTool 推送通知

## Phase 6: 前端任务工作台

* [x] 前端项目可正常启动与访问

* [x] 任务列表页展示任务列表、筛选、分页、状态标签

* [x] 创建任务页表单可提交创建任务

* [x] 任务详情页展示任务信息、步骤日志时间线、结果

* [x] 结果展示组件显示结构化摘要、风险等级、建议列表

* [x] 反馈与导出功能可用（采纳、评分、导出）

* [x] 工具管理页展示工具列表及启停状态

## Phase 7: 集成测试与质量保障

* [x] 6 个 MCP 工具单元测试全部通过

* [x] 任务全链路集成测试通过（创建→执行→查询→反馈→导出）

* [x] 三种任务类型编排流程测试通过

* [x] MVP 成功指标验证：任务创建成功率 > 95%

* [x] MVP 成功指标验证：任务完成率 > 85%

* [x] MVP 成功指标验证：报告导出成功率 > 95%

* [x] MVP 成功指标验证：平均任务耗时 < 10 秒

* [x] MVP 成功指标验证：工具调用成功率 > 90%

* [x] MVP 成功指标验证：结构化输出合法率 > 95%

