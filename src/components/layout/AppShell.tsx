"use client";

import { useEffect } from "react";
import { NotificationsProvider } from "@/contexts/notifications";
import AiChat from "@/components/ai/AiChat";

export default function AppShell({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const setVh = () => {
      const h = window.visualViewport?.height ?? window.innerHeight;
      document.documentElement.style.setProperty("--vh", `${h * 0.01}px`);
    };

    let raf = 0;
    const onVisualResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(setVh);
    };

    setVh();
    window.addEventListener("resize", onVisualResize);
    window.addEventListener("orientationchange", onVisualResize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", onVisualResize);
      window.visualViewport.addEventListener("scroll", onVisualResize);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onVisualResize);
      window.removeEventListener("orientationchange", onVisualResize);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener("resize", onVisualResize);
        window.visualViewport.removeEventListener("scroll", onVisualResize);
      }
    };
  }, []);

  return (
    <NotificationsProvider>
      <div className="min-dvh-screen bg-surface text-text-primary flex flex-col">
        <main id="top" className="flex-1 min-w-0">
          {children}
        </main>
        <AiChat />
      </div>
    </NotificationsProvider>
  );
}
