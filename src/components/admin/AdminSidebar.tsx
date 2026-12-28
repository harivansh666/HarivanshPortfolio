"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard, FolderKanban, Briefcase,
  Layers, Settings, LogOut, ExternalLink, BookOpen, GraduationCap, ShoppingBag,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin",            label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/projects",   label: "Projects",  icon: FolderKanban,   exact: false },
  { href: "/admin/store",      label: "Store", icon: ShoppingBag,  exact: false },
  { href: "/admin/experience", label: "Experience",icon: Briefcase,      exact: false },
  { href: "/admin/education",  label: "Education", icon: GraduationCap,  exact: false },
  { href: "/admin/blog",       label: "Blog",      icon: BookOpen,       exact: false },
  { href: "/admin/skills",     label: "Skills",    icon: Layers,         exact: false },
  { href: "/admin/settings",   label: "Settings",  icon: Settings,       exact: false },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 flex-shrink-0 bg-surface border-r border-[rgba(255,255,255,0.05)] min-h-screen flex flex-col">
      <div className="p-5 border-b border-[rgba(255,255,255,0.05)]">
        <Link href="/admin">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-accent/20 border border-accent/30 flex items-center justify-center">
              <span className="text-accent-light font-mono text-xs font-bold">H</span>
            </div>
            <div>
              <p className="text-xs font-semibold text-text">Portfolio CMS</p>
              <p className="text-[10px] text-text-subtle">Admin Dashboard</p>
            </div>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-0.5">
        {navItems.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200",
                active
                  ? "bg-accent/10 text-accent-light border border-accent/15"
                  : "text-text-muted hover:text-text hover:bg-surface-2"
              )}
            >
              <item.icon size={15} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[rgba(255,255,255,0.05)] space-y-0.5">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-text-muted hover:text-text hover:bg-surface-2 transition-all duration-200"
        >
          <ExternalLink size={15} />
          View Site
        </a>
        <button
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-text-muted hover:text-danger hover:bg-danger/10 transition-all duration-200"
        >
          <LogOut size={15} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
