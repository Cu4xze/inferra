/**
 * INFERRA — Input Validation Utilities
 *
 * Shared Zod schemas and validation helpers for API inputs.
 */

import { z } from 'zod';

// ── Common Schemas ────────────────────────────────────────────────

export const PromptInputSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required').max(100_000, 'Prompt exceeds maximum length'),
  systemPrompt: z.string().max(50_000, 'System prompt exceeds maximum length').optional().default(''),
  model: z.string().optional(),
  routingStrategy: z.enum(['cheapest', 'fastest', 'best-quality', 'cost-efficient', 'manual']).optional(),
  stream: z.boolean().optional().default(false),
  maxTokens: z.number().int().positive().max(65536).optional(),
  temperature: z.number().min(0).max(2).optional(),
  teamId: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const RoutingInputSchema = z.object({
  prompt: z.string().min(1),
  systemPrompt: z.string().optional().default(''),
  strategy: z.enum(['cheapest', 'fastest', 'best-quality', 'cost-efficient', 'manual']).optional().default('cost-efficient'),
  preferredModel: z.string().optional(),
});

export const GovernanceInputSchema = z.object({
  prompt: z.string().min(1),
  systemPrompt: z.string().optional().default(''),
});

export const OptimizationInputSchema = z.object({
  prompt: z.string().min(1),
  systemPrompt: z.string().optional().default(''),
  useCompression: z.boolean().optional().default(true),
  usePruning: z.boolean().optional().default(true),
  useSystemOptimization: z.boolean().optional().default(true),
});

export const CreateUserInputSchema = z.object({
  displayName: z.string().min(1).max(100),
  orgId: z.string().min(1),
  role: z.enum(['owner', 'admin', 'member', 'viewer']).optional().default('member'),
});

export const CreateOrganizationInputSchema = z.object({
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
});

export const CreateTeamInputSchema = z.object({
  orgId: z.string().min(1),
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional().default(''),
});

export const InviteUserInputSchema = z.object({
  orgId: z.string().min(1),
  email: z.string().email(),
  role: z.enum(['admin', 'member', 'viewer']).optional().default('member'),
  teamId: z.string().optional(),
});

export const CreateApiKeyInputSchema = z.object({
  name: z.string().min(1).max(100).optional().default('Default Key'),
});

// ── Validation Helper ─────────────────────────────────────────────

/**
 * Validate input data against a Zod schema.
 * Returns the parsed data or throws an error with formatted message.
 */
export function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const errors = result.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
    throw new Error(`Validation failed: ${errors}`);
  }
  return result.data;
}