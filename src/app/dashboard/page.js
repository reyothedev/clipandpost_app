import { redirect } from 'next/navigation';

export default async function LegacyDashboardPage({ searchParams }) {
  const resolved = searchParams ? await searchParams : {};
  const qs = new URLSearchParams(resolved).toString();
  redirect(qs ? `/app/dashboard?${qs}` : '/app/dashboard');
}
