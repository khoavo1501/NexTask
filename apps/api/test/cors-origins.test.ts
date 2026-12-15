import { describe, expect, it } from 'vitest';
import { isOriginAllowed, parseCorsOrigins } from '../src/lib/cors-origins.js';

describe('isOriginAllowed', () => {
  it('khớp chính xác origin trong danh sách', () => {
    const allowed = ['http://localhost:3000'];
    expect(isOriginAllowed('http://localhost:3000', allowed)).toBe(true);
    expect(isOriginAllowed('http://localhost:3001', allowed)).toBe(false);
    expect(isOriginAllowed('http://evil.example', allowed)).toBe(false);
  });

  it('hỗ trợ mẫu host:* cho mọi cổng trên đúng host', () => {
    const allowed = ['http://172.26.67.210:*'];
    expect(isOriginAllowed('http://172.26.67.210:3000', allowed)).toBe(true);
    expect(isOriginAllowed('http://172.26.67.210:5173', allowed)).toBe(true);
    expect(isOriginAllowed('http://172.26.67.210', allowed)).toBe(false);
    expect(isOriginAllowed('http://172.26.67.210.evil.example:3000', allowed)).toBe(false);
    expect(isOriginAllowed('https://172.26.67.210:3000', allowed)).toBe(false);
  });

  it('từ chối khi không có Origin', () => {
    expect(isOriginAllowed(undefined, ['http://localhost:3000'])).toBe(false);
    expect(isOriginAllowed('', ['http://localhost:3000'])).toBe(false);
  });

  it('tự chấp nhận IP mạng riêng mọi cổng khi bật allowPrivateNetwork', () => {
    const allowed = ['http://localhost:3000'];
    const options = { allowPrivateNetwork: true };
    expect(isOriginAllowed('http://172.26.67.210:3000', allowed, options)).toBe(true);
    expect(isOriginAllowed('http://192.168.1.25:5173', allowed, options)).toBe(true);
    expect(isOriginAllowed('http://10.0.0.8:8080', allowed, options)).toBe(true);
    expect(isOriginAllowed('http://localhost:4173', allowed, options)).toBe(true);
    expect(isOriginAllowed('http://evil.example:3000', allowed, options)).toBe(false);
    expect(isOriginAllowed('https://172.26.67.210:3000', allowed, options)).toBe(false);
    expect(isOriginAllowed('http://172.26.67.210:3000', allowed)).toBe(false);
  });

  it('parse danh sách và giữ mặc định khi rỗng', () => {
    expect(parseCorsOrigins(' http://a.test:3000 , http://a.test:3000 , http://b.test:* ')).toEqual(
      ['http://a.test:3000', 'http://b.test:*'],
    );
    expect(parseCorsOrigins(' , ')).toEqual(['http://localhost:3000']);
  });
});
