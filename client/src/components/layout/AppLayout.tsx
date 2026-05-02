import React from 'react';
import { Home, Map as MapIcon, User, Plus, Compass } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface AppLayoutProps {
  children: React.ReactNode;
  activeTab: 'map' | 'feed' | 'activity' | 'profile';
  onTabChange: (tab: 'map' | 'feed' | 'activity' | 'profile') => void;
  onCreateRequest: () => void;
}

export function AppLayout({ children, activeTab, onTabChange, onCreateRequest }: AppLayoutProps) {
  return (
    <div className="flex flex-col h-[100dvh] bg-background text-foreground overflow-hidden w-full max-w-md mx-auto sm:border-x sm:border-border relative shadow-2xl">
      
      {/* Header */}
      <header className="h-14 flex items-center justify-between px-4 bg-card/80 backdrop-blur-md border-b border-border z-10 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-black italic shadow-sm">
            Aa
          </div>
          <span className="font-black text-xl tracking-tight text-primary">AasPaas</span>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 overflow-y-auto relative bg-background">
        {children}
      </main>

      {/* FAB - Create Request */}
      <div className="absolute bottom-20 right-4 z-40">
        <Button 
          size="icon" 
          className="h-14 w-14 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
          onClick={onCreateRequest}
        >
          <Plus className="h-6 w-6" />
        </Button>
      </div>

      {/* Bottom Navigation */}
      <nav className="h-16 bg-card/90 backdrop-blur-md border-t border-border flex justify-around items-center px-2 z-50 shrink-0 pb-safe">
        <NavItem 
          icon={<MapIcon className="h-5 w-5" />} 
          label="Map" 
          active={activeTab === 'map'} 
          onClick={() => onTabChange('map')} 
        />
        <NavItem 
          icon={<Compass className="h-5 w-5" />} 
          label="Feed" 
          active={activeTab === 'feed'} 
          onClick={() => onTabChange('feed')} 
        />
        <NavItem 
          icon={<Home className="h-5 w-5" />} 
          label="Activity" 
          active={activeTab === 'activity'} 
          onClick={() => onTabChange('activity')} 
        />
        <NavItem 
          icon={<User className="h-5 w-5" />} 
          label="Profile" 
          active={activeTab === 'profile'} 
          onClick={() => onTabChange('profile')} 
        />
      </nav>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors",
        active ? "text-primary" : "text-muted-foreground hover:text-primary/70"
      )}
    >
      <div className={cn(
        "flex items-center justify-center p-1 rounded-full transition-all duration-300",
        active ? "bg-primary/10 scale-110" : ""
      )}>
        {icon}
      </div>
      <span className={cn(
        "text-[10px] font-semibold transition-all",
        active ? "font-bold" : "font-medium"
      )}>
        {label}
      </span>
    </button>
  );
}
