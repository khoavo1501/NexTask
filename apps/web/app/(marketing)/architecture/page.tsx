import { notFound } from 'next/navigation';

// Tạm ẩn trang Kiến trúc khỏi website; giao diện vẫn nằm ở features/architecture để bật lại khi cần.
export default function ArchitecturePage() {
  notFound();
}
