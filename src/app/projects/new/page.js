import { redirect } from 'next/navigation';

export default async function LegacyNewProjectPage({ searchParams }) {
  const resolved = searchParams ? await searchParams : {};
  const qs = new URLSearchParams(resolved).toString();
  redirect(qs ? `/app/projects/new?${qs}` : '/app/projects/new');
}
