/**
 * INFERRA — Model Pricing & Capabilities Database
 *
 * Contains pricing data, capabilities, and routing metadata for all supported AI models.
 * Prices are per 1M tokens (input/output) and sourced from official provider pricing pages.
 * Updated: January 2025
 */

export interface ModelPricing {
  inputPer1M: number;   // USD per 1M input tokens
  outputPer1M: number;  // USD per 1M output tokens
  contextWindow: number; // Max context length in tokens
}

export interface ModelCapabilities {
  supportsVision: boolean;
  supportsFunctionCalling: boolean;
  supportsStreaming: boolean;
  supportsJsonMode: boolean;
  maxOutputTokens: number;
  knowledgeCutoff: string;
}

export interface ModelConfig {
  id: string;
  provider: 'openai' | 'anthropic' | 'google' | 'deepseek';
  displayName: string;
  pricing: ModelPricing;
  capabilities: ModelCapabilities;
  /** Relative speed rank (1 = fastest, higher = slower) */
  speedRank: number;
  /** Quality score 0-100 based on MMLU, HumanEval, and other benchmarks */
  qualityScore: number;
  /** Recommended use cases */
  bestFor: string[];
}

export const MODELS: Record<string, ModelConfig> = {
  // ── OpenAI ──────────────────────────────────────────────────────
  'gpt-4o': {
    id: 'gpt-4o',
    provider: 'openai',
    displayName: 'GPT-4o',
    pricing: { inputPer1M: 2.50, outputPer1M: 10.00, contextWindow: 128000 },
    capabilities: {
      supportsVision: true,
      supportsFunctionCalling: true,
      supportsStreaming: true,
      supportsJsonMode: true,
      maxOutputTokens: 16384,
      knowledgeCutoff: '2024-06',
    },
    speedRank: 4,
    qualityScore: 95,
    bestFor: ['general-purpose', 'coding', 'reasoning', 'complex-analysis', 'vision'],
  },
  'gpt-4o-mini': {
    id: 'gpt-4o-mini',
    provider: 'openai',
    displayName: 'GPT-4o Mini',
    pricing: { inputPer1M: 0.15, outputPer1M: 0.60, contextWindow: 128000 },
    capabilities: {
      supportsVision: true,
      supportsFunctionCalling: true,
      supportsStreaming: true,
      supportsJsonMode: true,
      maxOutputTokens: 16384,
      knowledgeCutoff: '2024-06',
    },
    speedRank: 2,
    qualityScore: 82,
    bestFor: ['chat', 'lightweight-tasks', 'classification', 'extraction', 'cost-sensitive'],
  },
  'o1-preview': {
    id: 'o1-preview',
    provider: 'openai',
    displayName: 'o1 Preview',
    pricing: { inputPer1M: 15.00, outputPer1M: 60.00, contextWindow: 128000 },
    capabilities: {
      supportsVision: true,
      supportsFunctionCalling: false,
      supportsStreaming: false,
      supportsJsonMode: false,
      maxOutputTokens: 32768,
      knowledgeCutoff: '2024-06',
    },
    speedRank: 10,
    qualityScore: 98,
    bestFor: ['deep-reasoning', 'math', 'scientific', 'complex-code-generation'],
  },
  'o1-mini': {
    id: 'o1-mini',
    provider: 'openai',
    displayName: 'o1 Mini',
    pricing: { inputPer1M: 3.00, outputPer1M: 12.00, contextWindow: 128000 },
    capabilities: {
      supportsVision: false,
      supportsFunctionCalling: false,
      supportsStreaming: false,
      supportsJsonMode: false,
      maxOutputTokens: 65536,
      knowledgeCutoff: '2024-06',
    },
    speedRank: 8,
    qualityScore: 90,
    bestFor: ['reasoning', 'coding', 'math', 'cost-effective-reasoning'],
  },
  'gpt-4-turbo': {
    id: 'gpt-4-turbo',
    provider: 'openai',
    displayName: 'GPT-4 Turbo',
    pricing: { inputPer1M: 10.00, outputPer1M: 30.00, contextWindow: 128000 },
    capabilities: {
      supportsVision: true,
      supportsFunctionCalling: true,
      supportsStreaming: true,
      supportsJsonMode: true,
      maxOutputTokens: 4096,
      knowledgeCutoff: '2023-12',
    },
    speedRank: 6,
    qualityScore: 92,
    bestFor: ['legacy-applications', 'fallback', 'consistent-outputs'],
  },
  'gpt-3.5-turbo': {
    id: 'gpt-3.5-turbo',
    provider: 'openai',
    displayName: 'GPT-3.5 Turbo',
    pricing: { inputPer1M: 0.50, outputPer1M: 1.50, contextWindow: 16385 },
    capabilities: {
      supportsVision: false,
      supportsFunctionCalling: true,
      supportsStreaming: true,
      supportsJsonMode: true,
      maxOutputTokens: 4096,
      knowledgeCutoff: '2022-01',
    },
    speedRank: 1,
    qualityScore: 65,
    bestFor: ['simple-tasks', 'classification', 'high-throughput', 'lowest-cost'],
  },

  // ── Anthropic ───────────────────────────────────────────────────
  'claude-3-opus': {
    id: 'claude-3-opus',
    provider: 'anthropic',
    displayName: 'Claude 3 Opus',
    pricing: { inputPer1M: 15.00, outputPer1M: 75.00, contextWindow: 200000 },
    capabilities: {
      supportsVision: true,
      supportsFunctionCalling: true,
      supportsStreaming: true,
      supportsJsonMode: true,
      maxOutputTokens: 4096,
      knowledgeCutoff: '2024-04',
    },
    speedRank: 9,
    qualityScore: 97,
    bestFor: ['research', 'analysis', 'long-document', 'complex-reasoning', 'creative-writing'],
  },
  'claude-3-sonnet': {
    id: 'claude-3-sonnet',
    provider: 'anthropic',
    displayName: 'Claude 3 Sonnet',
    pricing: { inputPer1M: 3.00, outputPer1M: 15.00, contextWindow: 200000 },
    capabilities: {
      supportsVision: true,
      supportsFunctionCalling: true,
      supportsStreaming: true,
      supportsJsonMode: true,
      maxOutputTokens: 4096,
      knowledgeCutoff: '2024-04',
    },
    speedRank: 5,
    qualityScore: 88,
    bestFor: ['balanced', 'customer-support', 'content-generation', 'data-extraction'],
  },
  'claude-3-haiku': {
    id: 'claude-3-haiku',
    provider: 'anthropic',
    displayName: 'Claude 3 Haiku',
    pricing: { inputPer1M: 0.25, outputPer1M: 1.25, contextWindow: 200000 },
    capabilities: {
      supportsVision: true,
      supportsFunctionCalling: true,
      supportsStreaming: true,
      supportsJsonMode: true,
      maxOutputTokens: 4096,
      knowledgeCutoff: '2024-04',
    },
    speedRank: 3,
    qualityScore: 75,
    bestFor: ['fast-chat', 'summarization', 'customer-ticketing', 'lightweight-tasks'],
  },
  'claude-3.5-sonnet': {
    id: 'claude-3.5-sonnet',
    provider: 'anthropic',
    displayName: 'Claude 3.5 Sonnet',
    pricing: { inputPer1M: 3.00, outputPer1M: 15.00, contextWindow: 200000 },
    capabilities: {
      supportsVision: true,
      supportsFunctionCalling: true,
      supportsStreaming: true,
      supportsJsonMode: true,
      maxOutputTokens: 8192,
      knowledgeCutoff: '2024-10',
    },
    speedRank: 4,
    qualityScore: 96,
    bestFor: ['coding', 'reasoning', 'agentic-tasks', 'vision', 'general-purpose'],
  },

  // ── Google Gemini ───────────────────────────────────────────────
  'gemini-2.0-flash': {
    id: 'gemini-2.0-flash',
    provider: 'google',
    displayName: 'Gemini 2.0 Flash',
    pricing: { inputPer1M: 0.10, outputPer1M: 0.40, contextWindow: 1048576 },
    capabilities: {
      supportsVision: true,
      supportsFunctionCalling: true,
      supportsStreaming: true,
      supportsJsonMode: true,
      maxOutputTokens: 8192,
      knowledgeCutoff: '2024-08',
    },
    speedRank: 1,
    qualityScore: 85,
    bestFor: ['high-throughput', 'vision', 'multimodal', 'cost-sensitive', 'large-context'],
  },
  'gemini-2.0-pro': {
    id: 'gemini-2.0-pro',
    provider: 'google',
    displayName: 'Gemini 2.0 Pro',
    pricing: { inputPer1M: 1.50, outputPer1M: 3.50, contextWindow: 1048576 },
    capabilities: {
      supportsVision: true,
      supportsFunctionCalling: true,
      supportsStreaming: true,
      supportsJsonMode: true,
      maxOutputTokens: 8192,
      knowledgeCutoff: '2024-08',
    },
    speedRank: 5,
    qualityScore: 93,
    bestFor: ['reasoning', 'coding', 'analysis', 'long-context', 'enterprise'],
  },
  'gemini-1.5-pro': {
    id: 'gemini-1.5-pro',
    provider: 'google',
    displayName: 'Gemini 1.5 Pro',
    pricing: { inputPer1M: 1.25, outputPer1M: 5.00, contextWindow: 1048576 },
    capabilities: {
      supportsVision: true,
      supportsFunctionCalling: true,
      supportsStreaming: true,
      supportsJsonMode: true,
      maxOutputTokens: 8192,
      knowledgeCutoff: '2024-04',
    },
    speedRank: 6,
    qualityScore: 90,
    bestFor: ['long-context', 'multimodal', 'video-analysis', 'audio-processing'],
  },
  'gemini-1.5-flash': {
    id: 'gemini-1.5-flash',
    provider: 'google',
    displayName: 'Gemini 1.5 Flash',
    pricing: { inputPer1M: 0.075, outputPer1M: 0.30, contextWindow: 1048576 },
    capabilities: {
      supportsVision: true,
      supportsFunctionCalling: true,
      supportsStreaming: true,
      supportsJsonMode: true,
      maxOutputTokens: 8192,
      knowledgeCutoff: '2024-04',
    },
    speedRank: 2,
    qualityScore: 70,
    bestFor: ['chat', 'classification', 'extraction', 'lowest-cost', 'large-context'],
  },

  // ── DeepSeek ────────────────────────────────────────────────────
  'deepseek-chat': {
    id: 'deepseek-chat',
    provider: 'deepseek',
    displayName: 'DeepSeek Chat (V3)',
    pricing: { inputPer1M: 0.27, outputPer1M: 1.10, contextWindow: 65536 },
    capabilities: {
      supportsVision: false,
      supportsFunctionCalling: true,
      supportsStreaming: true,
      supportsJsonMode: true,
      maxOutputTokens: 8192,
      knowledgeCutoff: '2024-07',
    },
    speedRank: 3,
    qualityScore: 80,
    bestFor: ['coding', 'general-purpose', 'cost-effective', 'reasoning'],
  },
  'deepseek-reasoner': {
    id: 'deepseek-reasoner',
    provider: 'deepseek',
    displayName: 'DeepSeek Reasoner (R1)',
    pricing: { inputPer1M: 0.55, outputPer1M: 2.19, contextWindow: 65536 },
    capabilities: {
      supportsVision: false,
      supportsFunctionCalling: false,
      supportsStreaming: true,
      supportsJsonMode: false,
      maxOutputTokens: 8192,
      knowledgeCutoff: '2024-07',
    },
    speedRank: 7,
    qualityScore: 90,
    bestFor: ['deep-reasoning', 'math', 'coding', 'scientific-analysis'],
  },
};

export function getModel(modelId: string): ModelConfig | undefined {
  return MODELS[modelId];
}

export function getModelsByProvider(provider: string): ModelConfig[] {
  return Object.values(MODELS).filter((m) => m.provider === provider);
}

export function calculateCost(
  modelId: string,
  inputTokens: number,
  outputTokens: number
): { inputCost: number; outputCost: number; totalCost: number } | null {
  const model = MODELS[modelId];
  if (!model) return null;

  const inputCost = (inputTokens / 1_000_000) * model.pricing.inputPer1M;
  const outputCost = (outputTokens / 1_000_000) * model.pricing.outputPer1M;

  return {
    inputCost: roundTo6(inputCost),
    outputCost: roundTo6(outputCost),
    totalCost: roundTo6(inputCost + outputCost),
  };
}

function roundTo6(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

/** Estimate token count from text (rough approximation: 4 chars ≈ 1 token) */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

/** Find the cheapest model that meets minimum quality threshold */
export function findCheapestModel(minQualityScore: number, options?: {
  excludeProviders?: string[];
  excludeModels?: string[];
  requireVision?: boolean;
}): ModelConfig | null {
  let candidates = Object.values(MODELS).filter((m) => m.qualityScore >= minQualityScore);

  if (options?.excludeProviders) {
    candidates = candidates.filter((m) => !options.excludeProviders!.includes(m.provider));
  }
  if (options?.excludeModels) {
    candidates = candidates.filter((m) => !options.excludeModels!.includes(m.id));
  }
  if (options?.requireVision) {
    candidates = candidates.filter((m) => m.capabilities.supportsVision);
  }

  if (candidates.length === 0) return null;

  // Sort by total cost (input + output) for a typical prompt
  candidates.sort((a, b) => (a.pricing.inputPer1M + a.pricing.outputPer1M) - (b.pricing.inputPer1M + b.pricing.outputPer1M));

  return candidates[0];
}