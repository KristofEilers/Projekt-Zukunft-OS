"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  NotebookPen,
  Network,
  Briefcase,
  TrendingUp,
  MessagesSquare,
  Wrench,
  Route,
  UserRound,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";
import { GlobalSearch } from "./global-search";

type NavItem = { href: string; label: string; icon: LucideIcon };

const primary: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/journal", label: "Journal", icon: NotebookPen },
  { href: "/wissenssystem", label: "Wissenssystem", icon: Network },
  { href: "/beratungsfaelle", label: "Beratungsfälle", icon: Briefcase },
  { href: "/entwicklung", label: "Entwicklung", icon: TrendingUp },
];

const library: NavItem[] = [
  { href: "/fragenbibliothek", label: "Fragenbibliothek", icon: MessagesSquare },
  { href: "/methodenbibliothek", label: "Methodenbibliothek", icon: Wrench },
  { href: "/lernpfad", label: "Lernpfad", icon: Route },
];

const footer: NavItem[] = [
  { href: "/profil", label: "Profil", icon: UserRound },
  { href: "/einstellungen", label: "Einstellungen", icon: Settings },
];

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
        active
          ? "bg-accent font-medium text-accent-foreground"
          : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
      )}
    >
      <Icon className="size-4 shrink-0" />
      {item.label}
    </Link>
  );
}

export function AppSidebar() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r bg-card/40">
      <div className="px-5 py-6">
        <p className="text-sm font-semibold tracking-tight">Projekt Zukunft OS</p>
        <p className="text-xs text-muted-foreground">Dein persönliches System</p>
      </div>

      <GlobalSearch />

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-4">
        <div className="space-y-1">
          {primary.map((i) => (
            <NavLink key={i.href} item={i} active={isActive(i.href)} />
          ))}
        </div>
        <div className="space-y-1">
          <p className="px-3 pb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
            Bibliothek
          </p>
          {library.map((i) => (
            <NavLink key={i.href} item={i} active={isActive(i.href)} />
          ))}
        </div>
      </nav>

      <div className="space-y-1 border-t p-3">
        {footer.map((i) => (
          <NavLink key={i.href} item={i} active={isActive(i.href)} />
        ))}
        <ThemeToggle />
      </div>
    </aside>
  );
}
