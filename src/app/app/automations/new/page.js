import AutomationBuilder from '@/components/screens/Automations/AutomationBuilder/AutomationBuilder';

export const metadata = {
  title: 'Create Automation — ClipAndPost',
  description: 'Create and configure an automated Instagram DM workflow.',
};

const VALID_TRIGGERS = new Set(['keyword_dm', 'comment_post', 'story_reply']);

export default async function NewAutomationPage({ searchParams }) {
  const resolved = searchParams ? await searchParams : {};
  const editId = resolved?.id ? String(resolved.id) : null;
  const rawTrigger = resolved?.trigger ? String(resolved.trigger) : 'keyword_dm';
  const initialTrigger = VALID_TRIGGERS.has(rawTrigger) ? rawTrigger : 'keyword_dm';

  return <AutomationBuilder editId={editId} initialTrigger={initialTrigger} />;
}
