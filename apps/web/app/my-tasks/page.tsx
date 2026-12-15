import type { Metadata } from 'next';
import { MyTasksPage } from '../../features/my-tasks/my-tasks-page';

export const metadata: Metadata = {
  title: 'Nhiệm vụ của tôi',
};

export default function MyTasksRoute() {
  return <MyTasksPage />;
}
