import fs from 'node:fs';
import { networkInterfaces } from 'node:os';
import path from 'node:path';
import type { NextConfig } from 'next';

// Tự dò IP máy chủ hiện tại trong mạng LAN để thiết bị khác truy cập web qua IP
// ở chế độ dev mà không bị chặn tài nguyên dev/HMR, kể cả khi IP thay đổi.
function lanHostIps(): string[] {
  const hosts = new Set<string>();

  if (process.env.HOST_IP) hosts.add(process.env.HOST_IP.trim());
  try {
    const rootEnv = fs.readFileSync(path.resolve(process.cwd(), '../../.env'), 'utf8');
    const match = rootEnv.match(/^HOST_IP=(.+)$/m);
    const value = match?.[1]?.trim();
    if (value) hosts.add(value);
  } catch {
    // Không có .env (ví dụ trong Docker build) thì chỉ dùng IP dò từ card mạng.
  }

  for (const addresses of Object.values(networkInterfaces())) {
    for (const address of addresses ?? []) {
      if (address.family === 'IPv4' && !address.internal) hosts.add(address.address);
    }
  }

  return [...hosts].filter(Boolean);
}

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: path.resolve(process.cwd(), '../..'),
  poweredByHeader: false,
  reactStrictMode: true,
  allowedDevOrigins: lanHostIps(),
};

export default nextConfig;
