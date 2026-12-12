export const DASHBOARD_NAV_ITEMS = [
  {
    id: 'create',
    label: 'Create',
    href: '/',
    implemented: true,
    isPrimary: true,
    iconName: 'plus',
  },
  {
    id: 'projects',
    label: 'Projects',
    href: '/projects',
    implemented: true,
    iconName: 'folder',
  },
  {
    id: 'schedule',
    label: 'Schedule',
    href: '/schedule',
    implemented: true,
    iconName: 'calendar',
  },
  {
    id: 'published',
    label: 'Published',
    href: '/published',
    implemented: true,
    iconName: 'checkCircle',
  },
];

export const DASHBOARD_BOTTOM_NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/dashboard',
    implemented: true,
    iconName: 'layoutGrid',
  },
];

export const ENGAGEMENT_NAV_ITEMS = [
  {
    id: 'automations',
    label: 'DM Automations',
    href: '/automations',
    implemented: true,
    iconName: 'zap',
  },
  {
    id: 'conversations',
    label: 'Conversations',
    href: '/conversations',
    implemented: true,
    iconName: 'messageSquare',
  },
  {
    id: 'contacts',
    label: 'Contacts',
    href: '/contacts',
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
  if (pathname === '/' || pathname?.startsWith('/app/create') || pathname?.startsWith('/create')) {
    return {
      title: 'Create',
      subtitle: 'Create content, plan your publishing, and automate audience engagement from one place.',
    };
  }
  if (pathname?.startsWith('/dashboard')) {
    return {
      title: 'Welcome back!',
      subtitle: "Here's what's happening with your content.",
    };
  }
  if (pathname?.startsWith('/link-in-bio')) {
    return {
      title: 'Link in Bio',
      subtitle: 'Customize your creator links page, preview mobile layout, and publish.',
    };
  }
  if (pathname === '/automations/new') {
    return {
      title: 'Create Automation',
      subtitle: 'Configure trigger settings, connected Instagram account, and automated DM reply.',
    };
  }
  if (pathname?.startsWith('/automations')) {
    return {
      title: 'DM Automations',
      subtitle: 'Configure automated Instagram DM triggers, templates, and reply workflows.',
    };
  }
  if (pathname?.startsWith('/conversations')) {
    return {
      title: 'Conversations',
      subtitle: 'Review Instagram DM threads and automated message activity.',
    };
  }
  if (pathname?.startsWith('/schedule')) {
    return {
      title: 'Schedule',
      subtitle: 'Manage queued Instagram posts, schedules, and immediate publishing across projects.',
    };
  }
  if (pathname?.startsWith('/published')) {
    return {
      title: 'Published',
      subtitle: 'History of video clips published to your connected Instagram account.',
    };
  }
  if (pathname?.startsWith('/settings')) {
    return {
      title: 'Settings',
      subtitle: 'Manage your connected Instagram Professional accounts and workspace integrations.',
    };
  }
  if (pathname?.startsWith('/contacts')) {
    return {
      title: 'Contacts',
      subtitle: 'View and organize engaged Instagram audience contacts.',
    };
  }
  if (pathname === '/projects/new') {
    return {
      title: 'Create Project',
      subtitle: 'Add project details, select a local video, and pick clip duration.',
    };
  }
  if (pathname === '/projects') {
    return {
      title: 'Projects',
      subtitle: 'Manage your video projects and prepare clips for Instagram.',
    };
  }
  if (pathname?.startsWith('/projects/')) {
    return {
      title: 'Processing & Results',
      subtitle: 'Monitor local clip generation and manage your generated clips.',
    };
  }
  return {
    title: 'Welcome back!',
    subtitle: "Here's what's happening with your content.",
  };
}
