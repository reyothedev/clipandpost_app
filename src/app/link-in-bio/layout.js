import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import { requireConnectedWorkspace } from '@/lib/serverAuth';

export const dynamic = 'force-dynamic';

export default async function LinkInBioLayout({ children }) {
  const { user } = await requireConnectedWorkspace('/link-in-bio');
  return <DashboardLayout userEmail={user.email || ''}>{children}</DashboardLayout>;
}
