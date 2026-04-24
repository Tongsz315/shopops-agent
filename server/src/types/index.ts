export enum TaskStatus {
  PENDING = 'pending',
  INVOKING_TOOLS = 'invoking_tools',
  GENERATING_RESULT = 'generating_result',
  SUCCESS = 'success',
  FAILED = 'failed'
}

export enum TaskType {
  PRODUCT_DIAGNOSIS = 'product_diagnosis',
  CAMPAIGN_REVIEW = 'campaign_review',
  ANOMALY_ALERT = 'anomaly_alert'
}

export enum TriggeredBy {
  MANUAL = 'manual',
  SCHEDULED = 'scheduled'
}

export interface User {
  id: number;
  username: string;
  email: string | null;
  role: string;
  status: number;
  created_at: Date;
  updated_at: Date;
}

export interface Task {
  id: number;
  task_no: string;
  task_type: TaskType;
  task_name: string;
  input_payload: Record<string, unknown>;
  status: TaskStatus;
  priority: number;
  triggered_by: TriggeredBy;
  created_by: number | null;
  start_time: Date | null;
  finish_time: Date | null;
  error_message: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface TaskStepLog {
  id: number;
  task_id: number;
  step_no: number;
  step_name: string;
  tool_name: string | null;
  input_payload: Record<string, unknown> | null;
  output_payload: Record<string, unknown> | null;
  status: string;
  duration_ms: number;
  retry_count: number;
  error_message: string | null;
  created_at: Date;
}

export interface TaskResult {
  id: number;
  task_id: number;
  summary: string | null;
  structured_result: Record<string, unknown> | null;
  report_markdown: string | null;
  report_json: Record<string, unknown> | null;
  adopted: number;
  feedback_score: number | null;
  feedback_comment: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface ToolRegistry {
  id: number;
  tool_name: string;
  tool_desc: string | null;
  tool_type: string | null;
  protocol_type: string;
  endpoint: string | null;
  method: string;
  enabled: number;
  timeout_ms: number;
  created_at: Date;
  updated_at: Date;
}

export interface NotifyRecord {
  id: number;
  task_id: number;
  channel: string;
  receiver: string;
  message: string;
  send_status: string;
  response_payload: Record<string, unknown> | null;
  created_at: Date;
}

export interface ProductMockData {
  product_id: number;
  product_name: string;
  category_name: string | null;
  brand_name: string | null;
  price: number;
  stock: number;
  rating: number;
  sales_7d: number;
  sales_30d: number;
  conversion_rate_7d: number;
  conversion_rate_30d: number;
  refund_rate_7d: number;
  shipping_delay_rate: number;
  created_at: Date;
  updated_at: Date;
}

export interface ReviewMockData {
  id: number;
  product_id: number;
  review_text: string;
  rating: number | null;
  sentiment: string | null;
  issue_tag: string | null;
  created_at: Date;
}

export interface CampaignMockData {
  id: number;
  campaign_name: string;
  product_id: number;
  stat_date: string;
  exposure: number;
  click_count: number;
  add_to_cart_count: number;
  order_count: number;
  pay_count: number;
  gmv: number;
  refund_count: number;
}

export interface CompetitorMockData {
  id: number;
  category_name: string | null;
  product_name: string | null;
  competitor_name: string | null;
  price: number | null;
  title_text: string | null;
  selling_points: string | null;
  created_at: Date;
}

export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

export interface McpToolRequest {
  traceId: string;
  taskId: number;
  params: Record<string, unknown>;
}

export interface McpToolResponse {
  success: boolean;
  message: string;
  data: unknown;
  errorCode?: string;
}

export interface CreateTaskRequest {
  taskType: TaskType;
  taskName: string;
  inputPayload: Record<string, unknown>;
}

export interface CreateTaskResponse {
  taskId: number;
  taskNo: string;
  status: TaskStatus;
}

export interface FeedbackRequest {
  adopted: number;
  feedbackScore: number;
  feedbackComment?: string;
}

export interface ExportRequest {
  format: 'md' | 'json';
}

export interface DiagnosisStructuredResult {
  riskLevel: 'low' | 'medium' | 'high';
  issues: string[];
  suggestions: string[];
}

export interface CampaignStructuredResult {
  funnelComparison: Record<string, unknown>;
  topSkus: string[];
  bottomSkus: string[];
  suggestions: string[];
}

export interface AnomalyStructuredResult {
  anomalyLevel: 'low' | 'medium' | 'high';
  rootCause: string;
  suggestions: string[];
}
