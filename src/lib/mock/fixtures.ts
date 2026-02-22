import type {
  User, Lab, LabProgress, SandboxSession, Badge, Achievement,
  Ticket, Announcement, SessionHistoryEntry, AdminStudent, AdminKPIs,
  DocSection, DocArticle, ProvisioningLogEntry,
} from "@/lib/api/types";

// ─── User ─────────────────────────────────────────────────────────────────

export const mockUser: User = {
  id: "u-abc123",
  email: "alex.rivera@corp.com",
  name: "Alex Rivera",
  role: "student",
  cohort: "S12",
  xp: 3450,
  level: 12,
  xpToNextLevel: 450,
  lastLoginAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  createdAt: "2026-01-15T10:00:00Z",
};

export const mockAdminUser: User = {
  id: "u-admin01",
  email: "dr.chen@corp.com",
  name: "Dr. Sarah Chen",
  role: "admin",
  cohort: "STAFF",
  xp: 99999,
  level: 50,
  xpToNextLevel: 0,
  lastLoginAt: new Date().toISOString(),
  createdAt: "2025-08-01T09:00:00Z",
};

// ─── Labs ─────────────────────────────────────────────────────────────────

export const mockLabs: Lab[] = [
  {
    id: "lab001",
    title: "S3 Lifecycle Policies",
    description: "Configure lifecycle rules to automatically transition objects between storage classes and expire them after defined periods.",
    difficulty: "beginner",
    estimatedMinutes: 45,
    prerequisites: [],
    icon: "storage",
    iconColor: "orange",
    category: "Storage",
    tags: ["S3", "Cost Optimization", "Storage Classes"],
    unlocked: true,
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString(),
    assignedAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    allowedRegions: ["us-east-1", "us-west-2"],
    budgetCapUsd: 1.0,
    sessionTtlMinutes: 90,
    steps: [
      { id: "step-01", title: "Create an S3 bucket with versioning enabled", description: "Navigate to S3 and create a new bucket in us-east-1 with versioning turned on.", validators: ["v001_bucket_exists_with_versioning"], status: "passed", score: 100, completedAt: new Date(Date.now() - 1000 * 60 * 20).toISOString() },
      { id: "step-02", title: "Configure a lifecycle rule to transition to STANDARD_IA", description: "Add a lifecycle rule that transitions objects to STANDARD_IA after 30 days.", validators: ["v001_lifecycle_rule_exists", "v002_transition_to_ia"], status: "in_progress", score: 0 },
      { id: "step-03", title: "Add an expiration rule after 90 days", description: "Extend the lifecycle rule to permanently expire objects after 90 days.", validators: ["v003_expiration_rule"], status: "pending", score: 0 },
    ],
  },
  {
    id: "lab002",
    title: "IAM Policy Hardening: Least Privilege",
    description: "Secure cross-account access by building custom JSON policies for EC2 and RDS using the principle of least privilege.",
    difficulty: "intermediate",
    estimatedMinutes: 75,
    prerequisites: ["lab001"],
    icon: "security",
    iconColor: "blue",
    category: "Security & IAM",
    tags: ["IAM", "Security", "EC2", "RDS"],
    unlocked: true,
    assignedAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    allowedRegions: ["us-east-1", "us-west-2"],
    budgetCapUsd: 2.0,
    sessionTtlMinutes: 120,
    steps: [
      { id: "step-01", title: "Create a custom IAM policy for read-only S3 access", description: "Write a policy that allows GetObject and ListBucket on a specific S3 bucket.", validators: ["v001_policy_created"], status: "pending", score: 0 },
      { id: "step-02", title: "Attach the policy to an IAM role", description: "Create a role and attach your custom policy.", validators: ["v002_role_with_policy"], status: "pending", score: 0 },
      { id: "step-03", title: "Validate access using AWS CLI", description: "Assume the role and verify it can only access the intended S3 bucket.", validators: ["v003_access_validated"], status: "pending", score: 0 },
    ],
  },
  {
    id: "lab003",
    title: "VPC Peering & Site-to-Site VPN",
    description: "Connect multi-region networks and establish secure tunnels between cloud and on-premises environments.",
    difficulty: "advanced",
    estimatedMinutes: 120,
    prerequisites: ["lab001", "lab002"],
    icon: "lan",
    iconColor: "emerald",
    category: "Networking",
    tags: ["VPC", "VPN", "Networking", "Multi-region"],
    unlocked: true,
    assignedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    allowedRegions: ["us-east-1", "us-west-2"],
    budgetCapUsd: 5.0,
    sessionTtlMinutes: 180,
    steps: [
      { id: "step-01", title: "Create two VPCs in different regions", description: "Provision a VPC in us-east-1 and another in us-west-2 with non-overlapping CIDR ranges.", validators: ["v001_vpcs_created"], status: "pending", score: 0 },
      { id: "step-02", title: "Establish VPC Peering connection", description: "Create and accept a VPC peering connection between the two VPCs.", validators: ["v002_peering_active"], status: "pending", score: 0 },
    ],
  },
  {
    id: "lab004",
    title: "S3 Static Website Hosting & CORS",
    description: "Deploy a globally accessible website using Amazon S3 buckets and CloudFront distribution.",
    difficulty: "beginner",
    estimatedMinutes: 60,
    prerequisites: [],
    icon: "language",
    iconColor: "purple",
    category: "Storage",
    tags: ["S3", "CloudFront", "Static Sites", "CORS"],
    unlocked: false,
    allowedRegions: ["us-east-1"],
    budgetCapUsd: 1.0,
    sessionTtlMinutes: 90,
    steps: [],
  },
  {
    id: "lab005",
    title: "AWS Lambda Serverless API",
    description: "Build a serverless REST API using Lambda, API Gateway, and DynamoDB with Python 3.12.",
    difficulty: "intermediate",
    estimatedMinutes: 90,
    prerequisites: ["lab002"],
    icon: "bolt",
    iconColor: "yellow",
    category: "Serverless",
    tags: ["Lambda", "API Gateway", "DynamoDB", "Python"],
    unlocked: false,
    allowedRegions: ["us-east-1", "us-west-2"],
    budgetCapUsd: 2.0,
    sessionTtlMinutes: 120,
    steps: [],
  },
];

// ─── Lab Progress ──────────────────────────────────────────────────────────

export const mockLabProgress: LabProgress[] = [
  {
    labId: "lab001",
    userId: "u-abc123",
    percentComplete: 33,
    stepsCompleted: 1,
    totalSteps: 3,
    score: 100,
    badgeAwarded: false,
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    steps: [
      { stepId: "step-01", status: "passed", completedAt: new Date().toISOString(), score: 100 },
      { stepId: "step-02", status: "in_progress", score: 0 },
      { stepId: "step-03", status: "pending", score: 0 },
    ],
  },
  {
    labId: "lab002",
    userId: "u-abc123",
    percentComplete: 0,
    stepsCompleted: 0,
    totalSteps: 3,
    score: 0,
    badgeAwarded: false,
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    steps: [],
  },
];

// ─── Active Sandbox Session ────────────────────────────────────────────────

export const mockProvisioningLog: ProvisioningLogEntry[] = [
  { timestamp: "14:20:01", level: "success", message: "System: Initializing lab environment..." },
  { timestamp: "14:20:03", level: "info", message: "IAM: Attaching SandboxPolicy-v4" },
  { timestamp: "14:20:05", level: "info", message: "VPC: Default subnets verified in us-east-1" },
  { timestamp: "14:20:08", level: "info", message: "Budget: CloudWatch alarm set to $5.00" },
  { timestamp: "14:20:10", level: "success", message: "Terraform: apply complete — 6 resources added" },
  { timestamp: "14:20:12", level: "success", message: "Environment ready for student session" },
  { timestamp: "14:44:12", level: "info", message: "Monitoring: No security anomalies detected" },
];

export const mockSandboxSession: SandboxSession = {
  sessionId: "sess-xyz789",
  environmentId: "env-abc456",
  labId: "lab001",
  labTitle: "S3 Lifecycle Policies",
  userId: "u-abc123",
  status: "READY",
  region: "us-east-1",
  accountId: "****-****-4291",
  iamRoleArn: "arn:aws:iam::4291:role/CloudEng-Student-lab001",
  consoleUrl: "https://signin.aws.amazon.com/federation?Action=login",
  startedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  expiresAt: new Date(Date.now() + 1000 * 60 * 45).toISOString(),
  budgetUsed: 0.12,
  budgetLimit: 5.0,
  provisioningLog: mockProvisioningLog,
};

// ─── Session History ───────────────────────────────────────────────────────

export const mockSessionHistory: SessionHistoryEntry[] = [
  { sessionId: "sess-001", labId: "lab004", labTitle: "S3 Static Website Hosting", status: "completed", region: "us-east-1", startedAt: "2026-02-19T10:00:00Z", terminatedAt: "2026-02-19T11:30:00Z", durationMinutes: 90, budgetUsed: 0.08, score: 95 },
  { sessionId: "sess-002", labId: "lab002", labTitle: "IAM Policy Hardening", status: "terminated", region: "us-east-1", startedAt: "2026-02-18T14:00:00Z", terminatedAt: "2026-02-18T15:00:00Z", durationMinutes: 60, budgetUsed: 1.23, score: 72 },
  { sessionId: "sess-003", labId: "lab003", labTitle: "VPC Peering & VPN", status: "expired", region: "us-west-2", startedAt: "2026-02-17T09:00:00Z", terminatedAt: "2026-02-17T12:00:00Z", durationMinutes: 180, budgetUsed: 3.45 },
  { sessionId: "sess-004", labId: "lab001", labTitle: "S3 Lifecycle Policies", status: "failed", region: "us-east-1", startedAt: "2026-02-16T16:00:00Z", terminatedAt: "2026-02-16T16:15:00Z", durationMinutes: 15, budgetUsed: 0.02 },
  { sessionId: "sess-005", labId: "lab005", labTitle: "Lambda Serverless API", status: "completed", region: "us-east-1", startedAt: "2026-02-15T11:00:00Z", terminatedAt: "2026-02-15T12:45:00Z", durationMinutes: 105, budgetUsed: 0.67, score: 88 },
];

// ─── Badges ────────────────────────────────────────────────────────────────

export const mockBadges: Badge[] = [
  { id: "badge-001", name: "Cloud Pioneer", description: "Complete your first AWS lab", icon: "rocket_launch", rarity: "common", awardedAt: "2026-01-20T10:00:00Z", unlocked: true, category: "Milestones" },
  { id: "badge-002", name: "Storage Master", description: "Complete all S3 labs with a score above 90%", icon: "storage", rarity: "rare", awardedAt: "2026-02-01T14:00:00Z", unlocked: true, category: "Storage" },
  { id: "badge-003", name: "Policy Enforcer", description: "Successfully harden IAM policies across 3 labs", icon: "shield_person", rarity: "rare", unlocked: false, category: "Security" },
  { id: "badge-004", name: "Network Architect", description: "Configure VPC peering across regions", icon: "hub", rarity: "legendary", unlocked: false, category: "Networking" },
  { id: "badge-005", name: "Serverless Sage", description: "Deploy 5 Lambda functions with proper IAM", icon: "bolt", rarity: "legendary", unlocked: false, category: "Serverless" },
  { id: "badge-006", name: "Cost Guardian", description: "Stay under 50% budget cap across 10 sessions", icon: "savings", rarity: "common", awardedAt: "2026-02-10T09:00:00Z", unlocked: true, category: "Cost" },
  { id: "badge-007", name: "Speed Runner", description: "Complete a lab in under half the estimated time", icon: "speed", rarity: "rare", unlocked: false, category: "Milestones" },
  { id: "badge-008", name: "Perfect Score", description: "Score 100% on any advanced lab", icon: "workspace_premium", rarity: "legendary", unlocked: false, category: "Milestones" },
];

export const mockAchievements: Achievement[] = [
  { id: "ach-001", title: "First Lab Completed", description: "You completed your first AWS lab", xpReward: 100, completedAt: "2026-01-20T10:00:00Z", badgeId: "badge-001" },
  { id: "ach-002", title: "Storage Expert", description: "Mastered S3 Lifecycle Policies lab", xpReward: 250, completedAt: "2026-02-01T14:00:00Z", badgeId: "badge-002" },
  { id: "ach-003", title: "5-Session Streak", description: "Completed 5 consecutive lab sessions", xpReward: 150, completedAt: "2026-02-10T09:00:00Z" },
  { id: "ach-004", title: "Cost Conscious", description: "Stayed under budget in 10 sessions", xpReward: 200, completedAt: "2026-02-10T09:00:00Z", badgeId: "badge-006" },
];

// ─── Announcements ─────────────────────────────────────────────────────────

export const mockAnnouncements: Announcement[] = [
  { id: "ann-001", title: "Maintenance Window: VPC Lab Engine", body: "VPC regions will be unavailable this Sunday from 2 AM to 4 AM UTC for scheduled maintenance.", authorName: "Platform Team", authorRole: "admin", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), isNew: true, category: "maintenance" },
  { id: "ann-002", title: "New Lab: AWS Lambda with Python", body: "Learn how to build serverless APIs with Python 3.12 and API Gateway. Available now in your lab list.", authorName: "Dr. Sarah Chen", authorRole: "instructor", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), isNew: true, category: "new_content" },
  { id: "ann-003", title: "Instructor Tip: Cost Optimization", body: "Remember to always terminate unattached EBS volumes to save costs. Check the Cost Optimization guide in Docs.", authorName: "Dr. Sarah Chen", authorRole: "instructor", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), isNew: false, category: "tip" },
];

// ─── Support Tickets ───────────────────────────────────────────────────────

export const mockTickets: Ticket[] = [
  {
    id: "ticket-001",
    subject: "S3 Lifecycle rule validator not passing",
    status: "in_progress",
    priority: "high",
    labId: "lab001",
    labTitle: "S3 Lifecycle Policies",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    lastMessage: "Have you tried adding the transition action explicitly?",
    unread: true,
    messages: [
      { id: "msg-001", senderId: "u-abc123", senderName: "Alex Rivera", senderRole: "student", content: "My lifecycle rule exists but the validator keeps failing. I have the STANDARD_IA transition set to 30 days exactly.", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() },
      { id: "msg-002", senderId: "u-admin01", senderName: "Dr. Sarah Chen", senderRole: "instructor", content: "Hi Alex! Can you double-check that the lifecycle rule status is set to 'Enabled'? The validator checks for the rule status as well.", timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString() },
      { id: "msg-003", senderId: "u-abc123", senderName: "Alex Rivera", senderRole: "student", content: "Yes it's enabled. Should I check the scope — is it filtering by prefix?", timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
      { id: "msg-004", senderId: "u-admin01", senderName: "Dr. Sarah Chen", senderRole: "instructor", content: "Have you tried adding the transition action explicitly? Make sure the Days value is numeric and not string-encoded.", timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString() },
    ],
  },
  {
    id: "ticket-002",
    subject: "Sandbox environment stuck in PROVISIONING",
    status: "open",
    priority: "urgent",
    labId: "lab002",
    labTitle: "IAM Policy Hardening",
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    lastMessage: "Environment has been provisioning for over 10 minutes.",
    unread: true,
    messages: [
      { id: "msg-001", senderId: "u-abc123", senderName: "Alex Rivera", senderRole: "student", content: "Environment has been provisioning for over 10 minutes. The status is still PROVISIONING and I can't access the console.", timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
    ],
  },
  {
    id: "ticket-003",
    subject: "VPC CIDR block conflict when peering",
    status: "resolved",
    priority: "medium",
    labId: "lab003",
    labTitle: "VPC Peering & VPN",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    lastMessage: "Issue resolved — the sandbox VPCs now use non-overlapping ranges.",
    unread: false,
    messages: [],
  },
];

// ─── Admin KPIs ────────────────────────────────────────────────────────────

export const mockAdminKPIs: AdminKPIs = {
  activeSessions: 14,
  totalStudents: 28,
  labsCompletedToday: 9,
  totalSpendUsd: 23.45,
  sandboxUptime: 99.8,
};

export const mockAdminStudents: AdminStudent[] = [
  { userId: "u-001", name: "Alex Rivera", email: "alex.r@corp.com", cohort: "S12", activeSessions: 1, labsCompleted: 4, totalSpend: 3.12, lastActive: new Date(Date.now() - 1000 * 60 * 5).toISOString(), status: "active" },
  { userId: "u-002", name: "Maya Thompson", email: "maya.t@corp.com", cohort: "S12", activeSessions: 1, labsCompleted: 6, totalSpend: 5.89, lastActive: new Date(Date.now() - 1000 * 60 * 12).toISOString(), status: "active" },
  { userId: "u-003", name: "James Park", email: "james.p@corp.com", cohort: "S12", activeSessions: 0, labsCompleted: 2, totalSpend: 1.45, lastActive: new Date(Date.now() - 1000 * 60 * 60).toISOString(), status: "idle" },
  { userId: "u-004", name: "Priya Nair", email: "priya.n@corp.com", cohort: "S12", activeSessions: 2, labsCompleted: 8, totalSpend: 7.23, lastActive: new Date(Date.now() - 1000 * 60 * 3).toISOString(), status: "active" },
  { userId: "u-005", name: "Carlos Mendez", email: "carlos.m@corp.com", cohort: "S12", activeSessions: 0, labsCompleted: 1, totalSpend: 0.78, lastActive: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), status: "offline" },
];

// ─── Docs ──────────────────────────────────────────────────────────────────

export const mockDocNav: DocSection[] = [
  { id: "gs", title: "Getting Started", slug: "getting-started", children: [
    { id: "gs-1", title: "Platform Overview", slug: "overview" },
    { id: "gs-2", title: "Signing In with SSO", slug: "sso-login" },
    { id: "gs-3", title: "Your First Lab", slug: "first-lab" },
  ]},
  { id: "s3", title: "S3 Reference", slug: "s3", children: [
    { id: "s3-1", title: "aws s3 cp", slug: "s3-cp" },
    { id: "s3-2", title: "aws s3 sync", slug: "s3-sync" },
    { id: "s3-3", title: "Lifecycle Policies", slug: "s3-lifecycle" },
  ]},
  { id: "iam", title: "IAM Reference", slug: "iam", children: [
    { id: "iam-1", title: "Policy Syntax", slug: "iam-policy" },
    { id: "iam-2", title: "Roles & Permissions", slug: "iam-roles" },
  ]},
  { id: "vpc", title: "VPC & Networking", slug: "vpc", children: [
    { id: "vpc-1", title: "VPC Basics", slug: "vpc-basics" },
    { id: "vpc-2", title: "VPC Peering", slug: "vpc-peering" },
  ]},
];

export const mockDocArticle: DocArticle = {
  id: "s3-cp",
  title: "aws s3 cp — Copy Objects",
  slug: "s3-cp",
  lastUpdated: "2026-02-20T00:00:00Z",
  readTimeMinutes: 8,
  tags: ["S3", "CLI", "Files"],
  content: `## Overview

The \`aws s3 cp\` command copies a local file or S3 object to another location locally or in S3.

## Syntax

\`\`\`bash
aws s3 cp <source> <destination> [options]
\`\`\`

## Examples

### Upload a file to S3

\`\`\`bash
aws s3 cp ./myfile.txt s3://my-bucket/path/myfile.txt
\`\`\`

### Download a file from S3

\`\`\`bash
aws s3 cp s3://my-bucket/path/myfile.txt ./myfile.txt
\`\`\`

### Copy between S3 buckets

\`\`\`bash
aws s3 cp s3://source-bucket/key s3://dest-bucket/key
\`\`\`

## Common Options

| Option | Description |
|--------|-------------|
| \`--recursive\` | Copy all objects under the specified prefix |
| \`--region\` | Override the default region |
| \`--sse\` | Server-side encryption method |
| \`--acl\` | Access control list setting |
`,
};
