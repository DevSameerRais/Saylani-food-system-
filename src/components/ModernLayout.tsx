import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    Package,
    Settings,
    LogOut,
    Menu,
    X,
    Bell,
    Search,
    UserPlus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import adminAvatar from "@/assets/admin-avatar.png";

const SidebarItem = ({ icon: Icon, label, path, isActive }: { icon: any, label: string, path: string, isActive: boolean }) => (
    <Link
        to={path}
        className={cn(
            "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden",
            isActive
                ? "bg-primary text-white shadow-lg shadow-primary/25"
                : "text-muted-foreground hover:bg-white/5 hover:text-white"
        )}
    >
        <div className={cn("absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 transition-opacity", isActive && "opacity-100")} />
        <Icon className="w-5 h-5 relative z-10" />
        <span className="font-medium relative z-10">{label}</span>
        {isActive && (
            <div className="absolute right-2 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
        )}
    </Link>
);

import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

// ...

export const ModernLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const location = useLocation();
    const { logout, user } = useAuth(); // Get auth context
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            navigate("/login");
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    // Filter navigation based on role
    const allNavItems = [
        { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard", roles: ['admin'] },
        { icon: Users, label: "Beneficiaries", path: "/beneficiaries", roles: ['admin'] },
        { icon: Package, label: "Distribution", path: "/distribution", roles: ['admin', 'staff'] },
        { icon: Menu, label: "Centres", path: "/centres", roles: ['admin'] },
        { icon: Settings, label: "Scheduling", path: "/scheduling", roles: ['admin'] },
        { icon: UserPlus, label: "Register", path: "/register", roles: ['admin', 'staff'] },
    ];

    const navItems = allNavItems.filter(item => {
        if (!user) return false;
        if (user.role === 'admin') return true;
        // Staff only sees Register and Distribution
        if (user.role === 'staff') {
            return item.path === '/register' || item.path === '/distribution';
        }
        return false;
    });

    const isMobile = window.innerWidth < 768; // Simple check, or could use a hook

    const handleNavClick = () => {
        if (window.innerWidth < 768) {
            setIsSidebarOpen(false);
        }
    };

    return (
        <div className="min-h-screen flex p-4 gap-4 overflow-hidden relative bg-background">
            {/* Mobile Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={cn(
                    "glass-card rounded-3xl flex flex-col transition-all duration-500 ease-out z-50",
                    "fixed inset-y-4 left-4 h-[calc(100vh-2rem)] md:relative md:inset-auto md:h-auto", // Fixed on mobile
                    isSidebarOpen ? "w-72 translate-x-0" : "w-0 -translate-x-full md:w-20 md:translate-x-0 opacity-0 md:opacity-100 pointer-events-none md:pointer-events-auto"
                )}
            >
                <div className="p-6 flex items-center gap-3 border-b border-white/5">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/20">
                        <span className="text-white font-bold text-xl">S</span>
                    </div>
                    {isSidebarOpen && (
                        <div className="flex flex-col animate-fade-in">
                            <span className="font-bold text-lg tracking-tight">Saylani</span>
                            <span className="text-xs text-muted-foreground uppercase tracking-wider">Welfare</span>
                        </div>
                    )}
                    {/* Mobile Close Button */}
                    <Button variant="ghost" size="icon" className="ml-auto md:hidden text-muted-foreground" onClick={() => setIsSidebarOpen(false)}>
                        <X className="w-5 h-5" />
                    </Button>
                </div>

                <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
                    {navItems.map((item) => (
                        <div key={item.path} onClick={handleNavClick}>
                            <SidebarItem
                                icon={item.icon}
                                label={isSidebarOpen ? item.label : ""}
                                path={item.path}
                                isActive={location.pathname === item.path}
                            />
                        </div>
                    ))}
                </nav>

                <div className="p-4 border-t border-white/5">
                    <div className={cn("glass rounded-xl p-4 flex items-center gap-3", !isSidebarOpen && "justify-center p-2")}>
                        <Avatar className="h-10 w-10 border-2 border-primary/20">
                            <AvatarImage src={adminAvatar} />
                            <AvatarFallback>AD</AvatarFallback>
                        </Avatar>
                        {isSidebarOpen && (
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{user?.name || "Admin User"}</p>
                                <p className="text-xs text-muted-foreground truncate">{user?.email || "admin@saylani.com"}</p>
                            </div>
                        )}
                        {isSidebarOpen && (
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-white" onClick={handleLogout}>
                                <LogOut className="h-4 w-4" />
                            </Button>
                        )}
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 gap-4 h-[calc(100vh-2rem)] transition-all duration-300">
                {/* Topbar */}
                <header className="glass-card h-20 rounded-3xl flex items-center justify-between px-6 shrink-0">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="md:hidden">
                            <Menu className="w-5 h-5" />
                        </Button>
                        <div className="relative hidden sm:block w-96">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                placeholder="Search anything..."
                                className="pl-10 bg-white/5 border-white/10 focus-visible:ring-primary/50 text-white placeholder:text-muted-foreground/50 rounded-xl"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="icon" className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10 hover:text-white">
                            <Bell className="w-5 h-5" />
                        </Button>
                    </div>
                </header>

                {/* Page Content */}
                <div className="flex-1 glass-card rounded-3xl p-6 overflow-y-auto custom-scrollbar relative">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};
