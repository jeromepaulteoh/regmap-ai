"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Inbox,
  CloudUpload,
  ScrollText,
  ScaleIcon,
  FileText,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Globe,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { WorkflowStrip } from "@/components/workflow-strip";

const NAV_ITEMS = [
  { href: "/", label: "My Queue", icon: Inbox },
  { href: "/sources", label: "Sources & Ingestion", icon: CloudUpload },
  { href: "/review", label: "Document Review", icon: ScrollText },
  { href: "/gaps", label: "Gap Analysis", icon: ScaleIcon },
  { href: "/report", label: "Report & Export", icon: FileText },
  { href: "/extension", label: "Browser Extension", icon: Globe },
];

const STORAGE_KEY = "regmap.sidebar.collapsed";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);

  // Hydrate from localStorage after mount to avoid SSR mismatch.
  React.useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "true") setCollapsed(true);
    } catch {
      /* localStorage unavailable — fall back to default */
    }
  }, []);

  const toggle = React.useCallback(() => {
    setCollapsed((c) => {
      const next = !c;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  return (
    <div className="flex min-h-screen p-3 md:p-4 gap-3 md:gap-4">
      {/* Left rail — dark slab, Intelly-style */}
      <aside
        className={cn(
          "hidden md:flex flex-col shrink-0 rounded-2xl bg-sidebar text-sidebar-text shadow-[0_4px_24px_-12px_rgba(15,23,42,0.18)] transition-[width] duration-200 ease-out",
          collapsed ? "w-[68px]" : "w-[244px]",
        )}
      >
        <div
          className={cn(
            "pt-6 pb-5 flex items-center gap-2.5",
            collapsed ? "px-3 justify-center" : "px-5 justify-between",
          )}
        >
          <Link
            href="/"
            className={cn(
              "flex items-center gap-2.5 min-w-0",
              collapsed && "justify-center",
            )}
            title={collapsed ? "RegMap AI · RDTII Navigator" : undefined}
          >
            <div className="h-9 w-9 rounded-xl bg-white/95 grid place-items-center shrink-0">
              <ShieldCheck className="h-5 w-5 text-sidebar" strokeWidth={2.5} />
            </div>
            {!collapsed && (
              <div className="leading-tight min-w-0">
                <div className="text-[15px] font-semibold tracking-tight text-sidebar-text truncate">
                  RegMap AI
                </div>
                <div className="text-[10.5px] text-sidebar-text-muted uppercase tracking-[0.14em] truncate">
                  RDTII Navigator
                </div>
              </div>
            )}
          </Link>
          {!collapsed && (
            <button
              onClick={toggle}
              className="h-7 w-7 grid place-items-center rounded-md text-sidebar-text-muted hover:text-sidebar-text hover:bg-white/[0.06] transition-colors"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="px-3 pb-3">
            <button
              onClick={toggle}
              className="w-full h-8 grid place-items-center rounded-xl text-sidebar-text-muted hover:text-sidebar-text hover:bg-white/[0.06] transition-colors"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        <nav className={cn("flex-1 pb-4", collapsed ? "px-2" : "px-3")}>
          <NavGroup
            items={NAV_ITEMS}
            pathname={pathname}
            collapsed={collapsed}
          />
        </nav>

        <div className={cn("pb-4", collapsed ? "px-2" : "px-3")}>
          <div
            className={cn(
              "rounded-xl bg-sidebar-elevated",
              collapsed ? "p-2 grid place-items-center" : "px-3 py-2.5",
            )}
            title={collapsed ? "Raphael Lim · Compliance Lawyer · Lead" : undefined}
          >
            <div className={cn("flex items-center gap-2.5", collapsed && "justify-center")}>
              <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[#fbcfe8] to-[#f9a8d4] grid place-items-center text-[11px] font-semibold text-[#1a1a1a] shrink-0">
                RL
              </div>
              {!collapsed && (
                <div className="leading-tight min-w-0">
                  <div className="text-[12.5px] font-medium text-sidebar-text truncate">
                    Raphael Lim
                  </div>
                  <div className="text-[10.5px] text-sidebar-text-muted truncate">
                    Compliance Lawyer · Lead
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Right side — the white "slab" */}
      <div className="flex-1 flex flex-col min-w-0 rounded-2xl bg-bg-elevated border border-border shadow-[0_4px_24px_-12px_rgba(15,23,42,0.10)] overflow-hidden">
        <WorkflowStrip />

        <main className="flex-1 px-6 py-6 overflow-y-auto">{children}</main>

        <footer className="px-6 py-3 border-t border-border text-[11px] text-text-dim flex items-center justify-between">
          <span>
            AI-generated outputs require lawyer review before publication. No final legal advice
            is rendered without sign-off.
          </span>
          <span>RegMap AI · Apache 2.0 · Self-hostable</span>
        </footer>
      </div>
    </div>
  );
}

function NavGroup({
  items,
  pathname,
  collapsed,
}: {
  items: { href: string; label: string; icon: LucideIcon }[];
  pathname: string;
  collapsed: boolean;
}) {
  return (
    <div>
      <div className="space-y-0.5">
        {items.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center rounded-xl text-[13px] transition-colors",
                collapsed
                  ? "h-10 w-full justify-center"
                  : "gap-3 px-3 py-2",
                active
                  ? "bg-sidebar-active text-sidebar-active-text font-medium"
                  : "text-sidebar-text-muted hover:text-sidebar-text hover:bg-white/[0.04]",
              )}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
