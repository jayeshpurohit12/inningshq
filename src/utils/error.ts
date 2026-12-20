const FIELD_LABELS: Record<string, string> = {
  name: 'Name',
  phone: 'Phone number',
  code: 'Verification code',
  venue: 'Venue',
  overs: 'Overs',
  size: 'Squad size',
  format: 'Playoff format',
  ballType: 'Ball type',
  pointsPerWin: 'Points per win',
  time: 'Match time',
  video: 'YouTube link',
  players: 'Players',
  logo: 'Tournament logo',
  icon: 'Team crest',
  avatar: 'Profile photo',
  refreshToken: 'Session',
};

function humanizeField(field: string): string {
  const leaf = field.split('.').pop() ?? field;
  if (FIELD_LABELS[leaf]) return FIELD_LABELS[leaf];
  return leaf
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/^\w/, ch => ch.toUpperCase());
}

export class ApiError extends Error {
  status: number;
  issues?: Array<{ field: string; message: string }>;

  constructor(
    message: string,
    status: number,
    issues?: Array<{ field: string; message: string }>,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.issues = issues;
  }
}

export function getErrorMessage(
  err: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (err instanceof ApiError) {
    if (err.issues?.length) {
      const first = err.issues[0];
      return first.field
        ? `${humanizeField(first.field)}: ${first.message}`
        : first.message;
    }
    return err.message || fallback;
  }
  // Never expose raw JS runtime/parse errors directly to users.
  if (
    err instanceof TypeError ||
    err instanceof ReferenceError ||
    err instanceof SyntaxError
  ) {
    return fallback;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
