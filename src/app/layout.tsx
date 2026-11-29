import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Studento Education — Cohort & Lesson Workspace",
  description: "Course management workspace for cohorts, lessons, homework, and student progress.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uk" data-type="software" data-radius="soft" className="h-full" suppressHydrationWarning>
      <head>
        <meta name="page-type" content="software" />
        <meta name="site-kind" content="software" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#f7f7f5" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem('studento.theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}})();`,
          }}
        />
        <script
          async
          dangerouslySetInnerHTML={{
            __html: `if ('serviceWorker' in navigator) { window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js'); }); }`,
          }}
        />
      </head>
      <body className="h-full">{children}</body>
    </html>
  );
}
