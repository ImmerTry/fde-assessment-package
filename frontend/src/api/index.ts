import axios from 'axios';
import type { WorkItem, WorkItemSummary, Clarification, AIAnalysisResult } from '../types';

const api = axios.create({ baseURL: '/api' });

api.interceptors.response.use(
  response => response,
  error => {
    const message = error.response?.data?.error || '请求失败，请稍后重试';
    return Promise.reject(new Error(message));
  }
);

export async function fetchWorkItems(): Promise<WorkItemSummary[]> {
  const { data } = await api.get('/work-items');
  return data;
}

export async function fetchWorkItem(id: string): Promise<WorkItem> {
  const { data } = await api.get(`/work-items/${id}`);
  return data;
}

export async function transitionWorkItem(id: string, targetStatus: string): Promise<WorkItem> {
  const { data } = await api.patch(`/work-items/${id}/transition`, { targetStatus });
  return data;
}

export async function fetchClarifications(workItemId: string): Promise<Clarification[]> {
  const { data } = await api.get(`/work-items/${workItemId}/clarifications`);
  return data;
}

export async function createClarification(workItemId: string, content: string, severity: string): Promise<Clarification> {
  const { data } = await api.post(`/work-items/${workItemId}/clarifications`, { content, severity });
  return data;
}

export async function updateClarification(id: string, updates: Partial<Clarification>): Promise<Clarification> {
  const { data } = await api.patch(`/clarifications/${id}`, updates);
  return data;
}

export async function analyzeWorkItem(id: string): Promise<AIAnalysisResult> {
  const { data } = await api.post(`/work-items/${id}/ai-analyze`);
  return data;
}
