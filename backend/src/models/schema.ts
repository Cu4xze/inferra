/**
 * INFERRA — Firestore Database Schema Types
 *
 * Defines the TypeScript interfaces and Zod validation schemas
 * for all Firestore collections used by the INFERRA platform.
 */

import { z } from 'zod';

// ── Enums ──────────────────────────────────────────────────────────

export type SubscriptionTier = 'free' | 'growth' | 'scale' | 'enterprise';
export type RequestStatus = 'pending' | 'routing' | 'processing' | 'completed' | 'failed' | 'blocked';
export type GovernanceAction = 'allowed' | 'blocked' | 'redacted' | 'flagged';
export type OptimizationType = 'compression' | 'rewriting' | 'context-pruning' | 'system-prompt-optimization';
export type RoutingStrategy = 'cheapest' | 'fastest' | 'best-quality' | 'cost-efficient' | 'manual' | 'fallback';

// ── Organizations Collection ──────────────────────────────────────

export const OrganizationSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(100),
  ownerId: z.string(), // UID of the org owner
  createdAt: z.string(), // ISO timestamp
  updatedAt: z.string(),
  subscriptionTier: z.enum(['free', 'growth', 'scale', 'enterprise']).default('free'),
  subscriptionStatus: z.enum(['active', 'past_due', 'canceled', 'trial']).default('trial'),
  monthlyRequestLimit: z.number().int().positive().default(100),
  monthlyRequestCount: z.number().int().nonnegative().default(0),
  billingCycleStart: z.string(),
  billingCycleEnd: z.string(),
  settings: z.object({
    defaultRoutingStrategy: z.enum(['cheapest', 'fastest', 'best-quality', 'cost-efficient', 'manual']).default('cost-efficient'),
    enableGovernance: z.boolean().default(true),
    enablePiiRedaction: z.boolean().default(true),
    enableAuditLogging: z.boolean().default(true),
    allowedProviders: z.array(z.string()).optional(),
    blockedModels: z.array(z.string()).optional(),
    maxSpendPerMonth: z.number().nonnegative().default(0), // 0 = unlimited
  }).default({}),
  stripeCustomerId: z.string().optional(),
  stripeSubscriptionId: z.string().optional(),
});

export type Organization = z.infer<typeof OrganizationSchema>;

// ── Teams Collection ──────────────────────────────────────────────

export const TeamSchema = z.object({
  id: z.string(),
  orgId: z.string(),
  name: z.string().min(1).max(100),
  description: z.string().max(500).default(''),
  createdAt: z.string(),
  updatedAt: z.string(),
  memberCount: z.number().int().nonnegative().default(0),
  settings: z.object({
    monthlySpendLimit: z.number().nonnegative().default(0),
    allowedModels: z.array(z.string()).optional(),
    requireApproval: z.boolean().default(false),
  }).default({}),
});

export type Team = z.infer<typeof TeamSchema>;

// ── Users Collection ──────────────────────────────────────────────

export const UserSchema = z.object({
  uid: z.string(),
  email: z.string().email(),
  displayName: z.string().min(1).max(100).default(''),
  photoURL: z.string().url().optional(),
  orgId: z.string(),
  teamId: z.string().optional(),
  role: z.enum(['owner', 'admin', 'member', 'viewer']).default('member'),
  createdAt: z.string(),
  lastLoginAt: z.string(),
  isActive: z.boolean().default(true),
  apiKeys: z.array(z.object({
    keyId: z.string(),
    keyPrefix: z.string(), // First 8 chars of key for identification
    name: z.string(),
    createdAt: z.string(),
    lastUsedAt: z.string().optional(),
    isRevoked: z.boolean().default(false),
  })).default([]),
  preferences: z.object({
    defaultModel: z.string().default('gpt-4o-mini'),
    theme: z.enum(['dark', 'light', 'system']).default('dark'),
    notificationsEnabled: z.boolean().default(true),
  }).default({}),
});

export type User = z.infer<typeof UserSchema>;

// ── Prompts Collection ────────────────────────────────────────────

export const PromptSchema = z.object({
  id: z.string(),
  orgId: z.string(),
  userId: z.string(),
  teamId: z.string().optional(),
  name: z.string().min(1).max(200).default(''),
  systemPrompt: z.string().default(''),
  userPrompt: z.string(),
  variables: z.record(z.string()).default({}),
  originalTokenCount: z.number().int().nonnegative(),
  optimizedTokenCount: z.number().int().nonnegative().optional(),
  optimizationType: z.enum(['compression', 'rewriting', 'context-pruning', 'system-prompt-optimization']).optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
  isTemplate: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
  version: z.number().int().positive().default(1),
});

export type Prompt = z.infer<typeof PromptSchema>;

// ── Requests Collection ───────────────────────────────────────────

export const RequestSchema = z.object({
  id: z.string(),
  orgId: z.string(),
  userId: z.string(),
  teamId: z.string().optional(),
  promptId: z.string().optional(),
  apiKeyId: z.string().optional(),
  status: z.enum(['pending', 'routing', 'processing', 'completed', 'failed', 'blocked']),
  // Source prompt data
  originalPrompt: z.string(),
  optimizedPrompt: z.string().optional(),
  systemPrompt: z.string().default(''),
  // Routing info
  selectedModel: z.string(),
  routedModel: z.string(), // Actual model used after routing decision
  routingStrategy: z.enum(['cheapest', 'fastest', 'best-quality', 'cost-efficient', 'manual', 'fallback']),
  routingReason: z.string().default(''),
  // Token & cost tracking
  inputTokens: z.number().int().nonnegative().default(0),
  outputTokens: z.number().int().nonnegative().default(0),
  totalTokens: z.number().int().nonnegative().default(0),
  inputCost: z.number().nonnegative().default(0),
  outputCost: z.number().nonnegative().default(0),
  totalCost: z.number().nonnegative().default(0),
  tokensSaved: z.number().int().nonnegative().default(0),
  costSaved: z.number().nonnegative().default(0),
  // Performance
  latencyMs: z.number().nonnegative().default(0),
  ttftMs: z.number().nonnegative().default(0), // Time to first token
  // Governance
  governanceAction: z.enum(['allowed', 'blocked', 'redacted', 'flagged']).default('allowed'),
  governanceDetails: z.string().default(''),
  piiDetected: z.boolean().default(false),
  piiRedacted: z.boolean().default(false),
  // Response
  responseContent: z.string().optional(),
  finishReason: z.string().default(''),
  errorMessage: z.string().optional(),
  // Timestamps
  createdAt: z.string(),
  updatedAt: z.string(),
  completedAt: z.string().optional(),
  // Provider metadata
  provider: z.string(),
  modelVersion: z.string().optional(),
  rateLimitRemaining: z.number().int().optional(),
});

export type Request = z.infer<typeof RequestSchema>;

// ── Model Performance Collection ──────────────────────────────────

export const ModelPerformanceSchema = z.object({
  id: z.string(),
  orgId: z.string(),
  modelId: z.string(),
  period: z.string(), // 'YYYY-MM-DD' or 'YYYY-MM' for aggregation
  requestCount: z.number().int().nonnegative().default(0),
  totalTokens: z.number().int().nonnegative().default(0),
  totalCost: z.number().nonnegative().default(0),
  avgLatencyMs: z.number().nonnegative().default(0),
  p95LatencyMs: z.number().nonnegative().default(0),
  errorRate: z.number().nonnegative().default(0), // 0-1 percentage
  successCount: z.number().int().nonnegative().default(0),
  failureCount: z.number().int().nonnegative().default(0),
  avgInputTokens: z.number().nonnegative().default(0),
  avgOutputTokens: z.number().nonnegative().default(0),
});

export type ModelPerformance = z.infer<typeof ModelPerformanceSchema>;

// ── Cost Reports Collection ───────────────────────────────────────

export const CostReportSchema = z.object({
  id: z.string(),
  orgId: z.string(),
  teamId: z.string().optional(),
  period: z.string(), // 'YYYY-MM' or 'YYYY-MM-DD'
  totalRequests: z.number().int().nonnegative(),
  totalTokens: z.number().int().nonnegative(),
  totalCost: z.number().nonnegative(),
  costByModel: z.record(z.number()).default({}),
  costByTeam: z.record(z.number()).default({}),
  costByUser: z.record(z.number()).default({}),
  costByProvider: z.record(z.number()).default({}),
  tokensSaved: z.number().int().nonnegative(),
  costSaved: z.number().nonnegative(),
  savingsPercentage: z.number().nonnegative().default(0),
  projectedMonthlyCost: z.number().nonnegative().default(0),
  createdAt: z.string(),
});

export type CostReport = z.infer<typeof CostReportSchema>;

// ── Governance Events Collection ──────────────────────────────────

export const GovernanceEventSchema = z.object({
  id: z.string(),
  orgId: z.string(),
  requestId: z.string(),
  userId: z.string(),
  eventType: z.enum(['pii_detected', 'pii_redacted', 'secret_detected', 'prompt_injection', 'content_policy', 'rate_limit', 'model_blocked', 'spend_limit']),
  severity: z.enum(['info', 'warning', 'critical']),
  action: z.enum(['allowed', 'blocked', 'redacted', 'flagged']),
  details: z.string(),
  detectedPatterns: z.array(z.string()).default([]),
  redactedFields: z.array(z.string()).default([]),
  createdAt: z.string(),
});

export type GovernanceEvent = z.infer<typeof GovernanceEventSchema>;

// ── Subscriptions Collection ──────────────────────────────────────

export const SubscriptionSchema = z.object({
  id: z.string(),
  orgId: z.string(),
  tier: z.enum(['free', 'growth', 'scale', 'enterprise']),
  status: z.enum(['active', 'past_due', 'canceled', 'trial', 'incomplete']),
  currentPeriodStart: z.string(),
  currentPeriodEnd: z.string(),
  cancelAtPeriodEnd: z.boolean().default(false),
  trialEnd: z.string().optional(),
  stripeSubscriptionId: z.string().optional(),
  stripeCustomerId: z.string().optional(),
  features: z.object({
    maxRequestsPerMonth: z.number().int().positive(),
    maxTeamMembers: z.number().int().positive(),
    enableGovernance: z.boolean(),
    enableAdvancedAnalytics: z.boolean(),
    enableCustomRouting: z.boolean(),
    enableSlaGuarantee: z.boolean(),
    auditLogRetentionDays: z.number().int().nonnegative(),
  }),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Subscription = z.infer<typeof SubscriptionSchema>;

// ── Audit Logs Collection ─────────────────────────────────────────

export const AuditLogSchema = z.object({
  id: z.string(),
  orgId: z.string(),
  userId: z.string().optional(),
  action: z.string(), // 'request.created', 'request.completed', 'user.invited', 'settings.changed', etc.
  resource: z.string(), // 'requests/abc123', 'users/xyz789', etc.
  details: z.record(z.unknown()).default({}),
  ipAddress: z.string().optional(),
  userAgent: z.string().optional(),
  severity: z.enum(['debug', 'info', 'warning', 'error', 'critical']).default('info'),
  createdAt: z.string(),
});

export type AuditLog = z.infer<typeof AuditLogSchema>;

// ── Analytics Events Collection ───────────────────────────────────

export const AnalyticsEventSchema = z.object({
  id: z.string(),
  orgId: z.string(),
  eventType: z.string(), // 'request', 'error', 'routing', 'governance', 'optimization'
  properties: z.record(z.unknown()).default({}),
  timestamp: z.string(),
  userId: z.string().optional(),
  teamId: z.string().optional(),
  sessionId: z.string().optional(),
});

export type AnalyticsEvent = z.infer<typeof AnalyticsEventSchema>;

// ── Collection Names ──────────────────────────────────────────────

export const COLLECTIONS = {
  ORGANIZATIONS: 'organizations',
  TEAMS: 'teams',
  USERS: 'users',
  PROMPTS: 'prompts',
  REQUESTS: 'requests',
  MODEL_PERFORMANCE: 'modelPerformance',
  COST_REPORTS: 'costReports',
  GOVERNANCE_EVENTS: 'governanceEvents',
  SUBSCRIPTIONS: 'subscriptions',
  AUDIT_LOGS: 'auditLogs',
  ANALYTICS_EVENTS: 'analyticsEvents',
} as const;