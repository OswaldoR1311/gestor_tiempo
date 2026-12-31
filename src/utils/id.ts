export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback (non-crypto) for very old environments
  return 'id-' + Math.random().toString(16).slice(2) + '-' + Date.now().toString(16);
}
