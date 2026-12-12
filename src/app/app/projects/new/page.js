import CreateProject from '@/components/screens/Projects/CreateProject/CreateProject';

export const metadata = {
  title: 'Create Project — ClipAndPost',
  description: 'Create a project, choose a local video, and generate clips.',
};

export default function AppNewProjectPage() {
  return <CreateProject />;
}
