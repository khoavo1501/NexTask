export function parseCorsOrigins(value: string): string[] {
  const origins = [
    ...new Set(
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),
  ];

  return origins.length > 0 ? origins : ['http://localhost:3000'];
}

export interface OriginAllowOptions {
  /** Dev: tự chấp nhận http://<IP mạng riêng|localhost>:<cổng> để đổi IP LAN không cần sửa cấu hình. */
  allowPrivateNetwork?: boolean;
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  if (hostname === 'localhost' || hostname === '127.0.0.1') return true;
  const octets = hostname.split('.');
  if (octets.length !== 4) return false;
  if (!octets.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= 255)) return false;
  const first = Number(octets[0]);
  const second = Number(octets[1]);
  if (first === 10) return true;
  if (first === 172 && second >= 16 && second <= 31) return true;
  if (first === 192 && second === 168) return true;
  return false;
}

/**
 * Origin được phép nếu khớp chính xác, khớp mẫu `<scheme>://<host>:*`
 * (mọi cổng trên đúng host đó), hoặc (khi bật `allowPrivateNetwork`) là
 * http trên localhost / IP mạng riêng bất kỳ cổng nào.
 */
export function isOriginAllowed(
  origin: string | undefined,
  allowedOrigins: string[],
  options: OriginAllowOptions = {},
): boolean {
  if (!origin) return false;
  const listed = allowedOrigins.some((allowed) => {
    if (allowed === origin) return true;
    if (!allowed.endsWith(':*')) return false;
    const prefix = allowed.slice(0, -1);
    if (!origin.startsWith(prefix)) return false;
    return /^\d{1,5}$/.test(origin.slice(prefix.length));
  });
  if (listed) return true;
  if (!options.allowPrivateNetwork) return false;
  try {
    const parsed = new URL(origin);
    return parsed.protocol === 'http:' && isPrivateOrLoopbackHost(parsed.hostname);
  } catch {
    return false;
  }
}

/** Callback dùng chung cho `cors` (Express) và Socket.IO. */
export function createCorsOriginMatcher(
  allowedOrigins: string[],
  options: OriginAllowOptions = {},
): (origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) => void {
  return (origin, callback) => {
    if (!origin || isOriginAllowed(origin, allowedOrigins, options)) {
      callback(null, true);
      return;
    }
    callback(null, false);
  };
}
