import Link from 'next/link';
import { ErrorScreen } from '../components/error-screen';

export default function NotFound() {
  return (
    <ErrorScreen
      variant="dropped"
      label="404"
      title="Tờ note này không còn trên bảng"
      description="Trang bạn tìm không tồn tại hoặc đã được chuyển đi. Quay về trang chủ để tiếp tục với board của bạn."
      actions={
        <>
          <Link href="/" className="btn btn-primary">
            Về trang chủ
          </Link>
          <Link href="/templates" className="btn btn-secondary">
            Xem mẫu retro
          </Link>
        </>
      }
    />
  );
}
