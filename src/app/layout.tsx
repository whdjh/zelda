import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { getMessages } from "@/i18n";
import "./globals.css";

const t = getMessages();
const rawGoogleTagId = process.env.NEXT_PUBLIC_GOOGLE_TAG_ID?.trim() ?? "";
const googleTagId = /^(GTM|G|GT)-[A-Z0-9]+$/.test(rawGoogleTagId) ? rawGoogleTagId : null;
const googleTagSrc = googleTagId
  ? googleTagId.startsWith("GTM-")
    ? `https://www.googletagmanager.com/gtm.js?id=${googleTagId}`
    : `https://www.googletagmanager.com/gtag/js?id=${googleTagId}`
  : null;
const googleTagInit = googleTagId
  ? googleTagId.startsWith("GTM-")
    ? "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());"
    : `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${googleTagId}');`
  : null;

export const metadata: Metadata = {
  title: t.app.title,
  description: t.app.description,
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" data-seed data-seed-color-mode="light-only">
      <body>
        <a className="skip-link bg-bg-layer-default text-fg-informative-contrast" href="#main">
          {t.app.skipToMain}
        </a>
        {children}
        {googleTagSrc && googleTagInit && (
          <>
            <Script id="google-tag-init" strategy="afterInteractive">
              {googleTagInit}
            </Script>
            <Script src={googleTagSrc} strategy="afterInteractive" />
          </>
        )}
      </body>
    </html>
  );
}
