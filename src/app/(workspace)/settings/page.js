import SettingsScreen from '@/components/screens/Settings/SettingsScreen';

export const metadata = {
  title: 'Settings — ClipAndPost',
  description: 'Manage your connected Instagram Professional accounts and integrations.',
};

export default async function SettingsPage({ searchParams }) {
  const resolved = searchParams ? await searchParams : {};
  const initialError = resolved?.instagram_error
    ? decodeURIComponent(String(resolved.instagram_error))
    : null;
  const initialNotice =
    resolved?.instagram_connected === 'true' ? 'Instagram account connected.' : null;

  return <SettingsScreen initialError={initialError} initialNotice={initialNotice} />;
}
