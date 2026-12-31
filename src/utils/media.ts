export function resolveImageUri(
  uri: string | null | undefined,
): string | null {
  const clean = uri?.trim();
  if (!clean) return null;
  if (/^(https?:\/\/|file:\/\/|content:\/\/|ph:\/\/)/i.test(clean)) {
    return clean;
  }
  if (clean.startsWith('/')) return `file://${clean}`;
  return null;
}
