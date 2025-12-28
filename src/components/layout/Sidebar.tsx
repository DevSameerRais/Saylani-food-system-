import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Calendar,
  Package,
  MapPin,
  X,
  Menu,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import saylaniLogo from '@/assets/saylani-logo.png';
import { Button } from '@/components/ui/button';

// Preload the logo image to prevent flicker
const preloadedLogo = new Image();
preloadedLogo.src = saylaniLogo;

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', adminOnly: false },
  { icon: UserPlus, label: 'Register Beneficiary', path: '/register', adminOnly: false },
  { icon: Users, label: 'Beneficiaries', path: '/beneficiaries', adminOnly: true },
  { icon: Calendar, label: 'Scheduling', path: '/scheduling', adminOnly: true },
  { icon: Package, label: 'Distribution', path: '/distribution', adminOnly: false },
  { icon: MapPin, label: 'Distribution Centres', path: '/centres', adminOnly: true },
  // { icon: MapPin, label: 'Distribution Centres', path: '/centres', adminOnly: false }, // Commented out for staff
];

export const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const filteredNavItems = navItems.filter(
    item => !item.adminOnly || user?.role === 'admin'
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <Button
        variant="outline"
        size="icon"
        aria-label={isMobileOpen ? "Close menu" : "Open menu"}
        className="lg:hidden fixed top-2 left-2 sm:top-3 sm:left-3 z-50 h-10 w-10 rounded-lg shadow-lg bg-card text-foreground border-border hover:bg-accent hover:text-accent-foreground"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
      >
        {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </Button>

      {/* Overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-foreground/50 z-40 backdrop-blur-sm"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 h-full w-64 lg:w-72 bg-sidebar-background border-r border-border shadow-lg z-40 transform transition-transform duration-300 overflow-y-auto',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-3 sm:p-4 border-b border-sidebar-border">
            <div className="bg-sidebar-primary rounded-lg p-3 sm:p-4 w-full shadow-sm border border-sidebar-border">
              <img 
                src={saylaniLogo} 
                alt="Saylani Welfare" 
                className="w-full h-16 object-contain dark:filter dark:invert"
                loading="eager"
                decoding="sync"
              />
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-3 sm:p-4 space-y-1 overflow-y-auto">
            {filteredNavItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg transition-all text-sm sm:text-base',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                  )}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  <span className="font-medium truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Role Badge */}
          <div className="p-3 sm:p-4 border-t border-border mt-auto">
            <div className="px-4 py-2.5 sm:py-3 rounded-lg bg-primary text-primary-foreground text-center">
              <span className="text-xs sm:text-sm font-semibold capitalize">{user?.role} Mode</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
