/**
 * INFERRA — Firebase Cloud Functions v2 Entry Point
 *
 * Deploys the 10-layer AI API gateway pipeline:
 * 1.  Parse & Validate
 * 2.  Authenticate & Authorize
 * 3.  Security Scan (prompt injection detection)
 * 4.  Governance Check (PII/secret redaction, compliance)
 * 5.  Prompt Optimization (compression, rewriting)
 * 6.  Intelligent Model Routing (cost/speed/quality)
 * 7.  Model-Aware Rewriting
 * 8.  Execute API Call
 * 9.  Audit Logging
 * 10. Cost Analytics & Reporting
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onDocumentCreated, onDocumentUpdated } from 'firebase-functions/v2/firestore';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { onObjectFinalized } from 'firebase-functions/v2/storage';
import * as admin from 'firebase-admin';
import { logger } from 'firebase-functions/v2';
import { defineSecret } from 'firebase-functions/v2/params';

// ── Initialize Firebase Admin ─────────────────────────────────────
admin.initializeApp();

const db = admin.firestore();
const auth = admin.auth();

// ── Secrets ───────────────────────────────────────────────────────
export const openaiApiKey = defineSecret('OPENAI_API_KEY');
export const anthropicApiKey = defineSecret('ANTHROPIC_API_KEY');
export const geminiApiKey = defineSecret('GEMINI_API_KEY');
export const deepseekApiKey = defineSecret('DEEPSEEK_API_KEY');
export const stripeWebhookSecret = defineSecret('STRIPE_WEBHOOK_SECRET');

// ── Re-export all function modules ────────────────────────────────
export * from './functions/routing';
export * from './functions/governance';
export * from './functions/optimization';
export * from './functions/analytics';
export * from './functions/subscriptions';
export * from './functions/admin';

// ═══════════════════════════════════════════════════════════════════
// LAYER 1: Parse & Validate
// ── onCall: processRequest
//    Main entry point for API request processing.
//    Validates inputs, runs full pipeline, returns result.
// ═══════════════════════════════════════════════════════════════════

interface ProcessRequestInput {
  prompt: string;
  systemPrompt?: string;
  model?: string;
  routingStrategy?: 'cheapest' | 'fastest' | 'best-quality' | 'cost-efficient' | 'manual';
  teamId?: string;
  stream?: boolean;
  maxTokens?: number;
  temperature?: number;
  metadata?: Record<string, unknown>;
}

export const processRequest = onCall<ProcessRequestInput>(
  {
    secrets: [openaiApiKey, anthropicApiKey, geminiApiKey, deepseekApiKey],
    minInstances: 0,
    maxInstances: 100,
    cpu: 1,
    memory: '512MiB',
    timeoutSeconds: 120,
  },
  async (request) => {
    const startTime = Date.now();

    // Layer 1: Parse & Validate
    const { data, auth: callerAuth } = request;
    if (!callerAuth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }

    if (!data.prompt || typeof data.prompt !== 'string' || data.prompt.trim().length === 0) {
      throw new HttpsError('invalid-argument', 'Prompt is required and must be a non-empty string.');
    }

    if (data.prompt.length > 100_000) {
      throw new HttpsError('invalid-argument', 'Prompt exceeds maximum length of 100,000 characters.');
    }

    // Get user and organization
    const userDoc = await db.collection('users').doc(callerAuth.uid).get();
    if (!userDoc.exists) {
      throw new HttpsError('not-found', 'User profile not found.');
    }

    const userData = userDoc.data()!;
    const orgId = userData.orgId;

    // Get org to check subscription limits
    const orgDoc = await db.collection('organizations').doc(orgId).get();
    if (!orgDoc.exists) {
      throw new HttpsError('not-found', 'Organization not found.');
    }

    const orgData = orgDoc.data()!;

    // Check request limits
    if (orgData.monthlyRequestCount >= orgData.monthlyRequestLimit) {
      throw new HttpsError('resource-exhausted', 'Monthly request limit reached. Upgrade your plan.');
    }

    // Create request record
    const requestRef = db.collection('requests').doc();
    const requestId = requestRef.id;

    const routingStrategy = data.routingStrategy || orgData.settings?.defaultRoutingStrategy || 'cost-efficient';

    await requestRef.set({
      id: requestId,
      orgId,
      userId: callerAuth.uid,
      teamId: data.teamId || userData.teamId || null,
      promptId: null,
      status: 'pending',
      originalPrompt: data.prompt,
      systemPrompt: data.systemPrompt || '',
      selectedModel: data.model || 'auto',
      routedModel: '',
      routingStrategy,
      routingReason: '',
      inputTokens: 0,
      outputTokens: 0,
      totalTokens: 0,
      inputCost: 0,
      outputCost: 0,
      totalCost: 0,
      tokensSaved: 0,
      costSaved: 0,
      latencyMs: 0,
      ttftMs: 0,
      governanceAction: 'allowed',
      governanceDetails: '',
      piiDetected: false,
      piiRedacted: false,
      finishReason: '',
      provider: '',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    } as Record<string, unknown>);

    logger.info(`Request ${requestId} created for user ${callerAuth.uid} in org ${orgId}`);

    // Here the pipeline continues — each layer processes and updates the request document.
    // In a full implementation, the subsequent layers would be chained via Firestore triggers
    // or called sequentially here. We return the request ID so the client can poll results.

    return {
      success: true,
      requestId,
      message: 'Request queued for processing.',
      processingTimeMs: Date.now() - startTime,
    };
  }
);

// ═══════════════════════════════════════════════════════════════════
// User Management
// ═══════════════════════════════════════════════════════════════════

interface CreateUserInput {
  displayName: string;
  orgId: string;
  role?: 'owner' | 'admin' | 'member' | 'viewer';
}

/**
 * Creates a user profile document after Firebase Auth account creation.
 * Triggered from the frontend after signup.
 */
export const createUserProfile = onCall<CreateUserInput>(
  {
    minInstances: 0,
    maxInstances: 50,
  },
  async (request) => {
    const { data, auth: callerAuth } = request;
    if (!callerAuth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }

    const uid = callerAuth.uid;
    const email = callerAuth.token.email || '';

    // Verify org exists
    const orgDoc = await db.collection('organizations').doc(data.orgId).get();
    if (!orgDoc.exists) {
      throw new HttpsError('not-found', 'Organization not found.');
    }

    const userData = {
      uid,
      email,
      displayName: data.displayName || email.split('@')[0],
      orgId: data.orgId,
      role: data.role || 'member',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      lastLoginAt: admin.firestore.FieldValue.serverTimestamp(),
      isActive: true,
      apiKeys: [],
      preferences: {
        defaultModel: 'gpt-4o-mini',
        theme: 'dark',
        notificationsEnabled: true,
      },
    };

    await db.collection('users').doc(uid).set(userData);

    // Update org member count
    await db.collection('organizations').doc(data.orgId).update({
      memberCount: admin.firestore.FieldValue.increment(1),
    });

    logger.info(`User profile created for ${uid} in org ${data.orgId}`);

    return { success: true, uid };
  }
);

// ═══════════════════════════════════════════════════════════════════
// API Key Management
// ═══════════════════════════════════════════════════════════════════

interface CreateApiKeyInput {
  name: string;
}

export const createApiKey = onCall<CreateApiKeyInput>(
  {
    minInstances: 0,
    maxInstances: 50,
  },
  async (request) => {
    const { data, auth: callerAuth } = request;
    if (!callerAuth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }

    const { v4: uuidv4 } = await import('uuid');
    const keyId = uuidv4();
    const apiKey = `inf_${uuidv4().replace(/-/g, '')}${uuidv4().replace(/-/g, '')}`;

    const newKey = {
      keyId,
      keyPrefix: apiKey.substring(0, 8),
      name: data.name || 'Default Key',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      lastUsedAt: null,
      isRevoked: false,
    };

    await db.collection('users').doc(callerAuth.uid).update({
      apiKeys: admin.firestore.FieldValue.arrayUnion(newKey),
    });

    // Store full key hash in a separate collection for validation
    const crypto = await import('crypto');
    const keyHash = crypto.createHash('sha256').update(apiKey).digest('hex');
    await db.collection('apiKeys').doc(keyHash).set({
      keyId,
      userId: callerAuth.uid,
      orgId: (await db.collection('users').doc(callerAuth.uid).get()).data()?.orgId,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      isRevoked: false,
    });

    return {
      success: true,
      keyId,
      apiKey, // Full key returned only once at creation
      keyPrefix: newKey.keyPrefix,
    };
  }
);

// ═══════════════════════════════════════════════════════════════════
// Firestore Triggers
// ═══════════════════════════════════════════════════════════════════

/**
 * When a request is created, auto-increment the org's monthly request count.
 */
export const onRequestCreated = onDocumentCreated(
  'requests/{requestId}',
  async (event) => {
    const snap = event.data;
    if (!snap) return;

    const data = snap.data();
    await db.collection('organizations').doc(data.orgId).update({
      monthlyRequestCount: admin.firestore.FieldValue.increment(1),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Write analytics event
    await db.collection('analyticsEvents').add({
      orgId: data.orgId,
      eventType: 'request',
      properties: {
        requestId: event.params.requestId,
        userId: data.userId,
        model: data.selectedModel,
        routingStrategy: data.routingStrategy,
      },
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });
  }
);

/**
 * When a request is completed, update model performance stats.
 */
export const onRequestCompleted = onDocumentUpdated(
  'requests/{requestId}',
  async (event) => {
    const before = event.data?.before.data();
    const after = event.data?.after.data();

    if (!before || !after) return;
    if (before.status === after.status && after.status !== 'completed') return;
    if (after.status !== 'completed') return;

    const date = new Date();
    const period = date.toISOString().split('T')[0]; // YYYY-MM-DD

    const perfRef = db.collection('modelPerformance').doc(`${after.orgId}_${after.routedModel}_${period}`);
    const perfDoc = await perfRef.get();

    if (perfDoc.exists) {
      await perfRef.update({
        requestCount: admin.firestore.FieldValue.increment(1),
        totalTokens: admin.firestore.FieldValue.increment(after.totalTokens || 0),
        totalCost: admin.firestore.FieldValue.increment(after.totalCost || 0),
        successCount: admin.firestore.FieldValue.increment(1),
        avgLatencyMs: admin.firestore.FieldValue.increment(0), // Recalculated
      });
    } else {
      await perfRef.set({
        id: perfRef.id,
        orgId: after.orgId,
        modelId: after.routedModel,
        period,
        requestCount: 1,
        totalTokens: after.totalTokens || 0,
        totalCost: after.totalCost || 0,
        avgLatencyMs: after.latencyMs || 0,
        p95LatencyMs: after.latencyMs || 0,
        errorRate: 0,
        successCount: 1,
        failureCount: 0,
        avgInputTokens: after.inputTokens || 0,
        avgOutputTokens: after.outputTokens || 0,
      });
    }
  }
);

// ═══════════════════════════════════════════════════════════════════
// Scheduled Tasks
// ═══════════════════════════════════════════════════════════════════

/**
 * Daily cost report generation (runs at 2:00 AM UTC).
 */
export const generateDailyCostReports = onSchedule(
  {
    schedule: '0 2 * * *',
    timeZone: 'UTC',
    memory: '256MiB',
    maxInstances: 1,
  },
  async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const period = yesterday.toISOString().split('T')[0]; // YYYY-MM-DD

    logger.info(`Generating daily cost report for ${period}`);

    // Query all completed requests from yesterday
    const startOfDay = new Date(yesterday.setHours(0, 0, 0, 0)).toISOString();
    const endOfDay = new Date(yesterday.setHours(23, 59, 59, 999)).toISOString();

    const requestsSnap = await db.collection('requests')
      .where('status', '==', 'completed')
      .where('completedAt', '>=', startOfDay)
      .where('completedAt', '<=', endOfDay)
      .get();

    const orgCosts: Record<string, {
      totalRequests: number;
      totalTokens: number;
      totalCost: number;
      costByModel: Record<string, number>;
      costByTeam: Record<string, number>;
      tokensSaved: number;
      costSaved: number;
    }> = {};

    requestsSnap.forEach((doc) => {
      const data = doc.data();
      if (!orgCosts[data.orgId]) {
        orgCosts[data.orgId] = {
          totalRequests: 0,
          totalTokens: 0,
          totalCost: 0,
          costByModel: {},
          costByTeam: {},
          tokensSaved: 0,
          costSaved: 0,
        };
      }

      const org = orgCosts[data.orgId];
      org.totalRequests++;
      org.totalTokens += data.totalTokens || 0;
      org.totalCost += data.totalCost || 0;
      org.costByModel[data.routedModel] = (org.costByModel[data.routedModel] || 0) + (data.totalCost || 0);
      if (data.teamId) {
        org.costByTeam[data.teamId] = (org.costByTeam[data.teamId] || 0) + (data.totalCost || 0);
      }
      org.tokensSaved += data.tokensSaved || 0;
      org.costSaved += data.costSaved || 0;
    });

    // Write cost reports per org
    for (const [orgId, costs] of Object.entries(orgCosts)) {
      const savingsPercentage = costs.totalCost > 0
        ? (costs.costSaved / (costs.totalCost + costs.costSaved)) * 100
        : 0;

      await db.collection('costReports').add({
        orgId,
        period,
        totalRequests: costs.totalRequests,
        totalTokens: costs.totalTokens,
        totalCost: costs.totalCost,
        costByModel: costs.costByModel,
        costByTeam: costs.costByTeam,
        costByUser: {},
        costByProvider: {},
        tokensSaved: costs.tokensSaved,
        costSaved: costs.costSaved,
        savingsPercentage,
        projectedMonthlyCost: 0, // Calculated separately
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    logger.info(`Generated ${Object.keys(orgCosts).length} cost reports for ${period}`);
  }
);

/**
 * Monthly reset of request counters (runs at 3:00 AM UTC on the 1st).
 */
export const resetMonthlyCounters = onSchedule(
  {
    schedule: '0 3 1 * *',
    timeZone: 'UTC',
    memory: '256MiB',
    maxInstances: 1,
  },
  async () => {
    const orgsSnap = await db.collection('organizations').get();
    const batch = db.batch();

    orgsSnap.forEach((doc) => {
      batch.update(doc.ref, {
        monthlyRequestCount: 0,
        billingCycleStart: admin.firestore.FieldValue.serverTimestamp(),
      });
    });

    await batch.commit();
    logger.info(`Reset monthly counters for ${orgsSnap.size} organizations`);
  }
);