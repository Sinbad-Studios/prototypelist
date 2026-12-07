import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';

// Player account pages on the public host (not rewritten to /pub, so they keep their own path).
export const metadata: Metadata = {
  title: { default: 'Account · Sinbad Studios', template: '%s · Sinbad Studios' },
  icons: { icon: '/brand/sinbad-logo.webp' },
};

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sb">
      <SiteHeader />
      <main className="sb-main">{children}</main>
    </div>
  );
}
