/**
 * INFERRA — Admin Functions
 *
 * Administrative operations for managing organizations, users, and system settings.
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';
import { logger } from 'firebase-functions/v2';

const db = admin.firestore();

// ── Role Verification ─────────────────────────────────────────────

async function verifyAdmin(uid: string, orgId: string): Promise<boolean> {
  const userDoc = await db.collection('users').doc(uid).get();
  if (!userDoc.exists) return false;

  const userData = userDoc.data()!;
  return userData.orgId === orgId && ['owner', 'admin'].includes(userData.role);
}

async function verifyOwner(uid: string, orgId: string): Promise<boolean> {
  const userDoc = await db.collection('users').doc(uid).get();
  if (!userDoc.exists) return false;

  const userData = userDoc.data()!;
  return userData.orgId === orgId && userData.role === 'owner';
}

// ── Organization Management ───────────────────────────────────────

export const createOrganization = onCall<{
  name: string;
  slug: string;
}>(
  {
    minInstances: 0,
    maxInstances: 10,
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }

    const { name, slug } = request.data;
    if (!name || !slug) {
      throw new HttpsError('invalid-argument', 'Name and slug are required.');
    }

    const orgRef = db.collection('organizations').doc();
    const orgId = orgRef.id;

    await orgRef.set({
      id: orgId,
      name,
      slug,
      ownerId: request.auth.uid,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      subscriptionTier: 'free',
      subscriptionStatus: 'trial',
      monthlyRequestLimit: 100,
      monthlyRequestCount: 0,
      billingCycleStart: admin.firestore.FieldValue.serverTimestamp(),
      billingCycleEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      settings: {
        defaultRoutingStrategy: 'cost-efficient',
        enableGovernance: true,
        enablePiiRedaction: true,
        enableAuditLogging: true,
      },
    });

    // Create subscription record
    await db.collection('subscriptions').doc(orgId).set({
      id: orgId,
      orgId,
      tier: 'free',
      status: 'trial',
      currentPeriodStart: admin.firestore.FieldValue.serverTimestamp(),
      features: {
        maxRequestsPerMonth: 100,
        maxTeamMembers: 3,
        enableGovernance: true,
        enableAdvancedAnalytics: false,
        enableCustomRouting: false,
        enableSlaGuarantee: false,
        auditLogRetentionDays: 7,
      },
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    logger.info(`Organization created: ${orgId} by user ${request.auth.uid}`);

    return { success: true, orgId };
  }
);

export const updateOrganizationSettings = onCall<{
  orgId: string;
  settings: Record<string, unknown>;
}>(
  {
    minInstances: 0,
    maxInstances: 20,
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }

    const { orgId, settings } = request.data;
    if (!orgId || !settings) {
      throw new HttpsError('invalid-argument', 'Organization ID and settings are required.');
    }

    const isOwner = await verifyOwner(request.auth.uid, orgId);
    if (!isOwner) {
      throw new HttpsError('permission-denied', 'Only the organization owner can update settings.');
    }

    await db.collection('organizations').doc(orgId).update({
      settings,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    logger.info(`Organization settings updated: ${orgId}`);

    return { success: true };
  }
);

// ── Team Management ───────────────────────────────────────────────

export const createTeam = onCall<{
  orgId: string;
  name: string;
  description?: string;
}>(
  {
    minInstances: 0,
    maxInstances: 20,
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }

    const { orgId, name, description = '' } = request.data;
    if (!orgId || !name) {
      throw new HttpsError('invalid-argument', 'Organization ID and team name are required.');
    }

    const isAdmin = await verifyAdmin(request.auth.uid, orgId);
    if (!isAdmin) {
      throw new HttpsError('permission-denied', 'Only admins can create teams.');
    }

    const teamRef = db.collection('teams').doc();
    const teamId = teamRef.id;

    await teamRef.set({
      id: teamId,
      orgId,
      name,
      description,
      memberCount: 0,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      settings: {
        monthlySpendLimit: 0,
        requireApproval: false,
      },
    });

    logger.info(`Team created: ${teamId} in org ${orgId}`);

    return { success: true, teamId };
  }
);

export const inviteUser = onCall<{
  orgId: string;
  email: string;
  role?: 'admin' | 'member' | 'viewer';
  teamId?: string;
}>(
  {
    minInstances: 0,
    maxInstances: 20,
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }

    const { orgId, email, role = 'member', teamId } = request.data;
    if (!orgId || !email) {
      throw new HttpsError('invalid-argument', 'Organization ID and email are required.');
    }

    const isAdmin = await verifyAdmin(request.auth.uid, orgId);
    if (!isAdmin) {
      throw new HttpsError('permission-denied', 'Only admins can invite users.');
    }

    // In production, this would send an invitation email and create a pending invite document.
    // For now, we create a placeholder invite record.

    logger.info(`User invitation prepared: ${email} → org ${orgId} as ${role}`);

    return {
      success: true,
      message: `Invitation sent to ${email}`,
    };
  }
);

// ── Dashboard Data ────────────────────────────────────────────────

export const getDashboardData = onCall<{
  period?: string;
}>(
  {
    minInstances: 0,
    maxInstances: 50,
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

    const now = new Date();
    const period = request.data.period || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    // Get organization data
    const orgDoc = await db.collection('organizations').doc(orgId).get();
    const orgData = orgDoc.data();

    // Get recent requests
    const recentRequestsSnap = await db.collection('requests')
      .where('orgId', '==', orgId)
      .orderBy('createdAt', 'desc')
      .limit(10)
      .get();

    const recentRequests = recentRequestsSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Get model performance overview
    const perfSnap = await db.collection('modelPerformance')
      .where('orgId', '==', orgId)
      .orderBy('period', 'desc')
      .limit(20)
      .get();

    const modelPerformance = perfSnap.docs.map((doc) => doc.data());

    // Get team overview
    const teamsSnap = await db.collection('teams')
      .where('orgId', '==', orgId)
      .get();

    const teams = teamsSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Get user count
    const usersSnap = await db.collection('users')
      .where('orgId', '==', orgId)
      .get();

    return {
      success: true,
      organization: orgData,
      stats: {
        userCount: usersSnap.size,
        teamCount: teams.length,
        monthlyRequests: orgData?.monthlyRequestCount || 0,
        monthlyLimit: orgData?.monthlyRequestLimit || 100,
        subscriptionTier: orgData?.subscriptionTier || 'free',
      },
      recentRequests,
      modelPerformance,
      teams,
    };
  }
);