import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth, useTheme } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Moon, Sun, Bell, Rocket, LogOut, User as UserIcon, LayoutDashboard } from "lucide-react";
import { db } from "@/lib/mockData";
import { useEffect, useState } from "react";

export default function Navbar({ variant = "marketing" }) {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [notifs, setNotifs] = useState([]);

  useEffect(() => {
    if (user) setNotifs(db.getNotifications(user.id));
  }, [user]);

  const unread = notifs.filter((n) => !n.isRead).length;

  const navLinks =
    user?.role === "student"
      ? [{ to: "/jobs", label: "Jobs" }, { to: "/applications", label: "Applications" }, { to: "/profile", label: "Profile" }]
      : user?.role === "recruiter"
      ? [{ to: "/recruiter", label: "Dashboard" }, { to: "/recruiter/post", label: "Post a Job" }]
      : user?.role === "admin"
      ? [{ to: "/admin", label: "Admin" }]
      : [];

  return (
    <header className="glass sticky top-0 z-40" data-testid="main-navbar">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display font-semibold text-lg tracking-tight" data-testid="brand-logo">
          <span className="inline-flex w-8 h-8 items-center justify-center rounded-lg bg-foreground text-background">
            <Rocket className="w-4 h-4" />
          </span>
          LaunchPad
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {variant === "marketing" && !user && (
            <>
              <a href="#features" className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="nav-features">Features</a>
              <a href="#how" className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="nav-how">How it works</a>
              <a href="#pricing" className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="nav-pricing">For Recruiters</a>
            </>
          )}
          {user && navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `px-3 py-2 text-sm rounded-md transition-colors ${isActive ? "text-foreground bg-secondary" : "text-muted-foreground hover:text-foreground"}`
              }
              data-testid={`nav-${l.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme" data-testid="theme-toggle">
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>

          {user ? (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative" data-testid="notifications-btn">
                    <Bell className="w-4 h-4" />
                    {unread > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-accent" />
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                  <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {notifs.length === 0 && (
                    <div className="px-3 py-6 text-sm text-muted-foreground text-center">You're all caught up.</div>
                  )}
                  {notifs.slice(0, 6).map((n) => (
                    <DropdownMenuItem key={n.id} className="flex flex-col items-start gap-1 py-3" data-testid={`notif-${n.id}`}>
                      <span className="text-sm">{n.message}</span>
                      <span className="text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleString()}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-full p-1 hover:bg-secondary transition-colors" data-testid="user-menu">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={user.avatarUrl} alt={user.name} />
                      <AvatarFallback>{user.name?.[0]}</AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="font-medium">{user.name}</div>
                    <div className="text-xs text-muted-foreground capitalize">{user.role} · {user.email}</div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {user.role === "student" && (
                    <DropdownMenuItem onClick={() => navigate("/profile")} data-testid="menu-profile">
                      <UserIcon className="w-4 h-4 mr-2" /> Profile
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => navigate(user.role === "student" ? "/jobs" : user.role === "recruiter" ? "/recruiter" : "/admin")} data-testid="menu-dashboard">
                    <LayoutDashboard className="w-4 h-4 mr-2" /> Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => { logout(); navigate("/"); }} data-testid="menu-logout">
                    <LogOut className="w-4 h-4 mr-2" /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild data-testid="nav-login">
                <Link to="/login">Log in</Link>
              </Button>
              <Button asChild data-testid="nav-signup">
                <Link to="/signup">Get started</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
