import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import { requireConnectedWorkspace } from '@/lib/serverAuth';

export const dynamic = 'force-dynamic';

export default async function WorkspaceLayout({ children }) {
  const { user, instagramStatus } = await requireConnectedWorkspace('/');
  return (
    <DashboardLayout
      userEmail={user.email || ''}
      initialInstagramStatus={instagramStatus}
    >
      {children}
    </DashboardLayout>
  );
}
