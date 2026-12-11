export interface Env {
  DB: D1Database;
  ADMIN_KEY?: string;
  GITHUB_TOKEN?: string;
}

export type Difficulty = 'Starter' | 'Easy' | 'Moderate';
export type EstimatedTime = '< 1 hour' | '1-2 hours' | '2-4 hours' | 'Half day';
export type IssueStatus = 'open' | 'closed' | 'needs-recheck';

export interface CuratedIssueRow {
  id: number;
  slug: string;
  title: string;
  issue_url: string;
  repo_url: string;
  repo_full_name: string;
  project_description: string;
  language: string;
  difficulty: Difficulty;
  estimated_time: EstimatedTime;
  labels_json: string;
  github_description: string;
  beginner_summary: string;
  setup_guidance: string;
  suggested_skills_json: string;
  contribution_guide_url: string;
  issue_status: IssueStatus;
  last_checked_at: string;
  issue_updated_at: string;
  created_at: string;
  updated_at: string;
}

export interface CuratedIssueDTO {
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

export interface CuratedIssueInput {
  title: string;
  issueUrl: string;
  repoUrl: string;
  repoFullName?: string;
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
  issueUpdatedAt?: string;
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
