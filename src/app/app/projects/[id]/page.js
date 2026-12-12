import ProjectWorkspace from '@/components/screens/Projects/ProjectWorkspace/ProjectWorkspace';

export const metadata = {
  title: 'Project Workspace — ClipAndPost',
  description: 'Local video import, clip generation, and scheduling workspace.',
};

export default async function AppProjectWorkspacePage({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const initialStage = resolvedSearchParams?.stage === 'schedule' ? 'schedule' : 'clips';

  return (
    <ProjectWorkspace
      projectId={resolvedParams.id}
      initialStage={initialStage}
    />
  );
}
