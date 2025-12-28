import { Link, useLocation } from "wouter";
import { useUser, useLogout } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  GraduationCap, 
  Award, 
  Settings, 
  LogOut, 
  Menu,
  ShieldCheck,
  User as UserIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import clsx from "clsx";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Trainings", href: "/trainings", icon: GraduationCap },
  { label: "Promotions", href: "/promotions", icon: Award },
];

const ADMIN_ITEMS = [
  { label: "Staff Panel", href: "/staff", icon: ShieldCheck },
];

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: user } = useUser();
  const { mutate: logout } = useLogout();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const NavContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-2 py-4 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-blue-600 flex items-center justify-center shadow-lg shadow-primary/20">
          <Settings className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="font-display font-bold text-lg leading-tight">RankManager</h1>
          <p className="text-xs text-muted-foreground">Staff Dashboard</p>
        </div>
      </div>

      <nav className="space-y-1 flex-1">
        <div className="px-2 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Main</div>
        {NAV_ITEMS.map((item) => (
          <Link key={item.href} href={item.href} className={clsx(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
            location === item.href 
              ? "bg-primary/10 text-primary shadow-sm" 
              : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
          )}>
            <item.icon className="w-4 h-4" />
            {item.label}
          </Link>
        ))}

        {user?.role === "admin" && (
          <>
            <div className="px-2 mt-6 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Admin</div>
            {ADMIN_ITEMS.map((item) => (
              <Link key={item.href} href={item.href} className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                location === item.href 
                  ? "bg-primary/10 text-primary shadow-sm" 
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}>
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
          </>
        )}
      </nav>

      <div className="pt-4 border-t border-white/5 mt-auto">
        <div className="flex items-center gap-3 px-3 py-3 mb-2 rounded-xl bg-white/5 border border-white/5">
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.username} className="w-9 h-9 rounded-lg bg-background" />
          ) : (
            <div className="w-9 h-9 rounded-lg bg-background flex items-center justify-center">
              <UserIcon className="w-5 h-5 text-muted-foreground" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.displayName || user?.username}</p>
            <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          onClick={() => logout()}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 border-r border-white/5 p-4 sticky top-0 h-screen overflow-y-auto">
        <NavContent />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
        <SheetContent side="left" className="p-4 w-72 bg-card border-r border-white/10">
          <NavContent />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 border-b border-white/5 flex items-center px-4 lg:hidden bg-background/80 backdrop-blur-md sticky top-0 z-50">
          <Button variant="ghost" size="icon" onClick={() => setIsMobileOpen(true)}>
            <Menu className="w-5 h-5" />
          </Button>
          <span className="ml-3 font-display font-semibold">RankManager</span>
        </header>

        <div className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full animate-in">
          {children}
        </div>
      </main>
    </div>
  );
}
