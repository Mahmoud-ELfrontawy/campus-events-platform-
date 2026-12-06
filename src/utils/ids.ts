export function createId(prefix: string): string {
  const randomId = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${randomId}`;
}

export function createRequestId(existingIds: string[]): string {
  const year = new Date().getFullYear();
  const sequence = existingIds
    .map((id) => new RegExp(`^REQ-${year}-(\\d+)$`).exec(id)?.[1])
    .filter((value): value is string => Boolean(value))
    .map(Number)
    .reduce((largest, value) => Math.max(largest, value), 1000) + 1;
  return `REQ-${year}-${sequence}`;
}
