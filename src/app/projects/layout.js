import DashboardLayout from '@/components/layout/DashboardLayout/DashboardLayout';
import { requireConnectedWorkspace } from '@/lib/serverAuth';

export const dynamic = 'force-dynamic';

export default async function ProjectsLayout({ children }) {
  const { user } = await requireConnectedWorkspace('/projects');
  return <DashboardLayout userEmail={user.email || ''}>{children}</DashboardLayout>;
}
