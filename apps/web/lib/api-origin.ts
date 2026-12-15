const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

function resolveApiBase(): string {
  const trimmed = configuredApiUrl.replace(/\/$/, '');
  if (typeof window === 'undefined') return trimmed;

  try {
    const configured = new URL(trimmed);
    if (configured.hostname === 'localhost' || configured.hostname === '127.0.0.1') {
      const port = configured.port || '4000';
      const path = configured.pathname.replace(/\/$/, '');
      return `${window.location.protocol}//${window.location.hostname}:${port}${path}`;
    }
  } catch {
    return trimmed;
  }

  return trimmed;
}

export const API_BASE_URL = resolveApiBase();
