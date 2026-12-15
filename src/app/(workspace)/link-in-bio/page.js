import LinkInBioScreen from '@/components/screens/LinkInBio/LinkInBioScreen';

export const metadata = {
  title: 'Link in Bio — ClipAndPost',
  description: 'Customize, preview, and publish your Instagram Link in Bio page.',
};

export default async function LinkInBioPage({ searchParams }) {
  const resolved = await Promise.resolve(searchParams);
  const initialAccountId = typeof resolved?.account === 'string' ? resolved.account : '';
  return <LinkInBioScreen initialAccountId={initialAccountId} />;
}
