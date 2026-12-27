import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'CJM Infocell', template: '%s | CJM Infocell' },
  description: 'CJM Infocell - Manutenção de Smartphones, Assistência Técnica e Acessórios.',
  icons: { icon: '/favicon.ico' },
  verification: { google: 'r5xjv_doLv4jXucgsvkablSA0kLCQQcuJa-ZXksclY8' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body>
        <div className="app-container">
          <Header />
          {children}
          <Footer />
        </div>
      </body>
    </html>
  );
}
