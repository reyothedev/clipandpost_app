import { redirect } from 'next/navigation';

export default async function LegacyProjectWorkspacePage({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const qs = new URLSearchParams(resolvedSearchParams).toString();
  redirect(qs ? `/app/projects/${resolvedParams.id}?${qs}` : `/app/projects/${resolvedParams.id}`);
}
