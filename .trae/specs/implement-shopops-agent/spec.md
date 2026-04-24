# ShopOps Agent 完整实现 Spec

## Why
基于 PRD v1、API Design 和 schema.sql 三份文档，需要系统性地构建一个基于 MCP 协议的电商运营智能体平台（ShopOps Agent），解决电商运营中信息分散、流程非标准化、报告生成耗时、无法形成闭环等核心痛点。

## What Changes
- 从零构建 ShopOps Agent 全栈应用，包含后端 API 服务、MCP 工具层、Agent 编排引擎、前端任务工作台
- 实现三大核心场景：商品诊断、活动复盘、异常预警
- 基于 MySQL 持久化层存储用户、任务、工具注册、日志、结果等数据
- 提供模拟数据层以支持 MVP 阶段开发与演示

## Impact
- Affected specs: 无前置依赖，全新项目
- Affected code: 整个项目代码库（后端服务 + 数据库 + 前端界面）

---

## ADDED Requirements

### Requirement: 项目基础架构
系统 SHALL 提供完整的项目基础架构，包括：
- 后端 API 服务框架（Node.js / Express 或等效技术栈）
- MySQL 8.0+ 数据库连接与初始化
- 统一的 API 响应格式（code / message / data）
- 前端业务 API 与内部 Agent API 分层设计
- MCP 工具调用统一接口规范

#### Scenario: 项目启动成功
- **WHEN** 开发者执行启动命令
- **THEN** 后端服务正常监听端口，数据库连接成功，所有 API 路由注册完成

### Requirement: 用户管理模块
系统 SHALL 提供用户基础管理能力：
- 用户表（user）支持 id、username、email、role、status 字段
- 默认角色为 operator，支持 operator / supervisor / admin 等角色区分
- 接口保留鉴权入口（MVP 阶段可简化实现）

**隐含需求提取**：
- PRD 9.4 要求「历史任务按用户隔离查看」→ task 表需关联 created_by 字段 ✅（schema 已有）
- 需要基础的登录/认证机制以支持用户隔离

### Requirement: 任务中心模块
系统 SHALL 提供完整的任务生命周期管理：

#### Scenario: 创建任务
- **WHEN** 用户 POST `/api/tasks` 并传入 taskType、taskName、inputPayload
- **THEN** 系统返回 taskId、taskNo（格式 TASK+日期序号）、status=pending

#### Scenario: 查询任务列表
- **WHEN** 用户 GET `/api/tasks` 并可按 pageNum、pageSize、taskType、status 筛选
- **THEN** 返回分页任务列表及 total 总数

#### Scenario: 查询任务详情
- **WHEN** 用户 GET `/api/tasks/{taskId}`
- **THEN** 返回任务完整信息包括输入参数、时间戳、状态

#### Scenario: 任务状态流转
- **THEN** 任务状态机 SHALL 支持：pending → invoking_tools → generating_result → success / failed
- **THEN** 异常预警类任务 triggered_by 可为 scheduled（定时触发）

**隐含需求提取**：
- task_no 需要唯一且可读的生成规则（如 TASK202604230001）
- 需要异步任务执行机制（创建任务后不阻塞，由执行器/消息队列触发）

### Requirement: Agent 编排引擎
系统 SHALL 提供 Agent 任务编排能力：
- 内部 API `POST /internal/agent/execute` 触发任务执行
- 内部 API `POST /internal/tasks/{taskId}/status` 更新任务状态
- 子任务拆解：根据 taskType 决定调用哪些 MCP 工具及调用顺序
- 结果汇总：将各工具返回数据聚合为结构化诊断/复盘/预警结果
- 失败重试：工具调用失败时支持自动重试
- JSON Schema 校验：模型结构化输出需通过 Schema 校验

#### Scenario: 商品诊断编排
- **WHEN** 执行 product_diagnosis 类型任务
- **THEN** Agent 按顺序调用：ProductInfoTool → OrderStatsTool → ReviewInsightTool → InventoryTool → CompetitorTool → 汇总生成诊断结果

#### Scenario: 活动复盘编排
- **WHEN** 执行 campaign_review 类型任务
- **THEN** Agent 拉取活动期间数据与基线期对比，分析漏斗和 SKU 表现，调用评论/退款分析，生成复盘报告

#### Scenario: 异常预警编排
- **WHEN** 定时扫描命中异常规则
- **THEN** 触发根因分析任务，生成异常摘要，推送通知

**隐含需求提取**：
- 需要任务类型到工具调用链路的映射配置（编排模板）
- 需要大模型 LLM 集成用于「任务理解」「子任务拆解」「结果汇总」等智能步骤
- 需要状态机管理任务流转

### Requirement: MCP 工具层
系统 SHALL 提供统一的 MCP 工具注册、发现、调用和管理能力：

#### Scenario: 工具注册与发现
- **WHEN** 系统 GET `/api/tools`
- **THEN** 返回已注册工具列表（toolName、toolType、enabled 状态）

#### Scenario: 工具统一调用
- **WHEN** Agent POST `/mcp/tools/{toolName}/invoke` 并传入 traceId、taskId、params
- **THEN** 返回统一格式 { success, message, data } 或 { success, message, errorCode, data: null }

#### Scenario: 工具健康状态管理
- **THEN** tool_registry 表记录每个工具的 endpoint、method、timeout_ms、enabled 状态
- **THEN** 支持动态启停工具

**具体工具清单（6 个）**：

| 工具名 | 功能 | 入参 | 核心出参 |
|--------|------|------|----------|
| ProductInfoTool | 商品基础画像 | productId | productName, category, price, stock, rating |
| OrderStatsTool | 订单统计 | productId, dateRange | exposure, clickCount, conversionRate, gmv 等 |
| ReviewInsightTool | 评论分析 | productId, dateRange | positiveRate, topIssues, summary |
| InventoryTool | 库存风险 | productId | stock, safeThreshold, riskLevel, shippingDelayRate |
| CompetitorTool | 竞品对比 | categoryName, productName | avgPrice, priceRank, competitorSellingPoints |
| NotifyTool | 通知推送 | channel, receiver, message | sendStatus, sendTime |

**隐含需求提取**：
- 工具调用需要 traceId 支持全链路追踪
- 每个工具需要有超时控制（默认 5000ms）
- 工具调用失败需返回标准错误码（如 TOOL_TIMEOUT）

### Requirement: 执行日志模块
系统 SHALL 提供完整的任务执行过程可观测性：
- 记录每一步工具调用（step_no、step_name、tool_name）
- 记录入参与出参摘要（input_payload、output_payload JSON）
- 记录每步状态（success / failed）、耗时（duration_ms）、重试次数（retry_count）
- 记录错误信息（error_message）

#### Scenario: 查看步骤日志
- **WHEN** 用户 GET `/api/tasks/{taskId}/steps`
- **THEN** 返回该任务所有步骤的有序列表

**隐含需求提取**：
- task_step_log 需要对 task_id 建索引以支持高效查询
- 日志数据量可能较大，需考虑后续分页或截断策略

### Requirement: 任务结果模块
系统 SHALL 提供结构化的任务结果存储与展示：
- 文本摘要（summary）
- 结构化结果（structuredResult JSON）— 包含 riskLevel、issues、suggestions 等
- Markdown 格式报告（reportMarkdown）
- JSON 格式报告（reportJson）
- 用户反馈（adopted、feedbackScore、feedbackComment）

#### Scenario: 查询任务结果
- **WHEN** 用户 GET `/api/tasks/{taskId}/result`
- **THEN** 返回 summary、structuredResult、reportMarkdown

#### Scenario: 提交反馈
- **WHEN** 用户 POST `/api/tasks/{taskId}/feedback` 并传入 adopted、feedbackScore、feedbackComment
- **THEN** 反馈数据持久化到 task_result 表

**隐含需求提取**：
- task_result 与 task 是一对一关系（UNIQUE KEY uk_task_id）
- report_markdown 用 LONGTEXT 类型说明报告内容可能很长

### Requirement: 报告导出功能
系统 SHALL 支持 Markdown / JSON 格式的报告导出：

#### Scenario: 导出报告
- **WHEN** 用户 POST `/api/tasks/{taskId}/export` 并指定 format（md / json）
- **THEN** 返回 downloadUrl 供下载

**隐含需求提取**：
- 需要文件存储/临时文件服务支持导出下载
- 导出路径格式如 `/exports/task_{taskId}_report.{format}`

### Requirement: 通知与推送模块
系统 SHALL 支持异常预警场景的通知推送：
- 支持飞书（feishu）、企微（weCom）渠道
- notify_record 表记录每次推送的 task_id、channel、receiver、message、send_status
- NotifyTool 作为 MCP 工具统一封装通知能力

**隐含需求提取**：
- 9.4 要求「敏感操作只做建议，不直接执行」→ 通知仅做提醒，不含自动操作
- 需要人工确认节点（PRD 5.3 成功标准）

### Requirement: 模拟数据层
系统 SHALL 提供完整的 MVP 阶段模拟数据以支撑开发与演示：

#### 数据表清单（4 张 Mock 表）
1. **product_mock_data** — 商品基础数据（10+ 条）：product_id、name、category、price、stock、rating、sales、conversion_rate、refund_rate、shipping_delay_rate
2. **review_mock_data** — 评论模拟数据（30+ 条）：product_id、review_text、rating、sentiment、issue_tag
3. **campaign_mock_data** — 活动模拟数据（50+ 条）：campaign_name、product_id、stat_date、漏斗指标（exposure→pay_count）、gmv、refund_count
4. **competitor_mock_data** — 竞品模拟数据（10+ 条）：category_name、competitor_name、price、selling_points

**隐含需求提取**：
- 各 Mock 表数据需足够丰富以支撑三类场景的真实演示
- campaign_mock_data 需要覆盖多个 campaign 和时间范围以支持基线对比

### Requirement: 非功能性需求

#### 稳定性
- 工具调用失败支持自动重试（需配置重试次数和退避策略）
- LLM 结构化输出必须通过 JSON Schema 校验才能入库
- 核心日志持久化到数据库

#### 可扩展性
- 新工具可通过 tool_registry 表快速注册，无需改代码核心逻辑
- 编排模板化，新增任务类型只需添加工具链路配置
- 为未来更多行业 Agent 预留扩展接口

#### 可观测性
- 任务全生命周期状态可追踪
- 每个步骤日志可查看
- 错误原因精确定位到具体工具调用

#### 安全性（MVP 阶段）
- 所有操作仅为建议性质，不直接执行高风险动作（不改价、不下架）
- API 保留鉴权入口中间件
- 任务数据按 created_by 用户隔离

### Requirement: MVP 成功指标

| 类别 | 指标 | 目标值 |
|------|------|--------|
| 产品 | 任务创建成功率 | > 95% |
| 产品 | 任务完成率 | > 85% |
| 产品 | 报告导出成功率 | > 95% |
| 系统 | 平均任务耗时 | < 10 秒 |
| 系统 | 工具调用成功率 | > 90% |
| 系统 | 结构化输出合法率 | > 95% |
| 用户 | 用户采纳建议率 | > 50% |
| 用户 | 用户满意度 | > 4/5 |

## MODIFIED Requirements
无（全新项目，无前置修改需求）

## REMOVED Requirements
无（全新项目）

---

## 架构概要

```
┌─────────────────────────────────────────────┐
│                  Frontend                     │
│         (Task Workbench / Dashboard)          │
└──────────────────┬──────────────────────────┘
                   │ HTTP REST API
                   ▼
┌─────────────────────────────────────────────┐
│              API Gateway Layer               │
│   /api/tasks/*  /api/tools  /api/tasks/*/... │
└──────────────────┬──────────────────────────┘
                   │
        ┌──────────┴──────────┐
        ▼                     ▼
┌───────────────┐    ┌─────────────────┐
│ Task Service  │    │   Agent Engine   │
│ (CRUD/查询)    │    │ (编排/LLM/重试)   │
└───────┬───────┘    └────────┬────────┘
        │                     │
        ▼                     ▼
┌─────────────────────────────────────────────┐
│              MCP Tool Layer                  │
│  ProductInfo / OrderStats / ReviewInsight    │
│  Inventory / Competitor / Notify             │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│         Data Layer (MySQL 8.0+)              │
│  user / task / task_step_log / task_result   │
│  tool_registry / notify_record / *_mock_data │
└─────────────────────────────────────────────┘
```
