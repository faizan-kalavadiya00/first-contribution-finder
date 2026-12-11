export type Difficulty = 'Starter' | 'Easy' | 'Moderate';
export type EstimatedTime = '< 1 hour' | '1-2 hours' | '2-4 hours' | 'Half day';
export type IssueStatus = 'open' | 'closed' | 'needs-recheck';

export interface CuratedIssue {
  id: number;
  slug: string;
  title: string;
  issueUrl: string;
  repoUrl: string;
  repoFullName: string;
  projectDescription: string;
  language: string;
  difficulty: Difficulty;
  estimatedTime: EstimatedTime;
  labels: string[];
  githubDescription: string;
  beginnerSummary: string;
  setupGuidance: string;
  suggestedSkills: string[];
  contributionGuideUrl: string;
  issueStatus: IssueStatus;
  lastCheckedAt: string;
  issueUpdatedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface CuratedIssueFormValues {
  title: string;
  issueUrl: string;
  repoUrl: string;
  repoFullName: string;
  projectDescription: string;
  language: string;
  difficulty: Difficulty;
  estimatedTime: EstimatedTime;
  labels: string;
  githubDescription: string;
  beginnerSummary: string;
  setupGuidance: string;
  suggestedSkills: string;
  contributionGuideUrl: string;
  issueStatus: IssueStatus;
  lastCheckedAt: string;
  issueUpdatedAt: string;
}

export interface LiveGitHubIssueSummary {
  id: number;
  number: number;
  owner: string;
  repo: string;
  repoFullName: string;
  title: string;
  issueUrl: string;
  repoUrl: string;
  language: string;
  labels: string[];
  state: string;
  comments: number;
  assigneesCount: number;
  updatedAt: string;
  excerpt: string;
}

export interface LiveGitHubIssueDetail extends LiveGitHubIssueSummary {
  projectDescription: string;
  githubDescription: string;
  contributionGuideUrl: string;
  stars: number;
  defaultBranch: string;
  createdAt: string;
  topics: string[];
}

export interface RateLimitInfo {
  remaining: number | null;
  limit: number | null;
  resetAt: string | null;
  hasServerToken: boolean;
}

export interface LiveGitHubSearchResponse {
  items: LiveGitHubIssueSummary[];
  totalCount: number;
  cached: boolean;
  cachedAt: string;
  queryUsed: string;
  rateLimit: RateLimitInfo;
}

export interface SavedFavoriteItem {
  key: string; // e.g., "curated:<slug>" or "github:<owner>/<repo>#<number>"
  kind: 'curated' | 'github';
  title: string;
  repoFullName: string;
  language: string;
  issueUrl: string;
  routePath: string;
  savedAt: string;
}
