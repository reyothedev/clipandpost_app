import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import { requireConnectedWorkspace } from '@/lib/serverAuth';

export const dynamic = 'force-dynamic';

export default async function AppAutomationsLayout({ children }) {
  const { user } = await requireConnectedWorkspace('/app/automations');
  return <DashboardLayout userEmail={user.email || ''}>{children}</DashboardLayout>;
}
