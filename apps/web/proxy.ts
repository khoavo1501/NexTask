import { NextResponse, type NextRequest } from 'next/server';

const SESSION_COOKIE = 'nextask_session';

// Khách chưa đăng nhập thấy landing ở "/"; người đã có phiên được rewrite nội bộ
// sang danh sách board để URL vẫn là "/" như trước.
export function proxy(request: NextRequest) {
  if (!request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = '/boards';
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: '/',
};
