const TECHNICAL_PATTERNS = [
  /\bnot found\b/i,
  /^(http|server|validation|internal server) error$/i,
  /\b(endpoint|access token|idempotency-key|charge quote|since this quote was made|unauthorized|unauthenticated)\b/i,
];

export function isTechnicalMessage(message: string): boolean {
  return TECHNICAL_PATTERNS.some((pattern) => pattern.test(message));
}
