/**
 * INFERRA — Intelligent Model Routing (Layer 6)
 *
 * Routes requests to the optimal model based on:
 * - Cost efficiency
 * - Speed requirements
 * - Quality requirements
 * - Task complexity analysis
 * - Provider availability/fallback
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';
import { logger } from 'firebase-functions/v2';
import {
  MODELS,
  ModelConfig,
  findCheapestModel,
  estimateTokens,
  calculateCost,
} from '../config/models';

const db = admin.firestore();

export interface RoutingDecision {
  modelId: string;
  provider: string;
  displayName: string;
  strategy: 'cheapest' | 'fastest' | 'best-quality' | 'cost-efficient' | 'manual' | 'fallback';
  reason: string;
  estimatedInputCost: number;
  estimatedOutputCost: number;
  estimatedTotalCost: number;
  estimatedLatencyMs: number;
  alternativeModels: Array<{
    modelId: string;
    provider: string;
    displayName: string;
    estimatedTotalCost: number;
    reason: string;
  }>;
}

/**
 * Analyze prompt complexity to determine routing requirements.
 */
function analyzePromptComplexity(prompt: string, systemPrompt: string): {
  requiresReasoning: boolean;
  requiresCoding: boolean;
  requiresVision: boolean;
  requiresCreative: boolean;
  requiresAnalysis: boolean;
  tokenCount: number;
  complexity: 'simple' | 'moderate' | 'complex' | 'very-complex';
} {
  const fullText = `${systemPrompt}\n${prompt}`.toLowerCase();
  const tokenCount = estimateTokens(fullText);

  const reasoningKeywords = ['explain', 'reason', 'why', 'how does', 'analyze', 'compare and contrast', 'deduce', 'inference', 'logic', 'proof'];
  const codingKeywords = ['code', 'function', 'program', 'debug', 'algorithm', 'api', 'implementation', 'typescript', 'javascript', 'python', 'sql', 'react', 'component'];
  const visionKeywords = ['image', 'picture', 'photo', 'diagram', 'chart', 'graph', 'visual', 'screenshot', 'figure'];
  const creativeKeywords = ['write', 'story', 'poem', 'creative', 'essay', 'content', 'marketing', 'blog', 'article'];
  const analysisKeywords = ['summarize', 'extract', 'classify', 'categorize', 'sentiment', 'translate', 'format', 'parse'];

  const countMatches = (text: string, keywords: string[]): number =>
    keywords.filter((kw) => text.includes(kw)).length;

  const requiresReasoning = countMatches(fullText, reasoningKeywords) >= 2;
  const requiresCoding = countMatches(fullText, codingKeywords) >= 1;
  const requiresVision = countMatches(fullText, visionKeywords) >= 1;
  const requiresCreative = countMatches(fullText, creativeKeywords) >= 2;
  const requiresAnalysis = countMatches(fullText, analysisKeywords) >= 1;

  // Determine overall complexity
  let complexity: 'simple' | 'moderate' | 'complex' | 'very-complex' = 'simple';
  const complexityFactors = [
    requiresReasoning,
    requiresCoding,
    requiresCreative,
    requiresAnalysis,
    tokenCount > 2000,
  ];
  const score = complexityFactors.filter(Boolean).length;

  if (score >= 4) complexity = 'very-complex';
  else if (score >= 2) complexity = 'complex';
  else if (score >= 1) complexity = 'moderate';

  return {
    requiresReasoning,
    requiresCoding,
    requiresVision,
    requiresCreative,
    requiresAnalysis,
    tokenCount,
    complexity,
  };
}

/**
 * Find the best model based on prompt analysis and routing strategy.
 */
export function routeRequest(
  prompt: string,
  systemPrompt: string,
  strategy: 'cheapest' | 'fastest' | 'best-quality' | 'cost-efficient' | 'manual',
  preferredModel?: string,
  orgSettings?: {
    allowedProviders?: string[];
    blockedModels?: string[];
  }
): RoutingDecision {
  const analysis = analyzePromptComplexity(prompt, systemPrompt);
  const alternatives: RoutingDecision['alternativeModels'] = [];

  // Filter available models based on org settings
  let availableModels = Object.values(MODELS);
  if (orgSettings?.allowedProviders && orgSettings.allowedProviders.length > 0) {
    availableModels = availableModels.filter((m) => orgSettings.allowedProviders!.includes(m.provider));
  }
  if (orgSettings?.blockedModels && orgSettings.blockedModels.length > 0) {
    availableModels = availableModels.filter((m) => !orgSettings.blockedModels!.includes(m.id));
  }

  if (availableModels.length === 0) {
    // Fallback to all models
    availableModels = Object.values(MODELS);
  }

  const excludeOptions: {
    excludeProviders?: string[];
    excludeModels?: string[];
    requireVision?: boolean;
  } = {};
  if (orgSettings?.blockedModels) excludeOptions.excludeModels = orgSettings.blockedModels;
  if (analysis.requiresVision) excludeOptions.requireVision = true;

  let selectedModel: ModelConfig | null = null;
  let reason = '';

  switch (strategy) {
    case 'cheapest': {
      // Find model with lowest total cost that meets min quality
      const minQuality = analysis.complexity === 'simple' ? 60
        : analysis.complexity === 'moderate' ? 70
        : analysis.complexity === 'complex' ? 80
        : 90;

      selectedModel = findCheapestModel(minQuality, excludeOptions);
      reason = selectedModel
        ? `Selected cheapest model meeting quality threshold of ${minQuality}/100 for ${analysis.complexity} complexity task`
        : 'No model meets criteria, using fallback';
      break;
    }

    case 'fastest': {
      // Find model with lowest speed rank (1 = fastest)
      const sorted = [...availableModels].sort((a, b) => a.speedRank - b.speedRank);
      selectedModel = sorted[0];
      reason = `Selected fastest available model with speed rank ${selectedModel.speedRank}`;
      break;
    }

    case 'best-quality': {
      // Find model with highest quality score
      const sorted = [...availableModels].sort((a, b) => b.qualityScore - a.qualityScore);
      selectedModel = sorted[0];
      reason = `Selected highest quality model with score ${selectedModel.qualityScore}/100`;
      break;
    }

    case 'cost-efficient': {
      // Balance cost and quality based on task complexity
      const minQuality = analysis.complexity === 'simple' ? 65
        : analysis.complexity === 'moderate' ? 75
        : analysis.complexity === 'complex' ? 85
        : 95;

      // Cost-efficient: find models above quality threshold, pick cheapest
      const candidates = availableModels.filter((m) => m.qualityScore >= minQuality);

      if (analysis.requiresVision) {
        const visionCandidates = candidates.filter((m) => m.capabilities.supportsVision);
        if (visionCandidates.length > 0) {
          visionCandidates.sort((a, b) => (a.pricing.inputPer1M + a.pricing.outputPer1M) - (b.pricing.inputPer1M + b.pricing.outputPer1M));
          selectedModel = visionCandidates[0];
        }
      }

      if (!selectedModel && candidates.length > 0) {
        // Score: quality per dollar
        candidates.sort((a, b) => {
          const aValue = a.qualityScore / (a.pricing.inputPer1M + a.pricing.outputPer1M + 0.01);
          const bValue = b.qualityScore / (b.pricing.inputPer1M + b.pricing.outputPer1M + 0.01);
          return bValue - aValue;
        });
        selectedModel = candidates[0];
      }

      if (!selectedModel) {
        selectedModel = findCheapestModel(60, excludeOptions);
      }

      reason = selectedModel
        ? `Cost-efficient routing: best quality-per-dollar with min quality ${minQuality} for ${analysis.complexity} task`
        : 'Fallback routing selected';
      break;
    }

    case 'manual': {
      if (preferredModel && MODELS[preferredModel]) {
        selectedModel = MODELS[preferredModel];
        reason = `Manual model selection: ${preferredModel}`;
      } else {
        selectedModel = findCheapestModel(60);
        reason = 'Preferred model not found, falling back to cheapest';
      }
      break;
    }
  }

  if (!selectedModel) {
    // Ultimate fallback
    selectedModel = MODELS['gpt-4o-mini'] || MODELS['gemini-2.0-flash'] || availableModels[0];
    reason = 'Fallback: default model selected';
  }

  // Build cost estimates
  const estInputTokens = analysis.tokenCount;
  const estOutputTokens = Math.min(
    Math.ceil(estInputTokens * 0.3) + 200,
    selectedModel.capabilities.maxOutputTokens
  );
  const cost = calculateCost(selectedModel.id, estInputTokens, estOutputTokens);

  // Build alternatives list (top 3 alternatives)
  const altModels = availableModels
    .filter((m) => m.id !== selectedModel!.id)
    .slice(0, 3)
    .map((m) => {
      const altCost = calculateCost(m.id, estInputTokens, estOutputTokens);
      return {
        modelId: m.id,
        provider: m.provider,
        displayName: m.displayName,
        estimatedTotalCost: altCost?.totalCost || 0,
        reason: `Quality: ${m.qualityScore}/100, Speed rank: ${m.speedRank}`,
      };
    });

  return {
    modelId: selectedModel.id,
    provider: selectedModel.provider,
    displayName: selectedModel.displayName,
    strategy,
    reason,
    estimatedInputCost: cost?.inputCost || 0,
    estimatedOutputCost: cost?.outputCost || 0,
    estimatedTotalCost: cost?.totalCost || 0,
    estimatedLatencyMs: selectedModel.speedRank * 100 + estOutputTokens * 0.01,
    alternativeModels: altModels,
  };
}

/**
 * Cloud Function: Analyze a prompt and return routing recommendations.
 */
export const analyzeRouting = onCall<{
  prompt: string;
  systemPrompt?: string;
  strategy?: 'cheapest' | 'fastest' | 'best-quality' | 'cost-efficient' | 'manual';
  preferredModel?: string;
}>(
  {
    minInstances: 0,
    maxInstances: 50,
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }

    const { prompt, systemPrompt = '', strategy = 'cost-efficient', preferredModel } = request.data;
    if (!prompt) {
      throw new HttpsError('invalid-argument', 'Prompt is required.');
    }

    // Get org settings for filtering
    const userDoc = await db.collection('users').doc(request.auth.uid).get();
    let orgSettings;
    if (userDoc.exists) {
      const userData = userDoc.data()!;
      const orgDoc = await db.collection('organizations').doc(userData.orgId).get();
      if (orgDoc.exists) {
        orgSettings = orgDoc.data()?.settings;
      }
    }

    const decision = routeRequest(prompt, systemPrompt, strategy, preferredModel, orgSettings);

    // Log routing analytics
    logger.info(`Routing analysis: ${decision.modelId} via ${decision.strategy} for user ${request.auth.uid}`);

    return {
      success: true,
      ...decision,
    };
  }
);