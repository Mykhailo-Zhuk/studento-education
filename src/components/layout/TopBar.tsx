"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Settings,
  Search,
  X,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Clock,
  Trash2,
  Sun,
  Moon,
  Menu,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useNotifications, type Notification } from "@/contexts/notifications";
import BrandMark from "@/components/ui/BrandMark";
import type { User as SupabaseUser } from "@supabase/supabase-js";

const NAV_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/lessons", label: "Lessons" },
  { href: "/homework", label: "Homework" },
  { href: "/groups", label: "Groups" },
  { href: "/students", label: "Students" },
];

interface TopBarProps {
  tabs?: { label: string; active?: boolean }[];
  rightContent?: React.ReactNode;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
}

function timeAgo(ts: number): string {
  const secs = Math.floor((Date.now() - ts) / 1000);
  if (secs < 60) return "just now";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

function NotificationItem({
  n,
  onDismiss,
}: {
  n: Notification;
  onDismiss: () => void;
}) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 hover:bg-surface-container-low transition-colors group">
      {n.type === "success" ? (
        <CheckCircle2 size={16} className="text-success shrink-0 mt-0.5" />
      ) : (
        <AlertCircle size={16} className="text-error shrink-0 mt-0.5" />
      )}
      <div className="flex-1 min-w-0">
        <p className="text-[13px] text-text-primary leading-snug">{n.message}</p>
        <p className="text-[12px] font-mono-tabular text-text-muted mt-0.5 flex items-center gap-1">
          <Clock size={11} />
          {timeAgo(n.timestamp)}
        </p>
      </div>
      <button
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-text-primary transition-opacity cursor-pointer"
      >
        <X size={13} />
      </button>
    </div>
  );
}

function SettingsModal({
  darkMode,
  onToggleDarkMode,
  onClose,
}: {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const [defaultHours, setDefaultHours] = useState(() => {
    if (typeof window === "undefined") return "24";
    return localStorage.getItem("studento.link.defaultHours") ?? "24";
  });

  function saveDefaults() {
    localStorage.setItem("studento.link.defaultHours", defaultHours);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-90 flex items-center justify-center modal-overlay p-4"
      onClick={onClose}
    >
      <div
        className="modal-panel rounded-2xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-light">
          <h3 className="text-[17px] font-semibold text-text-primary">Settings</h3>
          <button
            onClick={onClose}
            aria-label="Close settings"
            className="p-1.5 rounded-lg hover:bg-surface-container text-text-muted hover:text-text-primary cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 flex flex-col gap-6">
          <section>
            <h4 className="text-[13px] font-medium text-text-muted mb-3">
              Appearance
            </h4>
            <div className="flex items-center justify-between py-2 border-t border-border-light pt-3">
              <div>
                <p className="text-[15px] font-medium text-text-primary">
                  Dark surface
                </p>
                <p className="text-[13px] text-text-muted">
                  Switch between warm paper light and graphite dark
                </p>
              </div>
              <button
                onClick={onToggleDarkMode}
                aria-label="Toggle dark mode"
                className={[
                  "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer",
                  darkMode ? "bg-primary" : "bg-surface-container-high",
                ].join(" ")}
              >
                <span
                  className={[
                    "inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200",
                    darkMode ? "translate-x-6" : "translate-x-1",
                  ].join(" ")}
                />
              </button>
            </div>
          </section>

          <section>
            <h4 className="text-[13px] font-medium text-text-muted mb-3">
              Share links
            </h4>
            <div className="flex items-center justify-between py-2 border-t border-border-light pt-3">
              <div>
                <p className="text-[15px] font-medium text-text-primary">
                  Default expiry
                </p>
                <p className="text-[13px] text-text-muted">
                  Hours until a generated student link expires
                </p>
              </div>
              <select
                value={defaultHours}
                onChange={(e) => setDefaultHours(e.target.value)}
                className="h-10 bg-surface-container-low border border-border-light rounded-lg px-3 text-[14px] font-mono-tabular text-text-primary"
              >
                <option value="24">24h</option>
                <option value="48">48h</option>
                <option value="72">72h</option>
                <option value="168">7d</option>
                <option value="720">30d</option>
              </select>
            </div>
          </section>
        </div>

        <div className="px-6 py-4 border-t border-border-light flex justify-end gap-2">
          <button
            onClick={onClose}
            className="h-10 px-4 rounded-lg border border-border-light text-[14px] font-medium text-text-secondary hover:bg-surface-container transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={saveDefaults}
            className="h-10 px-4 rounded-lg bg-primary text-white text-[14px] font-medium hover:bg-primary-hover transition-colors cursor-pointer"
          >
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
}

const THEME_EVENT = "studento:theme-change";

function subscribeTheme(onChange: () => void) {
  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getThemeSnapshot() {
  return document.documentElement.classList.contains("dark");
}

export default function TopBar({
  rightContent,
  searchPlaceholder,
  onSearch,
}: TopBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { notifications, dismiss, clearAll } = useNotifications();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showAvatar, setShowAvatar] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const darkMode = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => false);

  const notifsRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (notifsRef.current && !notifsRef.current.contains(e.target as Node))
        setShowNotifs(false);
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node))
        setShowAvatar(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function toggleDarkMode() {
    const next = !darkMode;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("studento.theme", next ? "dark" : "light");
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const unread = notifications.length;
  const initials = user?.email ? user.email.slice(0, 2).toUpperCase() : "MZ";
  const displayName =
    user?.user_metadata?.full_name ?? user?.email ?? "Instructor";

  return (
    <>
      <header className="sticky top-0 z-40 w-full h-16 bg-surface border-b border-border-light">
        <div className="max-w-[1360px] h-full mx-auto px-4 sm:px-8 lg:px-10 flex items-center justify-between gap-4">
          {/* Brand + Primary Navigation */}
          <div className="flex items-center gap-8 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-2.5 shrink-0 text-text-primary hover:opacity-90 transition-opacity"
            >
              <BrandMark size={26} />
              <span className="text-[16px] font-semibold tracking-tight">
                Studento
              </span>
            </Link>

            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={[
                      "relative px-3 py-2 text-[14px] font-medium transition-colors rounded-md whitespace-nowrap",
                      active
                        ? "text-text-primary"
                        : "text-text-muted hover:text-text-primary",
                    ].join(" ")}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute left-3 right-3 -bottom-[13px] h-[2px] bg-primary" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {searchPlaceholder && (
              <div className="relative hidden sm:block">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                />
                <input
                  type="text"
                  placeholder={searchPlaceholder}
                  onChange={(e) => onSearch?.(e.target.value)}
                  className="h-9 bg-surface-container border border-border-light rounded-lg pl-9 pr-3 text-[14px] w-52 outline-none placeholder:text-text-muted"
                />
              </div>
            )}

            {rightContent}

            {/* 1-click theme switcher */}
            <button
              onClick={toggleDarkMode}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              title={darkMode ? "Light mode" : "Dark mode"}
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors cursor-pointer"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notifications */}
            <div className="relative" ref={notifsRef}>
              <button
                onClick={() => {
                  setShowNotifs((v) => !v);
                  setShowAvatar(false);
                }}
                aria-label="Notifications"
                className="relative w-9 h-9 inline-flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors cursor-pointer"
              >
                <Bell size={18} />
                {unread > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-white text-[10px] font-mono-tabular font-medium rounded-full flex items-center justify-center leading-none">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </button>

              {showNotifs && (
                <div className="max-sm:fixed max-sm:right-4 max-sm:top-18 sm:absolute sm:right-0 sm:top-full sm:mt-2 w-80 max-w-[calc(100vw-2rem)] modal-panel rounded-xl shadow-lg overflow-hidden z-91">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-border-light">
                    <span className="text-[13px] font-semibold text-text-primary">
                      Notifications
                    </span>
                    {notifications.length > 0 && (
                      <button
                        onClick={clearAll}
                        className="flex items-center gap-1 text-[12px] text-text-muted hover:text-error transition-colors cursor-pointer"
                      >
                        <Trash2 size={12} /> Clear all
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-border-light">
                    {notifications.length === 0 ? (
                      <p className="text-[13px] text-text-muted text-center py-8">
                        No notifications yet
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <NotificationItem
                          key={n.id}
                          n={n}
                          onDismiss={() => dismiss(n.id)}
                        />
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Settings */}
            <button
              onClick={() => {
                setShowSettings(true);
                setShowNotifs(false);
                setShowAvatar(false);
              }}
              aria-label="Settings"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors cursor-pointer"
            >
              <Settings size={18} />
            </button>

            {/* Account Avatar */}
            <div className="relative" ref={avatarRef}>
              <button
                onClick={() => {
                  setShowAvatar((v) => !v);
                  setShowNotifs(false);
                }}
                aria-label="Account menu"
                className="w-8 h-8 rounded-full bg-bg-dark dark:bg-primary text-[#f7f7f5] flex items-center justify-center text-[12px] font-mono-tabular font-medium hover:opacity-90 transition-opacity cursor-pointer"
              >
                {initials}
              </button>

              {showAvatar && (
                <div className="absolute right-0 top-full mt-2 w-60 modal-panel rounded-xl shadow-lg overflow-hidden z-91">
                  <div className="px-4 py-3 border-b border-border-light">
                    <p className="text-[14px] font-semibold text-text-primary truncate">
                      {displayName}
                    </p>
                    {user?.email && (
                      <p className="text-[12px] font-mono-tabular text-text-muted truncate mt-0.5">
                        {user.email}
                      </p>
                    )}
                  </div>
                  <div className="p-1.5">
                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium text-error hover:bg-error-light transition-colors cursor-pointer"
                    >
                      <LogOut size={15} />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-9 h-9 inline-flex items-center justify-center rounded-lg border border-border-light text-text-primary hover:bg-surface-container transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-screen editorial sheet */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-16 bottom-0 z-50 bg-surface md:hidden flex flex-col justify-between p-6 border-t border-border-light">
          <nav aria-label="Mobile navigation" className="divide-y divide-border-light border-b border-border-light">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "flex items-center justify-between h-14 text-[18px] font-medium transition-colors",
                    active ? "text-primary" : "text-text-primary",
                  ].join(" ")}
                >
                  <span>{item.label}</span>
                  {active && <span className="w-2 h-2 rounded-full bg-primary" />}
                </Link>
              );
            })}
          </nav>
          <p className="font-mono-tabular text-[12px] text-text-muted">
            Studento Education · Course workspace
          </p>
        </div>
      )}

      {showSettings && (
        <SettingsModal
          darkMode={darkMode}
          onToggleDarkMode={toggleDarkMode}
          onClose={() => setShowSettings(false)}
        />
      )}
    </>
  );
}
