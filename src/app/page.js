import { redirect } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import Dashboard from '@/components/screens/Dashboard/Dashboard';
import InstagramGate from '@/components/screens/Dashboard/components/InstagramGate/InstagramGate';
import { getServerAuthContext, getServerInstagramStatus } from '@/lib/serverAuth';

export const metadata = {
  title: 'Dashboard — ClipAndPost',
  description: 'Manage your videos and publishing workflow.',
};

export const dynamic = 'force-dynamic';

export default async function DashboardPage({ searchParams }) {
  const { user, accessToken } = await getServerAuthContext();
  if (!user) {
    redirect('/login?next=/');
  }

  const instagramStatus = await getServerInstagramStatus(accessToken);
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const rawError = resolvedSearchParams?.instagram_error;
  const initialError = rawError
    ? decodeURIComponent(String(rawError))
    : instagramStatus.error || null;
  const initialConnectedNotice =
    resolvedSearchParams?.instagram_connected === 'true'
      ? 'Instagram account successfully connected.'
      : null;

  if (!instagramStatus.connected) {
    return (
      <InstagramGate
        userEmail={user.email || ''}
        isConfigured={instagramStatus.configured}
        initialError={initialError}
        previousAccounts={instagramStatus.previousAccounts}
      />
    );
  }

  return (
    <DashboardLayout userEmail={user.email || ''}>
      <Dashboard
        initialInstagramStatus={instagramStatus}
        initialConnectedNotice={initialConnectedNotice}
        initialInstagramError={initialError}
      />
    </DashboardLayout>
  );
}
