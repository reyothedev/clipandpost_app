import PromotionalRedirectView from '@/components/screens/LinkInBio/PromotionalRedirectView';
import { fetchPublicRedirectMeta } from '@/services/linkInBio/linkInBioService';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const resolved = await params;
  const token = resolved?.token ? String(resolved.token) : '';
  const result = token ? await fetchPublicRedirectMeta(token) : { found: false };

  if (result?.found && result.link?.title) {
    return {
      title: `${result.link.title} — ClipAndPost`,
      description:
        result.link.description ||
        "Discover something amazing! You're visiting a link shared by a creator on ClipAndPost.",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: 'Discover something amazing! — ClipAndPost',
    description: 'Discover creator links shared via ClipAndPost.',
    robots: { index: false, follow: false },
  };
}

export default async function PromotionalRedirectPage({ params }) {
  const resolved = await params;
  const token = resolved?.token ? String(resolved.token) : '';
  const initialResult = await fetchPublicRedirectMeta(token);

  return <PromotionalRedirectView token={token} initialResult={initialResult} />;
}
