import Dashboard from '@/components/screens/Dashboard/Dashboard';
import { getServerAuthContext, getServerInstagramStatus } from '@/lib/serverAuth';

export const metadata = {
  title: 'Dashboard — ClipAndPost',
  description: 'Manage your videos and publishing workflow.',
};

export const dynamic = 'force-dynamic';

export default async function DashboardPage({ searchParams }) {
  const { accessToken } = await getServerAuthContext();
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

  return (
    <Dashboard
      initialInstagramStatus={instagramStatus}
      initialConnectedNotice={initialConnectedNotice}
      initialInstagramError={initialError}
    />
  );
}
