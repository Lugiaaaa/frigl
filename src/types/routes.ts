export type PageRoute =
  | 'home'
  | 'how-it-works'
  | 'features'
  | 'download'
  | 'companion'
  | 'docs'
  | 'troubleshooting'
  | 'privacy'
  | 'terms';

export const ROUTE_LABELS: Record<PageRoute, string> = {
  home: 'Home',
  'how-it-works': 'How It Works',
  features: 'Features',
  download: 'Download',
  companion: 'Companion',
  docs: 'Documentation',
  troubleshooting: 'Troubleshooting',
  privacy: 'Privacy',
  terms: 'Terms',
};
