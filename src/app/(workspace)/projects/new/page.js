import CreateProject from '@/components/screens/Projects/CreateProject/CreateProject';

export const metadata = {
  title: 'Create Project — ClipAndPost',
  description: 'Create a project, choose a local video, and generate clips.',
};

export default async function NewProjectPage({ searchParams }) {
  const resolved = searchParams ? await searchParams : {};
  const initialAccountId = typeof resolved?.account === 'string' ? resolved.account : '';
  return <CreateProject initialAccountId={initialAccountId} />;
}
