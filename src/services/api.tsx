import axios from 'axios';
import { Node, WorkflowDefinition, WorkflowExecution } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://localhost:7000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Node APIs
export const nodeApi = {
  getAll: () => api.get<Node[]>('/api/Nodes'),
  getById: (id: string) => api.get<Node>(`/api/Nodes/${id}`),
  getWorkflows: (id: string) => api.get<WorkflowDefinition[]>(`/api/nodes/${id}/workflows`),
};

// Workflow APIs
export const workflowApi = {
  getAll: () => api.get<WorkflowDefinition[]>('/api/Workflows'),
  getById: (id: string) => api.get<WorkflowDefinition>(`/api/Workflows/${id}`),
  create: (workflow: WorkflowDefinition) => {
    // API'ye göndermeden önce tempId'leri temizle
    const cleanWorkflow = {
      ...workflow,
      id: undefined,  // ID'yi gönderme
      steps: workflow.steps.map((step, index) => ({
        tempId: step.id,  // node_xxxx değerini tempId olarak gönder!
        name: step.name,
        adapterType: step.adapterType,
        order: index + 1,
        configuration: step.configuration,
        dependsOn: step.dependsOn,  // tempId'ler (node_xxxx)
        outputMapping: step.outputMapping,
        inputMapping: step.inputMapping,
        enableTesting: step.enableTesting
      }))
    };
    return api.post<WorkflowDefinition>('/api/workflows', cleanWorkflow);
  },
  update: (id: string, workflow: WorkflowDefinition) =>{
    // API'ye göndermeden önce tempId'leri temizle)
    const cleanWorkflow = {
      ...workflow,
      id: undefined,  // ID'yi gönderme
      steps: workflow.steps.map((step, index) => ({
        id: step.id?.startsWith('node_') ? undefined : step.id,  // tempId ise null, Guid ise gönder
        tempId: step.id?.startsWith('node_') ? step.id : undefined,  // tempId varsa gönder
        name: step.name,
        adapterType: step.adapterType,
        order: index + 1,
        configuration: step.configuration,
        dependsOn: step.dependsOn,  // Karışık: hem Guid hem tempId olabilir
        outputMapping: step.outputMapping,
        inputMapping: step.inputMapping,
        enableTesting: step.enableTesting
      }))
    };
    return api.put<WorkflowDefinition>(`/api/Workflows/${id}`, cleanWorkflow);
  },
  delete: (id: string) => api.delete(`/api/Workflows/${id}`),
  start: (id: string, nodeId?: string) => api.post<WorkflowExecution>(`/api/Workflows/${id}/start`, { nodeId }),
  stop: (id: string) => api.post(`/api/workflows/${id}/stop`),
  pause: (id: string) => api.post(`/api/workflows/${id}/pause`),
  resume: (id: string) => api.post(`/api/workflows/${id}/resume`),
  getExecutions: (id: string, limit = 10) =>
    api.get<WorkflowExecution[]>(`/api/workflows/${id}/executions?limit=${limit}`),
};

export const testApi = {
  // Önceki:
  // testStep: (data: any) => api.post('/api/test-step', data),

  // Yeni:
  testSource: (data: any) => api.post('/api/Test/source', data),
  testDestination: (data: any) => api.post('/api/Test/destination', data),
};