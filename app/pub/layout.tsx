import type { Metadata } from 'next';

// Public site shell: styled after sinbadstudios.com (tokens scoped to .sb in globals.css).
export const metadata: Metadata = {
  title: { default: 'Choose a game · Sinbad Studios', template: '%s · Sinbad Studios' },
  icons: { icon: '/brand/sinbad-logo.webp' },
};

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <div className="sb">{children}</div>;
}
