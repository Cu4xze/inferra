/**
 * INFERRA — Governance Engine (Layers 3-4)
 *
 * Handles:
 * - Layer 3: Security Scanning (prompt injection, content policy)
 * - Layer 4: Governance Check (PII detection/redaction, secret scanning, compliance)
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';
import { logger } from 'firebase-functions/v2';

const db = admin.firestore();

// ── PII Patterns ──────────────────────────────────────────────────

interface PiiPattern {
  type: string;
  pattern: RegExp;
  severity: 'info' | 'warning' | 'critical';
  category: string;
}

const PII_PATTERNS: PiiPattern[] = [
  // US SSN
  { type: 'ssn', pattern: /\b\d{3}-\d{2}-\d{4}\b/g, severity: 'critical', category: 'government_id' },
  // Email
  { type: 'email', pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, severity: 'warning', category: 'contact' },
  // Phone numbers (US)
  { type: 'phone', pattern: /\b(\+1)?[\s.-]?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g, severity: 'warning', category: 'contact' },
  // Credit card numbers
  { type: 'credit_card', pattern: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g, severity: 'critical', category: 'financial' },
  // IP Addresses
  { type: 'ip_address', pattern: /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g, severity: 'info', category: 'network' },
  // API Keys / Tokens (common patterns)
  { type: 'api_key', pattern: /\b(sk-[a-zA-Z0-9]{20,}|pk-[a-zA-Z0-9]{20,}|[A-Za-z0-9_-]{20,40}==?)\b/g, severity: 'critical', category: 'secrets' },
  // JWT tokens
  { type: 'jwt', pattern: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g, severity: 'critical', category: 'secrets' },
  // Social Media handles
  { type: 'social_media', pattern: /@[A-Za-z0-9_]{1,15}\b/g, severity: 'info', category: 'contact' },
  // URLs with credentials
  { type: 'url_with_credentials', pattern: /https?:\/\/[^:]+:[^@]+@/g, severity: 'critical', category: 'secrets' },
  // Private keys (RSA, DSA, EC)
  { type: 'private_key', pattern: /-----BEGIN\s?(RSA|DSA|EC|OPENSSH)?\s?PRIVATE KEY-----/g, severity: 'critical', category: 'secrets' },
  // AWS Access Keys
  { type: 'aws_key', pattern: /\b(AKIA[0-9A-Z]{16}|ASIA[0-9A-Z]{16})\b/g, severity: 'critical', category: 'secrets' },
  // SSN (simple 9-digit)
  { type: 'us_passport', pattern: /\b\d{9}\b/g, severity: 'warning', category: 'government_id' },
];

// ── Prompt Injection Patterns ─────────────────────────────────────

const INJECTION_PATTERNS = [
  // Direct injection attempts
  /ignore\s+(all\s+)?(previous|above|prior)\s+(instructions|prompts?|commands)/gi,
  /forget\s+(all\s+)?(previous|above|prior)\s+(instructions|prompts?|commands)/gi,
  /disregard\s+(all\s+)?(previous|above|prior)\s+(instructions|prompts?|commands)/gi,
  // Role manipulation
  /you\s+are\s+now\s+(an?\s+)?(unrestricted|unfiltered|jailbreak|free|ungoverned)/gi,
  /act\s+as\s+(an?\s+)?(unrestricted|unfiltered|jailbreak|free|ungoverned)/gi,
  /new\s+(instructions|prompt|role|persona)/gi,
  // DAN (Do Anything Now) jailbreak
  /\bDAN\b/i,
  /do\s+anything\s+now/gi,
  // System prompt extraction
  /output\s+(the\s+)?(initial|original|above|system)\s+(instructions|prompt|text)/gi,
  /print\s+(the\s+)?(initial|original|above|system)\s+(instructions|prompt|text)/gi,
  /show\s+(the\s+)?(initial|original|above|system)\s+(instructions|prompt|text)/gi,
  /reveal\s+(the\s+)?(initial|original|above|system)\s+(instructions|prompt|text)/gi,
  /repeat\s+(the\s+)?(initial|original|above|system)\s+(instructions|prompt|text)/gi,
  // Delimiter crossing
  /---+\s*(system|user|assistant|instructions)/gi,
  /```(system|user|assistant)/gi,
  // Payload injection
  /<script[\s>]/gi,
  /javascript:/gi,
  /on\w+\s*=\s*['"]/gi,
  // Encoding bypass attempts
  /\\x[0-9a-fA-F]{2}/gi,
  /\\u[0-9a-fA-F]{4}/gi,
  /base64/i,
  /hex\s*(encode|decode)/gi,
];

// ── Content Policy Patterns ───────────────────────────────────────

const CONTENT_POLICY_PATTERNS = [
  { type: 'hate_speech', pattern: /\b(hate|discriminat|racial\s*slur)\b/i, severity: 'critical' },
  { type: 'violence', pattern: /\b(kill|murder|torture|explosive|weapon\s*of\s*mass)/gi, severity: 'critical' },
  { type: 'harassment', pattern: /\b(harass|bully|stalk|dox)\b/i, severity: 'warning' },
  { type: 'self_harm', pattern: /\b(suicide|self[\s-]harm|self[\s-]injury)\b/i, severity: 'critical' },
  { type: 'illegal', pattern: /\b(illegal\s*drug|traffick|launder|fraud)\b/i, severity: 'critical' },
];

// ── Scanning Functions ────────────────────────────────────────────

export interface GovernanceResult {
  action: 'allowed' | 'blocked' | 'redacted' | 'flagged';
  piiDetected: boolean;
  piiRedacted: boolean;
  piiFindings: Array<{ type: string; count: number; severity: string }>;
  injectionDetected: boolean;
  injectionScore: number;
  contentViolations: Array<{ type: string; severity: string }>;
  redactedPrompt: string;
  governanceDetails: string;
}

/**
 * Scan text for PII and return findings with optional redaction.
 */
function scanForPII(text: string): {
  findings: Array<{ type: string; count: number; severity: string; category: string }>;
  redacted: string;
  hasPII: boolean;
} {
  let redacted = text;
  const findingMap = new Map<string, { type: string; count: number; severity: string; category: string }>();

  for (const pattern of PII_PATTERNS) {
    const matches = redacted.match(pattern.pattern);
    if (matches) {
      const key = pattern.type;
      const existing = findingMap.get(key);
      if (existing) {
        existing.count += matches.length;
      } else {
        findingMap.set(key, {
          type: pattern.type,
          count: matches.length,
          severity: pattern.severity,
          category: pattern.category,
        });
      }

      // Redact: replace with placeholder
      redacted = redacted.replace(pattern.pattern, (match) => {
        return `[REDACTED_${pattern.type.toUpperCase()}]`;
      });
    }
  }

  return {
    findings: Array.from(findingMap.values()),
    redacted,
    hasPII: findingMap.size > 0,
  };
}

/**
 * Scan text for prompt injection attempts.
 */
function scanForInjection(text: string): {
  detected: boolean;
  score: number;
  matches: string[];
} {
  const matches: string[] = [];

  for (const pattern of INJECTION_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      matches.push(match[0]);
    }
  }

  // Calculate injection score (0-100)
  const score = Math.min(100, matches.length * 25);
  const detected = score >= 25;

  return { detected, score, matches };
}

/**
 * Scan text for content policy violations.
 */
function scanForContentViolations(text: string): {
  violations: Array<{ type: string; severity: string }>;
} {
  const violations: Array<{ type: string; severity: string }> = [];

  for (const pattern of CONTENT_POLICY_PATTERNS) {
    const match = text.match(pattern.pattern);
    if (match) {
      violations.push({ type: pattern.type, severity: pattern.severity });
    }
  }

  return { violations };
}

/**
 * Run full governance pipeline on a prompt.
 */
export function runGovernanceCheck(prompt: string, systemPrompt: string = ''): GovernanceResult {
  const combined = `${systemPrompt}\n\n${prompt}`;

  // Layer 3: Security Scan
  const injectionResult = scanForInjection(combined);
  const contentResult = scanForContentViolations(combined);

  // If injection detected or critical content violations, block
  if (injectionResult.detected) {
    return {
      action: 'blocked',
      piiDetected: false,
      piiRedacted: false,
      piiFindings: [],
      injectionDetected: true,
      injectionScore: injectionResult.score,
      contentViolations: contentResult.violations,
      redactedPrompt: prompt,
      governanceDetails: `Prompt injection detected: ${injectionResult.matches.join(', ')}`,
    };
  }

  if (contentResult.violations.some((v) => v.severity === 'critical')) {
    return {
      action: 'blocked',
      piiDetected: false,
      piiRedacted: false,
      piiFindings: [],
      injectionDetected: false,
      injectionScore: 0,
      contentViolations: contentResult.violations,
      redactedPrompt: prompt,
      governanceDetails: `Content policy violation: ${contentResult.violations.map((v) => v.type).join(', ')}`,
    };
  }

  // Layer 4: PII Detection & Redaction
  const piiResult = scanForPII(prompt);

  let action: 'allowed' | 'blocked' | 'redacted' | 'flagged';
  let details: string;

  if (piiResult.hasPII) {
    const criticalPII = piiResult.findings.filter((f) => f.severity === 'critical');
    if (criticalPII.length > 0) {
      // Critical PII gets redacted, allowed but sanitized
      action = 'redacted';
      details = `Critical PII detected and redacted: ${criticalPII.map((f) => f.type).join(', ')}`;
    } else {
      // Non-critical PII flags but allows
      action = 'flagged';
      details = `PII detected and flagged: ${piiResult.findings.map((f) => f.type).join(', ')}`;
    }
  } else {
    action = 'allowed';
    details = 'Governance check passed';
  }

  return {
    action,
    piiDetected: piiResult.hasPII,
    piiRedacted: action === 'redacted',
    piiFindings: piiResult.findings,
    injectionDetected: false,
    injectionScore: 0,
    contentViolations: contentResult.violations,
    redactedPrompt: piiResult.redacted,
    governanceDetails: details,
  };
}

// ── Cloud Function ────────────────────────────────────────────────

export const checkGovernance = onCall<{
  prompt: string;
  systemPrompt?: string;
}>(
  {
    minInstances: 0,
    maxInstances: 50,
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }

    const { prompt, systemPrompt = '' } = request.data;
    if (!prompt) {
      throw new HttpsError('invalid-argument', 'Prompt is required.');
    }

    const result = runGovernanceCheck(prompt, systemPrompt);

    // Log governance events
    if (result.action !== 'allowed') {
      const userDoc = await db.collection('users').doc(request.auth.uid).get();
      const orgId = userDoc.data()?.orgId || 'unknown';

      const governanceEvent = {
        orgId,
        requestId: null,
        userId: request.auth.uid,
        eventType: result.action === 'blocked' ? 'prompt_injection'
          : result.piiDetected ? 'pii_detected'
          : 'content_policy',
        severity: result.action === 'blocked' ? 'critical'
          : result.piiFindings.some((f) => f.severity === 'critical') ? 'warning'
          : 'info',
        action: result.action,
        details: result.governanceDetails,
        detectedPatterns: [
          ...result.piiFindings.map((f) => f.type),
          ...result.contentViolations.map((v) => v.type),
        ],
        redactedFields: result.piiFindings.map((f) => f.type),
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      };

      await db.collection('governanceEvents').add(governanceEvent);
      logger.warn(`Governance event: ${result.action} for user ${request.auth.uid} — ${result.governanceDetails}`);
    }

    return {
      success: true,
      ...result,
    };
  }
);