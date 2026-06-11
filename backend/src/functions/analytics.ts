/**
 * INFERRA — Analytics & Reporting Engine (Layers 9-10)
 *
 * Layer 9: Audit Logging — writes complete request/response trails
 * Layer 10: Cost Analytics — tracks spending, savings, forecasts
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';
import { logger } from 'firebase-functions/v2';

const db = admin.firestore();

// ── Audit Logging ─────────────────────────────────────────────────

export type AuditAction =
  | 'request.created'
  | 'request.completed'
  | 'request.failed'
  | 'request.blocked'
  | 'user.created'
  | 'user.invited'
  | 'user.removed'
  | 'settings.changed'
  | 'api.key.created'
  | 'api.key.revoked'
  | 'subscription.changed'
  | 'team.created'
  | 'team.updated'
  | 'organization.created'
  | 'organization.updated';

export interface AuditLogEntry {
  orgId: string;
  userId?: string;
  action: AuditAction;
  resource: string;
  details: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  severity: 'debug' | 'info' | 'warning' | 'error' | 'critical';
}

/**
 * Write an audit log entry to Firestore.
 * This is called internally by other functions.
 */
export async function writeAuditLog(entry: AuditLogEntry): Promise<void> {
  try {
    await db.collection('auditLogs').add({
      ...entry,
      id: db.collection('auditLogs').doc().id,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  } catch (error) {
    // Audit logging should never throw — log and continue
    logger.error('Failed to write audit log:', error);
  }
}

// ── Cost Analytics ────────────────────────────────────────────────

export interface CostAnalyticsSummary {
  period: string;
  totalRequests: number;
  totalTokens: number;
  totalCost: number;
  costByModel: Record<string, number>;
  costByProvider: Record<string, number>;
  costByTeam: Record<string, number>;
  tokenSavings: number;
  costSavings: number;
  savingsPercentage: number;
  averageCostPerRequest: number;
  projectedMonthlyCost: number;
  topExpensiveModels: Array<{ model: string; cost: number }>;
}

/**
 * Calculate cost analytics for a specific org and time period.
 */
export async function getCostAnalytics(
  orgId: string,
  period: string // 'YYYY-MM-DD' or 'YYYY-MM'
): Promise<CostAnalyticsSummary> {
  // Determine date range from period
  let startDate: Date;
  let endDate: Date;

  if (period.length === 7) {
    // YYYY-MM format — full month
    const [year, month] = period.split('-').map(Number);
    startDate = new Date(year, month - 1, 1);
    endDate = new Date(year, month, 0, 23, 59, 59, 999);
  } else {
    // Single day
    startDate = new Date(period + 'T00:00:00Z');
    endDate = new Date(period + 'T23:59:59Z');
  }

  const startStr = startDate.toISOString();
  const endStr = endDate.toISOString();

  // Query completed requests in the period
  const requestsSnap = await db.collection('requests')
    .where('orgId', '==', orgId)
    .where('status', '==', 'completed')
    .where('completedAt', '>=', startStr)
    .where('completedAt', '<=', endStr)
    .get();

  const summary: CostAnalyticsSummary = {
    period,
    totalRequests: 0,
    totalTokens: 0,
    totalCost: 0,
    costByModel: {},
    costByProvider: {},
    costByTeam: {},
    tokenSavings: 0,
    costSavings: 0,
    savingsPercentage: 0,
    averageCostPerRequest: 0,
    projectedMonthlyCost: 0,
    topExpensiveModels: [],
  };

  requestsSnap.forEach((doc) => {
    const data = doc.data();
    summary.totalRequests++;
    summary.totalTokens += data.totalTokens || 0;
    summary.totalCost += data.totalCost || 0;
    summary.tokenSavings += data.tokensSaved || 0;
    summary.costSavings += data.costSaved || 0;

    // Cost by model
    const model = data.routedModel || 'unknown';
    summary.costByModel[model] = (summary.costByModel[model] || 0) + (data.totalCost || 0);

    // Cost by provider
    const provider = data.provider || 'unknown';
    summary.costByProvider[provider] = (summary.costByProvider[provider] || 0) + (data.totalCost || 0);

    // Cost by team
    if (data.teamId) {
      summary.costByTeam[data.teamId] = (summary.costByTeam[data.teamId] || 0) + (data.totalCost || 0);
    }
  });

  // Calculate derived metrics
  summary.averageCostPerRequest = summary.totalRequests > 0
    ? summary.totalCost / summary.totalRequests
    : 0;

  summary.savingsPercentage = (summary.totalCost + summary.costSavings) > 0
    ? (summary.costSavings / (summary.totalCost + summary.costSavings)) * 100
    : 0;

  // Project monthly cost (if daily, multiply by 30; if monthly, use as is)
  if (period.length === 10) {
    // Daily period — estimate monthly
    summary.projectedMonthlyCost = summary.totalCost * 30;
  } else {
    summary.projectedMonthlyCost = summary.totalCost;
  }

  // Top 5 most expensive models
  summary.topExpensiveModels = Object.entries(summary.costByModel)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([model, cost]) => ({ model, cost }));

  return summary;
}

// ── Cloud Functions ───────────────────────────────────────────────

export const getCostAnalyticsHandler = onCall<{
  period?: string;
}>(
  {
    minInstances: 0,
    maxInstances: 20,
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }

    const userDoc = await db.collection('users').doc(request.auth.uid).get();
    if (!userDoc.exists) {
      throw new HttpsError('not-found', 'User not found.');
    }

    const userData = userDoc.data()!;
    const orgId = userData.orgId;

    // Use current month as default period
    const now = new Date();
    const period = request.data.period || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const summary = await getCostAnalytics(orgId, period);

    return {
      success: true,
      ...summary,
    };
  }
);

export const getAccessLogs = onCall<{
  limit?: number;
  offset?: number;
  startDate?: string;
  endDate?: string;
}>(
  {
    minInstances: 0,
    maxInstances: 20,
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }

    const userDoc = await db.collection('users').doc(request.auth.uid).get();
    if (!userDoc.exists) {
      throw new HttpsError('not-found', 'User not found.');
    }

    const userData = userDoc.data()!;
    const orgId = userData.orgId;

    // Only admins can view audit logs
    if (!['owner', 'admin'].includes(userData.role)) {
      throw new HttpsError('permission-denied', 'Only admins can view audit logs.');
    }

    const limit = Math.min(request.data.limit || 50, 100);
    const offset = request.data.offset || 0;

    let query: FirebaseFirestore.Query = db.collection('auditLogs')
      .where('orgId', '==', orgId)
      .orderBy('createdAt', 'desc')
      .limit(limit);

    if (request.data.startDate) {
      query = query.where('createdAt', '>=', request.data.startDate);
    }
    if (request.data.endDate) {
      query = query.where('createdAt', '<=', request.data.endDate);
    }

    const snapshot = await query.offset(offset).get();
    const logs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    return {
      success: true,
      logs,
      total: logs.length,
      limit,
      offset,
    };
  }
);