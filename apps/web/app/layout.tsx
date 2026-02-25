import type { Metadata } from 'next';
import { Inter, Syne } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const inter = Inter({
    subsets: ['latin'],
    variable: '--font-inter',
    display: 'swap',
});

const syne = Syne({
    subsets: ['latin'],
    variable: '--font-syne',
    display: 'swap',
});

export const metadata: Metadata = {
    title: {
        default: 'MediSync AI — Enterprise Healthcare Automation',
        template: '%s | MediSync AI',
    },
    description:
        'The future of healthcare administration. Autonomous prior authorizations, AI medical scribing, and intelligent revenue cycle management.',
    keywords: ['prior authorization', 'medical AI', 'healthcare automation', 'clinical documentation', 'revenue cycle'],
    openGraph: {
        type: 'website',
        locale: 'en_US',
        url: 'https://medisync.ai',
        title: 'MediSync AI — Enterprise Healthcare Automation',
        description: 'Autonomous PA approvals and AI medical scribing — built for specialty care.',
        siteName: 'MediSync AI',
    },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${inter.variable} ${syne.variable} font-sans antialiased`}>
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
