'use client';

import { useEffect } from 'react';
import { ErrorScreen } from '../components/error-screen';

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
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
  );
}
