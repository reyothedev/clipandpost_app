import { redirect } from 'next/navigation';

export default async function LegacyProjectsPage({ searchParams }) {
  const resolved = searchParams ? await searchParams : {};
  const qs = new URLSearchParams(resolved).toString();
  redirect(qs ? `/app/projects?${qs}` : '/app/projects');
}
