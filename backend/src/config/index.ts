/**
 * INFERRA — Application Configuration
 *
 * Central configuration for the INFERRA backend.
 */

export const CONFIG = {
  app: {
    name: 'INFERRA',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
  },

  gateway: {
    /** Max prompt length in characters */
    maxPromptLength: 100_000,
    /** Default max output tokens if not specified */
    defaultMaxTokens: 2048,
    /** Default temperature */
    defaultTemperature: 0.7,
    /** Maximum concurrent requests per user */
    maxConcurrentPerUser: 10,
    /** Rate limit: requests per minute per API key */
    rateLimitPerMinute: 60,
  },

  optimization: {
    /** Enable prompt compression */
    enabled: true,
    /** Maximum compression ratio before quality warning */
    maxCompressionRatio: 0.7,
  },

  governance: {
    /** Enable PII detection and redaction */
    piiDetection: true,
    /** Enable prompt injection scanning */
    injectionDetection: true,
    /** Enable content policy enforcement */
    contentPolicy: true,
    /** Auto-redact critical PII */
    autoRedactCriticalPII: true,
  },

  analytics: {
    /** Retention period for raw analytics events (days) */
    eventRetentionDays: 90,
    /** Retention period for aggregated cost reports (days) */
    reportRetentionDays: 365,
  },

  providers: {
    openai: {
      baseUrl: 'https://api.openai.com/v1',
      maxRetries: 3,
      timeoutMs: 60_000,
    },
    anthropic: {
      baseUrl: 'https://api.anthropic.com/v1',
      maxRetries: 3,
      timeoutMs: 60_000,
    },
    google: {
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      maxRetries: 3,
      timeoutMs: 60_000,
    },
    deepseek: {
      baseUrl: 'https://api.deepseek.com/v1',
      maxRetries: 3,
      timeoutMs: 60_000,
    },
  },
} as const;