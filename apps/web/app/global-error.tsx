'use client';

import { useEffect } from 'react';
import { ErrorScreen } from '../components/error-screen';
import './globals.css';

const themeInitScript = `(function(){try{var saved=localStorage.getItem('nextask-theme');var dark=saved?saved==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',dark);}catch(e){}})();`;

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        style={{ fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif" }}
      >
        <ErrorScreen
          variant="torn"
          label="500"
          title="Có gì đó rơi khỏi bảng"
          description="Trang gặp sự cố khi đang mở. Thử lại một lần; nếu vẫn lỗi, quay về trang chủ để tiếp tục với board của bạn."
          actions={
            <>
              <button type="button" onClick={() => retry()} className="btn btn-primary">
                Thử lại
              </button>
              <a href="/" className="btn btn-secondary">
                Về trang chủ
              </a>
            </>
          }
        />
      </body>
    </html>
  );
}
