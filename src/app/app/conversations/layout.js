import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import { requireConnectedWorkspace } from '@/lib/serverAuth';

export const dynamic = 'force-dynamic';

export default async function AppConversationsLayout({ children }) {
  const { user } = await requireConnectedWorkspace('/app/conversations');
  return <DashboardLayout userEmail={user.email || ''}>{children}</DashboardLayout>;
}
