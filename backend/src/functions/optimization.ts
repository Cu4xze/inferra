/**
 * INFERRA — Prompt Optimization Engine (Layer 5)
 *
 * Performs prompt compression, rewriting, and system prompt optimization
 * to reduce token usage while maintaining output quality.
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';
import { logger } from 'firebase-functions/v2';
import { estimateTokens } from '../config/models';

const db = admin.firestore();

// ── Compression Rules ─────────────────────────────────────────────

interface CompressionRule {
  pattern: RegExp;
  replacement: string;
  description: string;
  preservesQuality: boolean;
}

const COMPRESSION_RULES: CompressionRule[] = [
  {
    pattern: /\b(please|kindly|would you be able to|I would like you to)\b/gi,
    replacement: '',
    description: 'Remove polite but unnecessary phrasing',
    preservesQuality: true,
  },
  {
    pattern: /\b(could you|can you|I need you to|I want you to)\b/gi,
    replacement: '',
    description: 'Remove indirect request phrasing',
    preservesQuality: true,
  },
  {
    pattern: /\b(essentially|basically|actually|literally|honestly|simply|just)\b/gi,
    replacement: '',
    description: 'Remove filler adverbs',
    preservesQuality: true,
  },
  {
    pattern: /\b(in order to|for the purpose of|with the intention of)\b/gi,
    replacement: 'to',
    description: 'Replace verbose purpose phrases',
    preservesQuality: true,
  },
  {
    pattern: /\b(a majority of|a large number of|a significant portion of|the vast majority of)\b/gi,
    replacement: 'most',
    description: 'Replace verbose quantifiers',
    preservesQuality: true,
  },
  {
    pattern: /\b(in the event that|under the circumstances that|in the case that|if and when)\b/gi,
    replacement: 'if',
    description: 'Replace verbose conditionals',
    preservesQuality: true,
  },
  {
    pattern: /\b(at this point in time|at the present time|currently|at this juncture)\b/gi,
    replacement: 'now',
    description: 'Replace verbose time references',
    preservesQuality: true,
  },
  {
    pattern: /\b(due to the fact that|owing to the fact that|on account of the fact that)\b/gi,
    replacement: 'because',
    description: 'Replace verbose causal phrases',
    preservesQuality: true,
  },
  {
    pattern: /\b(in spite of the fact that|despite the fact that|regardless of the fact that)\b/gi,
    replacement: 'although',
    description: 'Replace verbose concessive phrases',
    preservesQuality: true,
  },
  {
    pattern: /\b(not\s+many|not\s+much)\b/gi,
    replacement: 'few',
    description: 'Simplify negative quantifiers',
    preservesQuality: true,
  },
  {
    pattern: /\b(as\s+a\s+means\s+of|as\s+a\s+way\s+to)\b/gi,
    replacement: 'to',
    description: 'Simplify purpose phrases',
    preservesQuality: true,
  },
  // Remove redundant whitespace
  {
    pattern: /\s{2,}/g,
    replacement: ' ',
    description: 'Collapse multiple spaces',
    preservesQuality: true,
  },
];

// ── Optimization Strategies ───────────────────────────────────────

export interface OptimizationResult {
  originalPrompt: string;
  optimizedPrompt: string;
  originalTokens: number;
  optimizedTokens: number;
  tokensSaved: number;
  compressionRatio: number;
  optimizationType: 'compression' | 'rewriting' | 'context-pruning' | 'system-prompt-optimization';
  rulesApplied: string[];
  qualityPreserved: boolean;
}

/**
 * Apply compression rules to reduce prompt token count.
 */
function applyCompression(prompt: string): { compressed: string; rulesApplied: string[] } {
  let compressed = prompt;
  const rulesApplied: string[] = [];

  for (const rule of COMPRESSION_RULES) {
    if (rule.pattern.test(compressed)) {
      compressed = compressed.replace(rule.pattern, rule.replacement);
      rulesApplied.push(rule.description);
    }
  }

  // Clean up extra whitespace caused by removals
  compressed = compressed.replace(/\s{2,}/g, ' ').trim();

  return { compressed, rulesApplied };
}

/**
 * Prune redundant context from prompts (remove repeated instructions, etc.).
 */
function pruneContext(prompt: string): { pruned: string; rulesApplied: string[] } {
  let pruned = prompt;
  const rulesApplied: string[] = [];

  // Remove duplicate sentences
  const sentences = pruned.split(/(?<=[.!?])\s+/);
  const seen = new Set<string>();
  const uniqueSentences: string[] = [];

  for (const sentence of sentences) {
    const normalized = sentence.toLowerCase().trim();
    if (!seen.has(normalized) || normalized.length < 20) {
      seen.add(normalized);
      uniqueSentences.push(sentence);
    } else {
      rulesApplied.push('Removed duplicate sentence');
    }
  }
  pruned = uniqueSentences.join(' ');

  // Remove excessive bullet/numbered lists markers
  pruned = pruned.replace(/((\d+\.\s+)+)/g, (match) => {
    rulesApplied.push('Simplified list formatting');
    return match.split(/\d+\.\s+/).filter(Boolean).join(', ');
  });

  return { pruned, rulesApplied };
}

/**
 * Optimize system prompt by removing redundant instructions.
 */
function optimizeSystemPrompt(systemPrompt: string): {
  optimizedPrompt: string;
  rulesApplied: string[];
  tokensSaved: number;
} {
  let optimized = systemPrompt;
  const rulesApplied: string[] = [];

  // Remove common redundant system prompt patterns
  const redundantPatterns = [
    /\b(you are an?|you are a|act as an?|act as a)\s+AI\s+(assistant|model|chatbot)/gi,
    /\byou are an?\s+AI\s+(assistant\s+)?(designed|created|built)\s+to/gi,
    /\b(as an?\s+)?AI\s+(language\s+)?model\s*(,)?\s*(i|I)/gi,
    /\byou should\s+(always|never)\s+/gi,
    /\bit is (important|crucial|essential)\s+(that\s+)?you/gi,
  ];

  for (const pattern of redundantPatterns) {
    if (pattern.test(optimized)) {
      optimized = optimized.replace(pattern, '');
      rulesApplied.push('Removed redundant role/behavior description');
    }
  }

  // Clean up whitespace
  optimized = optimized.replace(/\s{2,}/g, ' ').trim();

  const originalTokens = estimateTokens(systemPrompt);
  const optimizedTokens = estimateTokens(optimized);

  return {
    optimizedPrompt: optimized,
    rulesApplied,
    tokensSaved: originalTokens - optimizedTokens,
  };
}

/**
 * Full prompt optimization pipeline.
 */
export function optimizePrompt(
  prompt: string,
  systemPrompt: string = '',
  options: {
    useCompression?: boolean;
    usePruning?: boolean;
    useSystemOptimization?: boolean;
  } = {}
): OptimizationResult {
  const {
    useCompression = true,
    usePruning = true,
    useSystemOptimization = true,
  } = options;

  const originalTokens = estimateTokens(prompt);
  let optimized = prompt;
  let systemOpt = systemPrompt;
  const allRules: string[] = [];
  let optimizationType: OptimizationResult['optimizationType'] = 'compression';

  // Apply compression
  if (useCompression) {
    const { compressed, rulesApplied } = applyCompression(optimized);
    optimized = compressed;
    allRules.push(...rulesApplied);
  }

  // Apply context pruning
  if (usePruning) {
    const { pruned, rulesApplied } = pruneContext(optimized);
    optimized = pruned;
    allRules.push(...rulesApplied);
    if (rulesApplied.length > 0) {
      optimizationType = 'context-pruning';
    }
  }

  // Apply system prompt optimization
  if (useSystemOptimization && systemOpt) {
    const result = optimizeSystemPrompt(systemOpt);
    systemOpt = result.optimizedPrompt;
    allRules.push(...result.rulesApplied);
    if (result.rulesApplied.length > 0 && optimizationType === 'compression') {
      optimizationType = 'system-prompt-optimization';
    }
  }

  const optimizedTokens = estimateTokens(optimized);
  const tokensSaved = originalTokens - optimizedTokens;
  const compressionRatio = originalTokens > 0
    ? Math.round(((originalTokens - optimizedTokens) / originalTokens) * 100)
    : 0;

  return {
    originalPrompt: prompt,
    optimizedPrompt: optimized,
    originalTokens,
    optimizedTokens,
    tokensSaved: Math.max(0, tokensSaved),
    compressionRatio: Math.max(0, compressionRatio),
    optimizationType,
    rulesApplied: allRules,
    qualityPreserved: compressionRatio < 70, // If more than 70% compressed, quality may suffer
  };
}

// ── Cloud Functions ───────────────────────────────────────────────

export const optimizePromptHandler = onCall<{
  prompt: string;
  systemPrompt?: string;
  useCompression?: boolean;
  usePruning?: boolean;
  useSystemOptimization?: boolean;
}>(
  {
    minInstances: 0,
    maxInstances: 50,
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }

    const { prompt, systemPrompt = '', ...options } = request.data;
    if (!prompt) {
      throw new HttpsError('invalid-argument', 'Prompt is required.');
    }

    const startTime = Date.now();
    const result = optimizePrompt(prompt, systemPrompt, options);

    // Log optimization for analytics
    const userDoc = await db.collection('users').doc(request.auth.uid).get();
    const orgId = userDoc.data()?.orgId || 'unknown';

    logger.info(
      `Prompt optimized: ${result.originalTokens} → ${result.optimizedTokens} tokens ` +
      `(${result.compressionRatio}% reduction) for user ${request.auth.uid}`
    );

    return {
      success: true,
      processingTimeMs: Date.now() - startTime,
      ...result,
    };
  }
);