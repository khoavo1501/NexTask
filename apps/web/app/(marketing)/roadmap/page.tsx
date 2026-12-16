import { notFound } from 'next/navigation';

// Tạm ẩn trang Lộ trình khỏi website; giao diện vẫn nằm ở features/roadmap để bật lại khi cần.
export default function RoadmapPage() {
  notFound();
}
