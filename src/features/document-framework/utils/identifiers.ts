const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isInternalIdentifier(value: unknown): boolean {
  return typeof value === 'string' && UUID_PATTERN.test(value.trim());
}

export function assertBusinessIdentifierPolicy(
  values: Record<string, unknown>,
  scope: string
): void {
  const invalidKeys = Object.entries(values)
    .filter(([, value]) => isInternalIdentifier(value))
    .map(([key]) => key);

  if (invalidKeys.length > 0) {
    throw new Error(`${scope} cannot expose internal identifiers: ${invalidKeys.join(', ')}`);
  }
}

export function displayValue(value: unknown, fallback = 'N/A'): string {
  if (value === null || value === undefined || value === '') {
    return fallback;
  }

  return isInternalIdentifier(value) ? fallback : String(value);
}
