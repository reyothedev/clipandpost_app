import ConversationsScreen from '@/components/screens/Engagement/Conversations/ConversationsScreen';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Conversations — ClipAndPost',
  description: 'Instagram DM conversations, automated reply trace, and live inbox.',
};

export default async function AppConversationsPage({ searchParams }) {
  const params = (await searchParams) || {};
  const initialContactId = typeof params.contact === 'string' ? params.contact : '';
  return <ConversationsScreen initialContactId={initialContactId} />;
}
