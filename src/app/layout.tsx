import type { Metadata } from 'next';
import { contentRepository } from '@/lib/content/repository';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import '@/styles/globals.css';
export const metadata: Metadata = {
  title: { default: 'DELTA SPACE · 迭代空间', template: '%s | DELTA SPACE' },
  description: '走进迭代空间，探索活动、项目和伙伴',
  robots: { index: false, follow: false },
};
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const site = await contentRepository.getSite();
  return (
    <html lang="zh-CN">
      <body>
        <a className="skip" href="#main">
          跳到正文
        </a>
        <SiteHeader brandName={site.brandName} />
        <main id="main">{children}</main>
        <SiteFooter
          brandName={site.brandName}
          contactText={site.contactText}
          contactUrl={site.contactUrl}
        />
      </body>
    </html>
  );
}
