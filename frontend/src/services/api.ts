import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

export interface RepoSummary {
  id: string;
  name: string;
  owner: string;
  url: string;
  framework: string;
  version: string | null;
  router: string | null;
  analyzedAt: string | null;
  routeCount: number;
}

export interface AnalyzeResponse {
  repoId: string;
  repo: string;
  framework: string;
  version: string | null;
  summary: {
    totalRoutes: number;
    totalForms: number;
    totalApiCalls: number;
    totalInteractiveElements: number;
    authProtectedRoutes: number;
    totalLinks: number;
  };
}

export interface RouteData {
  id: string;
  route: string;
  filePath: string;
  authRequired: boolean;
  authScore: number;
  isDynamic: boolean;
  pageContext: any;
}

export interface RepoDetail {
  id: string;
  name: string;
  owner: string;
  url: string;
  framework: string;
  version: string | null;
  router: string | null;
  analyzedAt: string | null;
  summary: AnalyzeResponse['summary'];
  routes: RouteData[];
}

export const analyzeRepo = (githubRepo: string) =>
  api.post<AnalyzeResponse>('/repos/analyze', { githubRepo });

export const listRepos = () =>
  api.get<RepoSummary[]>('/repos');

export const getRepo = (id: string) =>
  api.get<RepoDetail>(`/repos/${id}`);

export const getRoute = (repoId: string, routeId: string) =>
  api.get<RouteData>(`/repos/${repoId}/routes/${routeId}`);

export const deleteRepo = (id: string) =>
  api.delete(`/repos/${id}`);

export interface GeneratedTest {
  id: string;
  repoId: string;
  routeId: string;
  route: string;
  testName: string;
  sourceCode?: string;
  status: 'pending' | 'generating' | 'compiled' | 'failed';
  retryCount: number;
  metadata: any;
  createdAt: string;
  updatedAt: string;
}

export interface TestArtifact {
  id: string;
  runId: string;
  type: string;
  url: string;
}

export interface ExecutionLog {
  id: string;
  runId: string;
  stdout: string;
  stderr: string;
}

export interface TestRun {
  id: string;
  repoId: string;
  testId: string;
  baseUrl: string;
  status: 'queued' | 'running' | 'passed' | 'failed' | 'timeout' | 'environment_error';
  duration?: number;
  retryCount: number;
  createdAt: string;
  test?: {
    testName: string;
    route: { route: string };
  };
  artifacts?: TestArtifact[];
  logs?: ExecutionLog;
}

export interface GenerateTestResponse {
  status: string;
  testId: string;
  compiled: boolean;
  retryCount: number;
  errors?: any[];
}

export interface GenerateBatchResponse {
  status: string;
  jobId: string;
  totalRoutes: number;
  routeIds: string[];
}

export const generateTest = (routeId: string) =>
  api.post<GenerateTestResponse>('/generate-test', { routeId });

export const generateBatch = (repoId: string, limit?: number) =>
  api.post<GenerateBatchResponse>('/generate-batch', { repoId, limit });

export const getTest = (id: string) =>
  api.get<GeneratedTest>(`/tests/${id}`);

export const listRepoTests = (repoId: string) =>
  api.get<GeneratedTest[]>(`/repos/${repoId}/tests`);

export const startTestRun = (testId: string, baseUrl: string) => 
  api.post<TestRun>('/runs', { testId, baseUrl });

export const getTestRun = (id: string) => 
  api.get<TestRun>(`/runs/${id}`);

export const listRepoRuns = (repoId: string) => 
  api.get<TestRun[]>(`/runs/repo/${repoId}`);

export default api;
