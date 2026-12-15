import PublicBioView from '@/components/screens/LinkInBio/PublicBioView';

export async function generateMetadata({ params }) {
  const resolved = await params;
  const slug = resolved?.slug ? String(resolved.slug) : '';
  return {
    title: slug ? `@${slug} — ClipAndPost` : 'Link in Bio — ClipAndPost',
    description: 'Creator links and social profile powered by ClipAndPost.',
  };
}

export default async function PublicLinkInBioPage({ params }) {
  const resolved = await params;
  const slug = resolved?.slug ? String(resolved.slug) : '';
  return <PublicBioView slug={slug} />;
}
