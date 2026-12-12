export const DASHBOARD_NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/app/dashboard',
    implemented: true,
    iconName: 'layoutGrid',
  },
  {
    id: 'projects',
    label: 'Projects',
    href: '/app/projects',
    implemented: true,
    iconName: 'folder',
  },
  {
    id: 'schedule',
    label: 'Schedule',
    href: null,
    implemented: false,
    iconName: 'calendar',
  },
  {
    id: 'published',
    label: 'Published',
    href: null,
    implemented: false,
    iconName: 'checkCircle',
  },
  {
    id: 'settings',
    label: 'Settings',
    href: null,
    implemented: false,
    iconName: 'settings',
  },
];

export const ENGAGEMENT_NAV_ITEMS = [
  {
    id: 'automations',
    label: 'DM Automations',
    href: '/app/automations',
    implemented: true,
    iconName: 'zap',
  },
  {
    id: 'conversations',
    label: 'Conversations',
    href: '/app/conversations',
    implemented: true,
    iconName: 'messageSquare',
  },
  {
    id: 'contacts',
    label: 'Contacts',
    href: '/app/contacts',
    implemented: true,
    iconName: 'users',
  },
];

export const DASHBOARD_NAV_SECTIONS = [
  {
    id: 'workspace',
    label: 'Workspace',
    items: DASHBOARD_NAV_ITEMS,
  },
  {
    id: 'engagement',
    label: 'Engagement',
    items: ENGAGEMENT_NAV_ITEMS,
  },
];

export const AUTOMATION_TEMPLATES = [
  {
    id: 'comment_post',
    name: 'Comment to DM',
    triggerLabel: 'Comment on a Post',
    description: 'Trigger when someone comments on an Instagram post.',
    defaultName: 'Post Comment to DM',
    iconName: 'messageSquare',
  },
  {
    id: 'keyword_dm',
    name: 'Keyword Reply',
    triggerLabel: 'Keyword in DM',
    description: 'Trigger when a user sends a message containing a configured keyword.',
    defaultName: 'Keyword DM Reply',
    iconName: 'hash',
  },
  {
    id: 'story_reply',
    name: 'Story Reply',
    triggerLabel: 'Story Reply',
    description: 'Trigger when someone replies to an Instagram story.',
    defaultName: 'Story Reply Auto-DM',
    iconName: 'messageCircle',
  },
];

export const AUTOMATION_TRIGGERS = [
  {
    id: 'comment_post',
    title: 'Comment on a Post',
    description: 'Trigger when someone comments on an Instagram post.',
    iconName: 'messageSquare',
  },
  {
    id: 'keyword_dm',
    title: 'Keyword in DM',
    description: 'Trigger when a user sends a message containing a configured keyword.',
    iconName: 'hash',
  },
  {
    id: 'story_reply',
    title: 'Story Reply',
    description: 'Trigger when someone replies to an Instagram story.',
    iconName: 'messageCircle',
  },
];

export function getDashboardHeaderMeta(pathname) {
  if (pathname === '/app/automations/new') {
    return {
      title: 'Create Automation',
      subtitle: 'Configure trigger settings, connected Instagram account, and automated DM reply.',
    };
  }
  if (pathname?.startsWith('/app/automations')) {
    return {
      title: 'DM Automations',
      subtitle: 'Configure automated Instagram DM triggers, templates, and reply workflows.',
    };
  }
  if (pathname?.startsWith('/app/conversations')) {
    return {
      title: 'Conversations',
      subtitle: 'Review Instagram DM threads and automated message activity.',
    };
  }
  if (pathname?.startsWith('/app/contacts')) {
    return {
      title: 'Contacts',
      subtitle: 'View and organize engaged Instagram audience contacts.',
    };
  }
  if (pathname === '/app/projects/new' || pathname === '/projects/new') {
    return {
      title: 'Create Project',
      subtitle: 'Add project details, select a local video, and pick clip duration.',
    };
  }
  if (pathname === '/app/projects' || pathname === '/projects') {
    return {
      title: 'Projects',
      subtitle: 'Manage local video projects stored privately in your browser.',
    };
  }
  if (pathname?.startsWith('/app/projects/') || pathname?.startsWith('/projects/')) {
    return {
      title: 'Processing & Results',
      subtitle: 'Monitor local clip generation and manage your generated clips.',
    };
  }
  return {
    title: 'Dashboard',
    subtitle: 'Overview of your video clipping projects, Instagram connection, and publishing queue.',
  };
}
