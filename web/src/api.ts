import axios from 'axios';

const api = axios.create({
  baseURL: '',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export interface CreateTaskParams {
  taskType: string;
  taskName: string;
  inputPayload: Record<string, unknown>;
}

export interface TaskListItem {
  taskId: number;
  taskNo: string;
  taskType: string;
  taskName: string;
  status: string;
  createdAt: string;
}

export interface TaskDetail {
  taskId: number;
  taskNo: string;
  taskType: string;
  taskName: string;
  status: string;
  inputPayload: Record<string, unknown>;
  priority: number;
  triggeredBy: string;
  createdBy: number | null;
  startTime: string | null;
  finishTime: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StepLog {
  stepNo: number;
  stepName: string;
  toolName: string;
  status: string;
  durationMs: number;
}

export interface TaskResultData {
  summary: string;
  structuredResult: Record<string, unknown>;
  reportMarkdown: string;
}

export interface ToolItem {
  toolName: string;
  toolType: string;
  enabled: number;
}

export const taskApi = {
  create: (data: CreateTaskParams) => api.post<any, any>('/api/tasks', data),
  getList: (params: { pageNum: number; pageSize: number; taskType?: string; status?: string }) =>
    api.get<any, any>('/api/tasks', { params }),
  getDetail: (taskId: number) => api.get<any, any>(`/api/tasks/${taskId}`),
  getSteps: (taskId: number) => api.get<any, any>(`/api/tasks/${taskId}/steps`),
  getResult: (taskId: number) => api.get<any, any>(`/api/tasks/${taskId}/result`),
  submitFeedback: (taskId: number, data: { adopted: number; feedbackScore: number; feedbackComment?: string }) =>
    api.post<any, any>(`/api/tasks/${taskId}/feedback`, data),
  exportReport: (taskId: number, format: 'md' | 'json') =>
    api.post<any, any>(`/api/tasks/${taskId}/export`, { format }),
};

export const toolApi = {
  getList: () => api.get<any, any>('/api/tools'),
};

export default api;
