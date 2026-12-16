import { notFound } from 'next/navigation';

// Tạm ẩn trang Nhật ký khỏi website; giao diện vẫn nằm ở features/changelog để bật lại khi cần.
export default function ChangelogPage() {
  notFound();
}
