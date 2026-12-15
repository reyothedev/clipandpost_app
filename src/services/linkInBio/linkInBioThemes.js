export const DEFAULT_THEME = {
  presetId: 'clean-white',
  backgroundColor: 'slate',
  buttonStyle: 'filled',
  buttonColor: 'blue',
  textColor: 'navy',
  fontFamily: 'inter',
  buttonShape: 'rounded',
  profilePresentation: 'circle',
};

export const THEME_PRESETS = [
  {
    id: 'clean-white',
    label: 'Clean SaaS',
    theme: {
      presetId: 'clean-white',
      backgroundColor: 'slate',
      buttonStyle: 'filled',
      buttonColor: 'blue',
      textColor: 'navy',
      fontFamily: 'inter',
      buttonShape: 'rounded',
      profilePresentation: 'circle',
    },
  },
  {
    id: 'midnight-navy',
    label: 'Midnight Navy',
    theme: {
      presetId: 'midnight-navy',
      backgroundColor: 'navy',
      buttonStyle: 'filled',
      buttonColor: 'blue',
      textColor: 'white',
      fontFamily: 'inter',
      buttonShape: 'pill',
      profilePresentation: 'circle',
    },
  },
  {
    id: 'soft-cobalt',
    label: 'Soft Blue',
    theme: {
      presetId: 'soft-cobalt',
      backgroundColor: 'soft-blue',
      buttonStyle: 'outline',
      buttonColor: 'navy',
      textColor: 'navy',
      fontFamily: 'poppins',
      buttonShape: 'rounded',
      profilePresentation: 'rounded',
    },
  },
  {
    id: 'editorial-serif',
    label: 'Editorial Light',
    theme: {
      presetId: 'editorial-serif',
      backgroundColor: 'white',
      buttonStyle: 'filled',
      buttonColor: 'charcoal',
      textColor: 'charcoal',
      fontFamily: 'serif',
      buttonShape: 'square',
      profilePresentation: 'rounded',
    },
  },
];

export const BG_COLORS = [
  { id: 'white', label: 'Pure White', hex: '#FFFFFF' },
  { id: 'slate', label: 'Slate Tint', hex: '#F8FAFC' },
  { id: 'soft-blue', label: 'Soft Blue', hex: '#EFF6FF' },
  { id: 'cool-gray', label: 'Cool Gray', hex: '#F1F5F9' },
  { id: 'navy', label: 'Primary Navy', hex: '#0D1B3E' },
  { id: 'charcoal', label: 'Deep Slate', hex: '#0F172A' },
];

export const BUTTON_COLORS = [
  { id: 'blue', label: 'Royal Blue', hex: '#2563EB' },
  { id: 'navy', label: 'Primary Navy', hex: '#0D1B3E' },
  { id: 'charcoal', label: 'Obsidian', hex: '#0F172A' },
  { id: 'green', label: 'Emerald', hex: '#16A34A' },
  { id: 'white', label: 'Crisp White', hex: '#FFFFFF' },
];

export const TEXT_COLORS = [
  { id: 'navy', label: 'Dark Navy', hex: '#0D1B3E' },
  { id: 'charcoal', label: 'Slate Ink', hex: '#0F172A' },
  { id: 'muted', label: 'Cool Slate', hex: '#334155' },
  { id: 'white', label: 'White', hex: '#FFFFFF' },
];

export const BUTTON_STYLES = [
  { id: 'filled', label: 'Filled' },
  { id: 'outline', label: 'Outline' },
  { id: 'soft', label: 'Soft Tint' },
];

export const BUTTON_SHAPES = [
  { id: 'square', label: 'Sharp' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'pill', label: 'Pill' },
];

export const FONT_OPTIONS = [
  { id: 'inter', label: 'Inter (Modern)' },
  { id: 'poppins', label: 'Poppins (Geometric)' },
  { id: 'serif', label: 'Editorial Serif' },
  { id: 'mono', label: 'Monospace' },
];

export const PROFILE_PRESENTATIONS = [
  { id: 'circle', label: 'Circle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'square', label: 'Square' },
];

export const LINK_ICON_OPTIONS = [
  { id: '', label: 'No icon' },
  { id: 'link', label: 'Link' },
  { id: 'video', label: 'Video / Reel' },
  { id: 'calendar', label: 'Booking / Calendar' },
  { id: 'zap', label: 'Featured' },
  { id: 'globe', label: 'Website' },
  { id: 'instagram', label: 'Instagram' },
];

export const SOCIAL_PLATFORMS = [
  { id: 'instagram', label: 'Instagram', iconName: 'instagram', placeholder: 'https://instagram.com/handle' },
  { id: 'youtube', label: 'YouTube', iconName: 'video', placeholder: 'https://youtube.com/@channel' },
  { id: 'tiktok', label: 'TikTok', iconName: 'film', placeholder: 'https://tiktok.com/@handle' },
  { id: 'x', label: 'X / Twitter', iconName: 'atSign', placeholder: 'https://x.com/handle' },
  { id: 'linkedin', label: 'LinkedIn', iconName: 'users', placeholder: 'https://linkedin.com/in/handle' },
  { id: 'website', label: 'Website', iconName: 'globe', placeholder: 'https://example.com' },
  { id: 'email', label: 'Email', iconName: 'mail', placeholder: 'hello@example.com' },
];
