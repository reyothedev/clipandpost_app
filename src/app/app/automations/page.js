import Automations from '@/components/screens/Automations/Automations';

export const metadata = {
  title: 'DM Automations — ClipAndPost',
  description: 'Create and manage Instagram DM automation rules and templates.',
};

const NOTICE_MAP = {
  draft: 'Automation saved as draft.',
  activated: 'Automation created and activated.',
  updated: 'Automation configuration updated.',
};

export default async function AppAutomationsPage({ searchParams }) {
  const resolved = searchParams ? await searchParams : {};
  const noticeKey = resolved?.notice ? String(resolved.notice) : '';
  const initialSuccess = NOTICE_MAP[noticeKey] || null;

  return <Automations initialSuccess={initialSuccess} />;
}
