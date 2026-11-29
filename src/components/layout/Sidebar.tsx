"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Calendar,
  GraduationCap,
  ChevronLeft,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import BrandMark from "@/components/ui/BrandMark";

type NavIcon = ComponentType<{ size?: number; strokeWidth?: number }>;

const navItems: { href: string; label: string; icon: NavIcon }[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/lessons", label: "Lessons", icon: Calendar },
  { href: "/homework", label: "Homework", icon: ClipboardList },
  { href: "/groups", label: "Groups", icon: Users },
  { href: "/students", label: "Students", icon: GraduationCap },
];

function NavLink({
  href,
  label,
  Icon,
  active,
  showLabels,
  onClick,
}: {
  href: string;
  label: string;
  Icon: NavIcon;
  active: boolean;
  showLabels: boolean;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={[
        "flex items-center rounded-lg text-[14px] font-medium transition-colors duration-150",
        showLabels ? "gap-3 px-3.5 py-2.5" : "justify-center px-2 py-2.5",
        active
          ? "bg-primary text-white"
          : "text-[#b8b8b2] hover:text-[#f7f7f5] hover:bg-white/6",
      ].join(" ")}
    >
      <Icon size={18} strokeWidth={1.75} />
      <span className={showLabels ? "" : "hidden"}>{label}</span>
    </Link>
  );
}

export default function Sidebar({
  collapsed,
  mobileOpen,
  onToggleCollapsed,
  onCloseMobile,
}: {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapsed: () => void;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const showLabels = mobileOpen || !collapsed;

  return (
    <aside
      className={[
        "app-sidebar fixed left-0 top-0 dvh-screen bg-bg-dark border-r border-border-dark flex flex-col py-5 z-50 transition-all duration-200",
        mobileOpen
          ? "translate-x-0 md:translate-x-0"
          : "-translate-x-full md:translate-x-0",
        collapsed ? "md:w-18" : "md:w-sidebar",
        "w-sidebar",
      ].join(" ")}
    >
      {/* Header */}
      <div
        className={[
          "flex items-center gap-2.5 px-4 mb-6",
          showLabels ? "justify-between" : "justify-center",
        ].join(" ")}
      >
        <div className={showLabels ? "flex items-center gap-2.5 min-w-0" : "md:hidden flex items-center gap-2.5 min-w-0"}>
          <BrandMark size={28} />
          <div className="min-w-0">
            <h1 className="text-[16px] font-semibold leading-tight text-[#f7f7f5] truncate">
              Studento
            </h1>
            <p className="text-[12px] text-[#8f8f89] truncate">
              Course workspace
            </p>
          </div>
        </div>
        <button
          onClick={onToggleCollapsed}
          className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#8f8f89] hover:text-[#f7f7f5] hover:bg-white/8 transition-colors shrink-0 cursor-pointer"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
        <button
          onClick={onCloseMobile}
          className="inline-flex md:hidden items-center justify-center w-9 h-9 rounded-lg text-[#8f8f89] hover:text-[#f7f7f5] hover:bg-white/8 transition-colors shrink-0 cursor-pointer"
          aria-label="Close sidebar"
        >
          <ChevronLeft size={18} />
        </button>
      </div>

      {/* Main nav */}
      <nav aria-label="Primary navigation" className="flex-1 space-y-1 px-3 overflow-y-auto">
        {showLabels && (
          <p className="px-3 pb-1.5 text-[12px] font-medium text-[#8f8f89]">
            Workspace
          </p>
        )}
        {navItems.map(({ href, label, icon: Icon }) => (
          <NavLink
            key={href}
            href={href}
            label={label}
            Icon={Icon}
            active={pathname === href}
            showLabels={showLabels}
            onClick={onCloseMobile}
          />
        ))}
      </nav>
    </aside>
  );
}
