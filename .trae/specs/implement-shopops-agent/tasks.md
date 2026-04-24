# Tasks

## Phase 1: 项目基础架构与数据层

- [x] Task 1: 初始化项目结构与后端框架
  - [x] SubTask 1.1: 初始化 Node.js 项目，配置 package.json、tsconfig.json、ESLint
  - [x] SubTask 1.2: 搭建 Express/Koa 后端框架，统一 API 响应格式中间件（code/message/data）
  - [x] SubTask 1.3: 配置 MySQL 数据库连接（使用 mysql2 或 TypeORM/Prisma 等 ORM）
  - [x] SubTask 1.4: 配置环境变量管理（.env 文件，含 DB_HOST、DB_PORT、DB_NAME、DB_USER、DB_PASSWORD、PORT 等）
  - [x] SubTask 1.5: 配置项目启动脚本（dev / build / start）

- [x] Task 2: 数据库初始化与 Mock 数据填充
  - [x] SubTask 2.1: 执行 schema.sql 创建全部 10 张表（user、task、task_step_log、task_result、tool_registry、notify_record、product_mock_data、review_mock_data、campaign_mock_data、competitor_mock_data）
  - [x] SubTask 2.2: 为 task 表补充索引（idx_task_type、idx_status、idx_created_by）以优化查询性能
  - [x] SubTask 2.3: 编写并执行 Mock 数据填充脚本，为 4 张 mock 表插入演示数据（product_mock_data 10+ 条、review_mock_data 30+ 条、campaign_mock_data 50+ 条、competitor_mock_data 10+ 条）
  - [x] SubTask 2.4: 向 tool_registry 表插入 6 个工具的注册记录（ProductInfoTool、OrderStatsTool、ReviewInsightTool、InventoryTool、CompetitorTool、NotifyTool）
  - [x] SubTask 2.5: 插入默认测试用户记录到 user 表

## Phase 2: MCP 工具层实现

- [x] Task 3: 实现 MCP 工具统一调用框架
  - [x] SubTask 3.1: 创建工具注册表读取服务（从 tool_registry 表读取工具配置）
  - [x] SubTask 3.2: 实现统一工具调用路由 `POST /mcp/tools/:toolName/invoke`，解析 traceId、taskId、params
  - [x] SubTask 3.3: 实现统一返回格式封装（success / message / data / errorCode）
  - [x] SubTask 3.4: 实现工具调用超时控制（从 tool_registry.timeout_ms 读取，默认 5000ms）
  - [x] SubTask 3.5: 实现工具健康状态管理（根据 tool_registry.enabled 字段动态启停）

- [x] Task 4: 实现 6 个具体 MCP 工具
  - [x] SubTask 4.1: ProductInfoTool — 从 product_mock_data 查询商品基础画像
  - [x] SubTask 4.2: OrderStatsTool — 从 campaign_mock_data 聚合订单漏斗统计
  - [x] SubTask 4.3: ReviewInsightTool — 从 review_mock_data 分析评论情感与问题标签
  - [x] SubTask 4.4: InventoryTool — 从 product_mock_data 计算库存风险等级
  - [x] SubTask 4.5: CompetitorTool — 从 competitor_mock_data 查询竞品对比数据
  - [x] SubTask 4.6: NotifyTool — 写入 notify_record 表并模拟飞书/企微通知发送

## Phase 3: 核心业务 API 实现

- [x] Task 5: 实现任务中心 API（前端业务 API）
  - [x] SubTask 5.1: `POST /api/tasks` — 创建任务，生成 taskNo（格式 TASK+日期+序号），状态初始化为 pending
  - [x] SubTask 5.2: `GET /api/tasks` — 查询任务列表，支持分页（pageNum/pageSize）和筛选（taskType/status）
  - [x] SubTask 5.3: `GET /api/tasks/:taskId` — 查询任务详情
  - [x] SubTask 5.4: `GET /api/tasks/:taskId/steps` — 查询任务步骤日志
  - [x] SubTask 5.5: `GET /api/tasks/:taskId/result` — 查询任务结果（summary + structuredResult + reportMarkdown）
  - [x] SubTask 5.6: `POST /api/tasks/:taskId/feedback` — 提交结果反馈（adopted / feedbackScore / feedbackComment）
  - [x] SubTask 5.7: `POST /api/tasks/:taskId/export` — 导出报告（支持 md/json 格式，返回 downloadUrl）
  - [x] SubTask 5.8: `GET /api/tools` — 查询工具列表

- [x] Task 6: 实现内部 Agent 编排 API
  - [x] SubTask 6.1: `POST /internal/agent/execute` — 触发任务执行入口
  - [x] SubTask 6.2: `POST /internal/tasks/:taskId/status` — 更新任务状态
  - [x] SubTask 6.3: `POST /internal/tasks/:taskId/steps` — 写入步骤日志
  - [x] SubTask 6.4: `POST /internal/tasks/:taskId/result` — 保存任务结果

## Phase 4: Agent 编排引擎实现

- [x] Task 7: 实现任务状态机与编排模板
  - [x] SubTask 7.1: 定义任务状态机（pending → invoking_tools → generating_result → success / failed）
  - [x] SubTask 7.2: 创建编排模板配置，映射 taskType 到工具调用链路：
    - product_diagnosis: ProductInfoTool → OrderStatsTool → ReviewInsightTool → InventoryTool → CompetitorTool
    - campaign_review: OrderStatsTool → ReviewInsightTool（+ 基线期对比逻辑）
    - anomaly_alert: InventoryTool → ReviewInsightTool → NotifyTool（+ 异常规则判断）
  - [x] SubTask 7.3: 实现任务执行器 — 按编排模板顺序调用 MCP 工具，每步写入 task_step_log
  - [x] SubTask 7.4: 实现失败重试机制 — 工具调用失败时自动重试（默认最多 3 次，指数退避）
  - [x] SubTask 7.5: 实现 taskNo 生成器（格式 TASK + YYYYMMDD + 4位序号）

- [x] Task 8: 实现结果汇总与报告生成
  - [x] SubTask 8.1: 实现商品诊断结果汇总逻辑 — 聚合 5 个工具返回数据，生成 summary、structuredResult（riskLevel / issues / suggestions）、reportMarkdown
  - [x] SubTask 8.2: 实现活动复盘结果汇总逻辑 — 对比活动期与基线期数据，生成漏斗分析、SKU 排名、建议
  - [x] SubTask 8.3: 实现异常预警结果汇总逻辑 — 判断异常等级、根因分析、生成处理建议
  - [x] SubTask 8.4: 实现 JSON Schema 校验 — 对 LLM/汇总输出的 structuredResult 进行 Schema 校验后才入库
  - [x] SubTask 8.5: 实现报告导出功能 — 根据 format 参数生成 md/json 文件，返回下载链接

## Phase 5: 异常预警定时任务

- [x] Task 9: 实现异常预警调度
  - [x] SubTask 9.1: 实现定时扫描调度器（基于 node-cron 或 setInterval），周期性检查库存、差评率、转化率等指标
  - [x] SubTask 9.2: 定义异常规则（库存低于安全阈值、差评率超过 X%、转化率下降超过 Y%）
  - [x] SubTask 9.3: 命中规则时自动创建 anomaly_alert 类型任务（triggered_by=scheduled）
  - [x] SubTask 9.4: 任务完成后调用 NotifyTool 推送通知

## Phase 6: 前端任务工作台

- [x] Task 10: 搭建前端项目框架
  - [x] SubTask 10.1: 初始化 React/Vue 前端项目（Vite 脚手架）
  - [x] SubTask 10.2: 配置路由、状态管理、HTTP 请求库（axios）
  - [x] SubTask 10.3: 实现基础布局（侧边栏导航 + 主内容区）

- [x] Task 11: 实现前端核心页面
  - [x] SubTask 11.1: 任务列表页 — 展示任务列表、筛选、分页、状态标签
  - [x] SubTask 11.2: 创建任务页 — 表单输入（任务类型、名称、参数），提交创建
  - [x] SubTask 11.3: 任务详情页 — 展示任务信息、步骤日志时间线、结果结构化展示
  - [x] SubTask 11.4: 结果展示组件 — 结构化摘要、风险等级标签、建议列表、Markdown 报告预览
  - [x] SubTask 11.5: 反馈与导出 — 采纳按钮、评分、评论输入、导出按钮
  - [x] SubTask 11.6: 工具管理页 — 展示工具列表及启停状态

## Phase 7: 集成测试与质量保障

- [x] Task 12: 编写测试与验证
  - [x] SubTask 12.1: 编写 MCP 工具层单元测试（6 个工具的调用与返回格式验证）
  - [x] SubTask 12.2: 编写 API 集成测试（任务创建→执行→结果查询→反馈→导出全链路）
  - [x] SubTask 12.3: 编写 Agent 编排引擎测试（三种任务类型的编排流程验证）
  - [x] SubTask 12.4: 验证 MVP 成功指标（任务创建成功率 > 95%、完成率 > 85%、导出成功率 > 95%）

# Task Dependencies
- [Task 2] depends on [Task 1] — 数据库初始化需要项目框架先就绪
- [Task 3] depends on [Task 2] — 工具框架需要数据库表和 Mock 数据
- [Task 4] depends on [Task 3] — 具体工具实现依赖统一调用框架
- [Task 5] depends on [Task 2] — 业务 API 需要数据库表结构
- [Task 6] depends on [Task 2] — 内部 API 需要数据库表结构
- [Task 7] depends on [Task 3, Task 4, Task 6] — 编排引擎需要工具层和内部 API
- [Task 8] depends on [Task 7] — 结果汇总依赖编排引擎执行完成
- [Task 9] depends on [Task 7, Task 8] — 定时任务依赖编排引擎和结果生成
- [Task 10] depends on [Task 5] — 前端需要后端 API 可用
- [Task 11] depends on [Task 10] — 页面实现依赖前端框架
- [Task 12] depends on [Task 8, Task 9, Task 11] — 测试需要全部功能就绪

# Parallelizable Work
- Task 4 和 Task 5 可并行 — 工具实现与业务 API 无直接依赖
- Task 4 和 Task 6 可并行 — 工具实现与内部 API 无直接依赖
- Task 10 可在 Task 5 完成后提前启动 — 前端框架搭建不依赖全部后端
