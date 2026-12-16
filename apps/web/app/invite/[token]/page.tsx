import type { Metadata } from 'next';
import { AcceptInvitation } from '../../../features/invitations/accept-invitation';

export const metadata: Metadata = {
  title: 'Lời mời tham gia board',
  robots: { index: false, follow: false },
};

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <AcceptInvitation token={token} />;
}
