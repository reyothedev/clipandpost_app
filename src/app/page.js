import { redirect } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import CreateWorkspace from '@/components/screens/Create/CreateWorkspace';
import InstagramGate from '@/components/screens/Dashboard/components/InstagramGate/InstagramGate';
import { getServerAuthContext, getServerInstagramStatus } from '@/lib/serverAuth';

export const metadata = {
  title: 'Create — ClipAndPost',
  description: 'Create content, plan your publishing, and automate audience engagement from one place.',
};

export const dynamic = 'force-dynamic';

export default async function HomeCreatePage({ searchParams }) {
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
    <DashboardLayout
      userEmail={user.email || ''}
      initialInstagramStatus={instagramStatus}
    >
      <CreateWorkspace />
    </DashboardLayout>
  );
}
