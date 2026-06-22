// ============================================
// Phase 1: Repo Intelligence Engine — Types
// ============================================

// --- Framework Detection ---

export interface FrameworkResult {
  framework: 'nextjs' | 'react' | 'vue' | 'angular' | 'svelte' | 'unknown';
  version: string | null;
  router?: 'app' | 'pages' | 'both' | null;
}

// --- Route Extraction ---

export interface RouteInfo {
  route: string;
  filePath: string;
  isDynamic: boolean;
  params: string[];
}

// --- Selector Discovery ---

export interface SelectorInfo {
  strategy: 'testid' | 'aria-label' | 'role' | 'id' | 'name' | 'text' | 'none';
  value: string | null;
}

// --- Interactive Elements ---

export interface InteractiveElement {
  type: 'button' | 'input' | 'link' | 'select' | 'textarea';
  label?: string;
  name?: string;
  inputType?: string;
  target?: string;
  selector?: SelectorInfo;
  placeholder?: string;
  required?: boolean;
}

// --- Forms ---

export interface FormField {
  name: string;
  type: string;
  required: boolean;
  placeholder?: string;
  label?: string;
  selector?: SelectorInfo;
}

export interface FormInfo {
  formId: string | null;
  action?: string;
  method?: string;
  fields: FormField[];
  selector?: SelectorInfo;
}

// --- API Calls ---

export interface ApiCall {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'UNKNOWN';
  endpoint: string;
  isDynamic: boolean;
}

// --- Component Tree ---

export interface ComponentNode {
  tag: string;
  attributes: Record<string, string>;
  textContent?: string;
  children: ComponentNode[];
}

// --- Links ---

export interface LinkInfo {
  target: string;
  label: string;
  isExternal: boolean;
  selector?: SelectorInfo;
}

// --- Page Context (per route) ---

export interface PageContext {
  route: string;
  filePath: string;
  authRequired: boolean;
  authScore: number;
  componentTree: ComponentNode | null;
  interactiveElements: InteractiveElement[];
  forms: FormInfo[];
  apiCalls: ApiCall[];
  links: LinkInfo[];
}

// --- Full Repo Analysis ---

export interface RepoAnalysis {
  repo: string;
  framework: FrameworkResult;
  routes: PageContext[];
  summary: AnalysisSummary;
  analyzedAt: string;
}

export interface AnalysisSummary {
  totalRoutes: number;
  totalForms: number;
  totalApiCalls: number;
  totalInteractiveElements: number;
  authProtectedRoutes: number;
  totalLinks: number;
}

// --- API Request/Response ---

export interface AnalyzeRepoRequest {
  githubRepo: string;
}

export interface AnalyzeRepoResponse {
  repoId: string;
  repo: string;
  framework: string;
  version: string | null;
  summary: AnalysisSummary;
}

export interface RepoDetailResponse {
  id: string;
  name: string;
  owner: string;
  url: string;
  framework: string;
  version: string | null;
  router: string | null;
  analyzedAt: string | null;
  summary: AnalysisSummary;
  routes: PageContext[];
}

// ============================================
// Phase 2: AI Test Generation — Types
// ============================================

export interface TestGenerationConventions {
  fixtures: string[];
  selectorPattern: 'getByTestId' | 'getByRole' | 'getByLabel' | 'mixed' | 'unknown';
  hasPageObjects: boolean;
  baseUrl: string | null;
  helperImports: string[];
  setupPatterns: string[];
}

export type GeneratedTestStatus = 'compiled' | 'failed' | 'pending';
export type CompilationStatus = 'success' | 'failed';
export type GeneratedTestType = 'happy_path' | 'error_case' | 'edge_case';

export interface TestMetadata {
  testName: string;
  route: string;
  type: GeneratedTestType;
  primaryAction: string;
  generatedAt: string;
  compilationStatus: CompilationStatus;
  retryCount: number;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface LintResult {
  valid: boolean;
  violations: string[];
}

export interface GenerateTestRequest {
  routeId: string;
}

export interface GenerateTestResponse {
  status: 'success' | 'failed';
  testId: string;
  compiled: boolean;
  retryCount: number;
  errors?: string[];
}

export interface GenerateBatchRequest {
  repoId: string;
  limit?: number;
}

export interface GenerateBatchResponse {
  status: 'queued' | 'started';
  jobId?: string;
  totalRoutes: number;
  routeIds: string[];
}
