// ─── Core Domain Types ─────────────────────────────────────────────────────

export type UserRole = "student" | "instructor" | "admin";
export type Difficulty = "beginner" | "intermediate" | "advanced";
export type SessionStatus =
  | "PROVISIONING"
  | "READY"
  | "PAUSED"
  | "TERMINATING"
  | "TERMINATED"
  | "FAILED";
export type StepStatus = "pending" | "in_progress" | "passed" | "failed";
export type BadgeRarity = "common" | "rare" | "legendary";
export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";
export type TicketPriority = "low" | "medium" | "high" | "urgent";

// ─── User ─────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  cohort: string;
  avatarUrl?: string;
  xp: number;
  level: number;
  xpToNextLevel: number;
  lastLoginAt: string;
  createdAt: string;
}

// ─── Lab / Module ─────────────────────────────────────────────────────────

export interface LabStep {
  id: string;
  title: string;
  description: string;
  markdownContent?: string;
  validators: string[];
  status?: StepStatus;
  completedAt?: string;
  score?: number;
}

export interface Lab {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  prerequisites: string[];
  icon: string;
  iconColor: string;
  steps: LabStep[];
  allowedRegions: string[];
  budgetCapUsd: number;
  sessionTtlMinutes: number;
  tags: string[];
  unlocked: boolean;
  dueDate?: string;
  assignedAt?: string;
  category: string;
}

export interface LabProgress {
  labId: string;
  userId: string;
  percentComplete: number;
  stepsCompleted: number;
  totalSteps: number;
  score: number;
  badgeAwarded: boolean;
  lastActivityAt: string;
  steps: { stepId: string; status: StepStatus; completedAt?: string; score: number }[];
}

// ─── Sandbox Session ──────────────────────────────────────────────────────

export interface SandboxSession {
  sessionId: string;
  environmentId: string;
  labId: string;
  labTitle: string;
  userId: string;
  status: SessionStatus;
  region: string;
  accountId?: string;
  iamRoleArn?: string;
  consoleUrl?: string;
  startedAt: string;
  expiresAt: string;
  terminatedAt?: string;
  budgetUsed: number;
  budgetLimit: number;
  provisioningLog: ProvisioningLogEntry[];
}

export interface ProvisioningLogEntry {
  timestamp: string;
  level: "info" | "success" | "warning" | "error";
  message: string;
}

// ─── Validation ───────────────────────────────────────────────────────────

export interface ValidatorResult {
  validatorId: string;
  passed: boolean;
  hint: string | null;
  durationMs: number;
}

export interface ValidationResult {
  stepId: string;
  passed: boolean;
  results: ValidatorResult[];
  score: number;
  nextHint: string | null;
  executedAt: string;
}

// ─── Achievements / Badges ────────────────────────────────────────────────

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: BadgeRarity;
  awardedAt?: string;
  unlocked: boolean;
  category: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  completedAt: string;
  badgeId?: string;
}

// ─── Support / Tickets ────────────────────────────────────────────────────

export interface Ticket {
  id: string;
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  labId?: string;
  labTitle?: string;
  createdAt: string;
  updatedAt: string;
  lastMessage: string;
  unread: boolean;
  messages: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  content: string;
  timestamp: string;
  attachments?: string[];
}

// ─── Announcements ────────────────────────────────────────────────────────

export interface Announcement {
  id: string;
  title: string;
  body: string;
  authorName: string;
  authorRole: UserRole;
  createdAt: string;
  isNew: boolean;
  category: "maintenance" | "new_content" | "tip" | "alert";
}

// ─── Session History ──────────────────────────────────────────────────────

export interface SessionHistoryEntry {
  sessionId: string;
  labId: string;
  labTitle: string;
  status: "completed" | "terminated" | "failed" | "expired";
  region: string;
  startedAt: string;
  terminatedAt: string;
  durationMinutes: number;
  budgetUsed: number;
  score?: number;
}

// ─── Admin ────────────────────────────────────────────────────────────────

export interface AdminStudent {
  userId: string;
  name: string;
  email: string;
  cohort: string;
  activeSessions: number;
  labsCompleted: number;
  totalSpend: number;
  lastActive: string;
  status: "active" | "idle" | "offline";
}

export interface AdminKPIs {
  activeSessions: number;
  totalStudents: number;
  labsCompletedToday: number;
  totalSpendUsd: number;
  sandboxUptime: number;
}

// ─── Docs ─────────────────────────────────────────────────────────────────

export interface DocSection {
  id: string;
  title: string;
  slug: string;
  children?: DocSection[];
}

export interface DocArticle {
  id: string;
  title: string;
  slug: string;
  content: string;
  lastUpdated: string;
  readTimeMinutes: number;
  tags: string[];
}

// ─── API Responses ────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  error?: { code: string; message: string };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
