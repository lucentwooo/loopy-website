import type { Metadata } from 'next';
import { GoogleAnalytics } from '@next/third-parties/google';
import { Inter } from 'next/font/google';
import './globals.css';
import { SITE_URL } from '@/lib/site';
import { PostHog } from '@/components/PostHog';
import icon from './_assets/icon.png';
import share from './_assets/share.png';

// Variable Inter (no weight list): the design uses in-between weights such as
// 450, 550 and 650. Not preloaded: the homepage has its own fonts.
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  preload: false,
});

const TITLE = 'More ads worth testing | Loopy';
const DESCRIPTION =
  'Loopy is a creative agency for 7 to 9 figure brands. We turn what real customers say into AI ads.';

// Organization + WebSite identify Loopy as a distinct entity.
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Loopy',
      url: SITE_URL,
      description: DESCRIPTION,
      logo: `${SITE_URL}${icon.src}`,
      // Entity corroboration for search + AI answer engines. Add G2/Capterra/X
      // profiles here as they exist.
      sameAs: ['https://www.linkedin.com/company/tryloopy'],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'Loopy',
      url: SITE_URL,
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  // Imported, not app/icon.png or app/opengraph-image: next.config.ts redirects
  // every path outside /_next, so those files would never load.
  icons: { icon: icon.src, apple: icon.src },
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Loopy',
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: share.src, width: share.width, height: share.height, alt: 'Loopy: More ads worth testing' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
        {children}
        <PostHog />
      </body>
      <GoogleAnalytics gaId="G-KWJK7YVM44" />
    </html>
  );
}
