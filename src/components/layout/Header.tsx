import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ThemeToggle } from "./ThemeToggle";

export const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-14 sm:h-16 border-b border-border bg-card px-3 sm:px-4 lg:px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="ml-12 lg:ml-0">
        <h2 className="text-base sm:text-lg font-semibold text-foreground truncate">Welcome back!</h2>
      </div>
      
      <div className="flex items-center gap-2 sm:gap-4">
        <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
          <User className="w-4 h-4 flex-shrink-0" />
          <span className="truncate max-w-[120px] md:max-w-none">{user?.name}</span>
          <span className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary capitalize flex-shrink-0">
            {user?.role}
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleLogout}
          className="gap-1 sm:gap-2 h-8 sm:h-9 px-2 sm:px-3"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </header>
  );
};
