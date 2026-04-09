import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { SiteSettingsProvider } from "@/context/SiteSettingsContext";
import { getAllPublicSettings } from "@/lib/server/settings-fetch";
import { Toaster } from "react-hot-toast";
import ThemeRoot from "@/components/ThemeRoot";
import { getSessionUser, userPublic } from "@/lib/server/auth";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || "https://blissfruitz.com"),
  title: { default: "BlissFruitz | Premium Fresh Fruits Delivery", template: "%s | BlissFruitz" },
  description: "Experience the taste of nature delivered in its purest form. Organic, handpicked, quality-assured fresh fruits from farm to doorstep.",
  keywords: ["fresh fruits", "organic fruits", "buy fruit online", "fruit delivery", "farm fresh", "BlissFruitz"],
  authors: [{ name: "BlissFruitz" }],
  creator: "BlissFruitz",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    title: "BlissFruitz | Farm Fresh Fruits",
    description: "Order premium, farm-fresh, organic fruits delivered straight to your home. Quality guaranteed.",
    siteName: "BlissFruitz",
    images: [{
      url: "/og-image.jpg",
      width: 1200,
      height: 630,
      alt: "BlissFruitz Premium Fruits",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "BlissFruitz | Premium Fresh Fruits",
    description: "Farm-fresh organic fruits delivered directly to your doorstep.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  appleWebApp: {
    title: "BlissFruitz",
    statusBarStyle: "default",
    capable: true,
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#10b981",
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, user] = await Promise.all([
    getAllPublicSettings(),
    getSessionUser(),
  ]);

  const initialUser = user ? {
    ...userPublic(user),
    has_password: Boolean(user.passwordHash),
  } : null;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  var supportDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches === true;
                  if (!theme && supportDarkMode) theme = 'dark';
                  if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}

                // Global error handler for ChunkLoadError (loading old JS after deployment)
                window.addEventListener('error', function(e) {
                  if (e.message && (e.message.indexOf('chunk') > -1 || e.message.indexOf('Loading chunk') > -1)) {
                    console.warn('Chunk load failure detected, reloading page...');
                    window.location.reload();
                  }
                }, true);
              })();
            `,
          }}
        />
      </head>
      <body
        className={`${inter.variable} ${inter.className} antialiased bg-background text-foreground min-h-screen flex flex-col transition-colors`}
        suppressHydrationWarning
      >
        <SiteSettingsProvider initialSettings={settings}>
          <ThemeRoot>
            <AuthProvider initialUser={initialUser} handledHydration={true}>
              <CartProvider>
                <Toaster position="top-right" />
                {children}
              </CartProvider>
            </AuthProvider>
          </ThemeRoot>
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
