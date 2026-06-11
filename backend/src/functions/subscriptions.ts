/**
 * INFERRA — Subscription Management
 *
 * Handles subscription tier management, plan limits, and Stripe webhook processing.
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onDocumentWritten } from 'firebase-functions/v2/firestore';
import * as admin from 'firebase-admin';
import { logger } from 'firebase-functions/v2';

const db = admin.firestore();

// ── Plan Definitions ──────────────────────────────────────────────

export interface PlanFeatures {
  maxRequestsPerMonth: number;
  maxTeamMembers: number;
  enableGovernance: boolean;
  enableAdvancedAnalytics: boolean;
  enableCustomRouting: boolean;
  enableSlaGuarantee: boolean;
  auditLogRetentionDays: number;
}

export const PLANS: Record<string, PlanFeatures> = {
  free: {
    maxRequestsPerMonth: 100,
    maxTeamMembers: 3,
    enableGovernance: true,
    enableAdvancedAnalytics: false,
    enableCustomRouting: false,
    enableSlaGuarantee: false,
    auditLogRetentionDays: 7,
  },
  growth: {
    maxRequestsPerMonth: 1_000,
    maxTeamMembers: 10,
    enableGovernance: true,
    enableAdvancedAnalytics: true,
    enableCustomRouting: false,
    enableSlaGuarantee: false,
    auditLogRetentionDays: 30,
  },
  scale: {
    maxRequestsPerMonth: 5_000,
    maxTeamMembers: 50,
    enableGovernance: true,
    enableAdvancedAnalytics: true,
    enableCustomRouting: true,
    enableSlaGuarantee: false,
    auditLogRetentionDays: 90,
  },
  enterprise: {
    maxRequestsPerMonth: 1_000_000,
    maxTeamMembers: 1_000,
    enableGovernance: true,
    enableAdvancedAnalytics: true,
    enableCustomRouting: true,
    enableSlaGuarantee: true,
    auditLogRetentionDays: 365,
  },
};

// ── Helper Functions ──────────────────────────────────────────────

/**
 * Check if an organization can make a request based on their plan limits.
 */
export async function checkRequestLimit(orgId: string): Promise<{
  canProceed: boolean;
  currentCount: number;
  maxLimit: number;
  remaining: number;
}> {
  const orgDoc = await db.collection('organizations').doc(orgId).get();
  if (!orgDoc.exists) {
    return { canProceed: false, currentCount: 0, maxLimit: 0, remaining: 0 };
  }

  const orgData = orgDoc.data()!;
  const currentCount = orgData.monthlyRequestCount || 0;
  const maxLimit = orgData.monthlyRequestLimit || PLANS.free.maxRequestsPerMonth;

  return {
    canProceed: currentCount < maxLimit,
    currentCount,
    maxLimit,
    remaining: Math.max(0, maxLimit - currentCount),
  };
}

/**
 * Update an organization's subscription tier and corresponding limits.
 */
export async function updateSubscription(
  orgId: string,
  tier: 'free' | 'growth' | 'scale' | 'enterprise',
  stripeSubscriptionId?: string,
  stripeCustomerId?: string
): Promise<void> {
  const plan = PLANS[tier];
  if (!plan) {
    throw new Error(`Invalid plan tier: ${tier}`);
  }

  const now = new Date();
  const periodEnd = new Date(now);
  periodEnd.setMonth(periodEnd.getMonth() + 1);

  await db.collection('organizations').doc(orgId).update({
    subscriptionTier: tier,
    monthlyRequestLimit: plan.maxRequestsPerMonth,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  await db.collection('subscriptions').doc(orgId).set({
    id: orgId,
    orgId,
    tier,
    status: 'active',
    currentPeriodStart: now.toISOString(),
    currentPeriodEnd: periodEnd.toISOString(),
    cancelAtPeriodEnd: false,
    features: plan,
    stripeSubscriptionId: stripeSubscriptionId || null,
    stripeCustomerId: stripeCustomerId || null,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });

  logger.info(`Subscription updated for org ${orgId}: ${tier}`);
}

// ── Cloud Functions ───────────────────────────────────────────────

export const getSubscriptionStatus = onCall<{
  orgId?: string;
}>(
  {
    minInstances: 0,
    maxInstances: 30,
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
    const orgId = request.data.orgId || userData.orgId;

    // Verify user belongs to this org
    if (userData.orgId !== orgId) {
      throw new HttpsError('permission-denied', 'You do not have access to this organization.');
    }

    // Only owner/admin can view subscription details
    if (!['owner', 'admin'].includes(userData.role)) {
      throw new HttpsError('permission-denied', 'Only admins can view subscription details.');
    }

    const orgDoc = await db.collection('organizations').doc(orgId).get();
    if (!orgDoc.exists) {
      throw new HttpsError('not-found', 'Organization not found.');
    }

    const orgData = orgDoc.data()!;
    const subDoc = await db.collection('subscriptions').doc(orgId).get();

    const limitCheck = await checkRequestLimit(orgId);

    return {
      success: true,
      tier: orgData.subscriptionTier,
      status: orgData.subscriptionStatus,
      plan: PLANS[orgData.subscriptionTier as keyof typeof PLANS] || PLANS.free,
      usage: {
        currentRequests: limitCheck.currentCount,
        maxRequests: limitCheck.maxLimit,
        remaining: limitCheck.remaining,
        usagePercent: limitCheck.maxLimit > 0
          ? Math.round((limitCheck.currentCount / limitCheck.maxLimit) * 100)
          : 0,
      },
      subscription: subDoc.exists ? subDoc.data() : null,
    };
  }
);

// ── Stripe Webhook Handler (placeholder) ──────────────────────────

export const handleStripeWebhook = onCall<{
  eventType: string;
  data: Record<string, unknown>;
}>(
  {
    secrets: [], // Would include STRIPE_WEBHOOK_SECRET
    minInstances: 0,
    maxInstances: 10,
  },
  async (request) => {
    // This would validate the Stripe webhook signature and process events
    // For now, we provide the structure for handling common events

    const { eventType, data } = request.data;

    switch (eventType) {
      case 'customer.subscription.created': {
        const { orgId, tier } = data as { orgId: string; tier: 'free' | 'growth' | 'scale' | 'enterprise' };
        await updateSubscription(orgId, tier);
        logger.info(`Subscription created for org ${orgId}: ${tier}`);
        break;
      }
      case 'customer.subscription.updated': {
        const obj = data as { orgId: string; tier: 'free' | 'growth' | 'scale' | 'enterprise' };
        await updateSubscription(obj.orgId, obj.tier);
        logger.info(`Subscription updated for org ${obj.orgId}: ${obj.tier}`);
        break;
      }
      case 'customer.subscription.deleted': {
        const { orgId } = data as { orgId: string };
        await updateSubscription(orgId, 'free');
        await db.collection('organizations').doc(orgId).update({
          subscriptionStatus: 'canceled',
        });
        logger.info(`Subscription canceled for org ${orgId}`);
        break;
      }
      default:
        logger.info(`Unhandled Stripe event: ${eventType}`);
    }

    return { success: true };
  }
);

/**
 * Scheduled task: check for subscriptions nearing limit and alert.
 */
export async function checkSubscriptionLimits(): Promise<void> {
  const orgsSnap = await db.collection('organizations')
    .where('subscriptionStatus', 'in', ['active', 'trial'])
    .get();

  let warnedCount = 0;

  for (const doc of orgsSnap.docs) {
    const org = doc.data();
    const usagePercent = org.monthlyRequestLimit > 0
      ? (org.monthlyRequestCount || 0) / org.monthlyRequestLimit
      : 0;

    if (usagePercent >= 0.9) {
      // 90% or more used — write warning
      await db.collection('governanceEvents').add({
        orgId: doc.id,
        eventType: 'spend_limit',
        severity: 'warning',
        action: 'flagged',
        details: `Organization has used ${Math.round(usagePercent * 100)}% of monthly request limit (${org.monthlyRequestCount}/${org.monthlyRequestLimit})`,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      warnedCount++;
    }
  }

  if (warnedCount > 0) {
    logger.info(`Warned ${warnedCount} organizations about approaching usage limits`);
  }
}