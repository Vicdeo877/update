"use client";

import { useEffect, useMemo } from "react";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { normalizeFacebookPixelId, normalizeGoogleAnalyticsId } from "@/lib/analytics";
import { darkenHex, normalizeHexColor } from "@/lib/theme";
import Script from "next/script";

function applyDarkClass(root: HTMLElement, mode: string) {
  const set = (dark: boolean) => {
    root.classList.toggle("dark", dark);
  };
  if (mode === "dark") {
    set(true);
    return;
  }
  if (mode === "light") {
    set(false);
    return;
  }
  if (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    set(true);
  } else {
    set(false);
  }
}

export default function ThemeRoot({ children }: { children: React.ReactNode }) {
  const { settings } = useSiteSettings();

  // Extract settings for easier access
  const theme = settings?.theme;
  const analytics = settings?.analytics;

  // Compute theme values
  const primaryColor = useMemo(() => {
    if (!theme?.primary_color) return "#16a34a"; // Default Green
    return normalizeHexColor(String(theme.primary_color));
  }, [theme?.primary_color]);

  const primaryHover = useMemo(() => darkenHex(primaryColor, 0.14), [primaryColor]);

  const gaId = useMemo(() => normalizeGoogleAnalyticsId(String(analytics?.google_analytics_id ?? "")), [analytics?.google_analytics_id]);
  const fbId = useMemo(() => normalizeFacebookPixelId(String(analytics?.facebook_pixel_id ?? "")), [analytics?.facebook_pixel_id]);

  // Synchronize CSS variables and classes to document element
  useEffect(() => {
    if (!settings) return;

    const root = document.documentElement;
    
    // Apply Primary Colors
    root.style.setProperty("--color-primary", primaryColor);
    root.style.setProperty("--color-primary-hover", primaryHover);
    root.classList.add("theme-custom-primary");

    // Apply Theme Mode
    const savedTheme = typeof window !== "undefined" ? localStorage.getItem("theme") : null;
    const mode = savedTheme || String(theme?.theme_mode ?? "light").toLowerCase();
    applyDarkClass(root, mode);

    let mqCleanup: (() => void) | undefined;
    if (mode === "system" && typeof window !== "undefined") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const onChange = () => applyDarkClass(root, "system");
      mq.addEventListener("change", onChange);
      mqCleanup = () => mq.removeEventListener("change", onChange);
    }

    // Apply Layout Preset
    document.body.setAttribute("data-layout", String(theme?.layout_preset ?? "default"));

    // Custom JS injection (Safely)
    const js = typeof theme?.custom_js === "string" ? theme.custom_js.trim() : "";
    if (js.length > 0) {
      const oldScript = document.getElementById("theme-custom-js");
      oldScript?.remove();
      try {
        const script = document.createElement("script");
        script.id = "theme-custom-js";
        script.textContent = js;
        document.body.appendChild(script);
      } catch (e) {
        console.error("Theme custom_js failed", e);
      }
    }

    return () => {
      mqCleanup?.();
    };
  }, [settings, primaryColor, primaryHover, theme?.theme_mode, theme?.layout_preset, theme?.custom_js]);

  return (
    <>
      {/* Declarative Custom CSS to prevent FOUC */}
      {theme?.custom_css && (
        <style id="theme-custom-css" dangerouslySetInnerHTML={{ __html: theme.custom_css }} />
      )}

      {/* Analytics Scripts using Next.js Script for optimization */}
      {gaId && (
        <>
          <Script
            id="bf-gtag-loader"
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="bf-gtag-inline" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaId}');
            `}
          </Script>
        </>
      )}

      {fbId && (
        <Script id="bf-fbq-inline" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
            n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
            document,'script','https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${fbId}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}

      {children}
    </>
  );
}

