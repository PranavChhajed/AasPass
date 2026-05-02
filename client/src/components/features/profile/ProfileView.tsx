import { useAuthStore } from '@/store/useAuthStore';
import { useMyRequests } from '@/hooks/useRequests';
import { format } from 'date-fns';
import { LogOut, Award, HeartHandshake, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ProfileView() {
  const { user, logout } = useAuthStore();
  const { data: requests } = useMyRequests();

  if (!user) return null;
  
  const postedCount = requests?.posted?.length || 0;
  const helpedCount = requests?.helped?.length || 0;

  return (
    <div className="flex flex-col items-center p-6 pt-12 pb-24">
      {/* Avatar */}
      <div className="w-28 h-28 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-5xl font-black italic shadow-xl mb-6 border-4 border-background">
        {user.name.charAt(0).toUpperCase()}
      </div>
      
      {/* User Info */}
      <h2 className="text-3xl font-black text-primary tracking-tight mb-1">{user.name}</h2>
      <p className="text-muted-foreground font-medium mb-8">{user.email}</p>
      
      {/* Stats Grid */}
      <div className="w-full grid grid-cols-2 gap-4 mb-10">
        <div className="bg-card border border-border rounded-2xl p-5 shadow-sm text-center">
          <div className="mx-auto w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-3">
            <HeartHandshake className="h-5 w-5 text-primary" />
          </div>
          <div className="text-3xl font-black text-primary mb-1">
            {postedCount}
          </div>
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
            Requests Made
          </div>
        </div>
        
        <div className="bg-card border border-border rounded-2xl p-5 shadow-sm text-center">
          <div className="mx-auto w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center mb-3">
            <Award className="h-5 w-5 text-primary" />
          </div>
          <div className="text-3xl font-black text-primary mb-1">
            {helpedCount}
          </div>
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
            People Helped
          </div>
        </div>
      </div>
      
      {/* Meta Info */}
      <div className="w-full bg-card border border-border rounded-2xl p-1 shadow-sm mb-8">
        <div className="flex items-center gap-3 p-4 border-b border-border">
          <MapPin className="h-5 w-5 text-muted-foreground" />
          <div className="flex-1">
            <div className="text-sm font-bold text-primary">Current Location</div>
            <div className="text-xs text-muted-foreground">Dynamic based on GPS</div>
          </div>
        </div>
        <div className="flex items-center gap-3 p-4">
          <Award className="h-5 w-5 text-muted-foreground" />
          <div className="flex-1">
            <div className="text-sm font-bold text-primary">Member Since</div>
            <div className="text-xs text-muted-foreground">
              {user.createdAt ? format(new Date(user.createdAt), 'MMMM yyyy') : 'Recently'}
            </div>
          </div>
        </div>
      </div>
      
      {/* Logout */}
      <Button 
        variant="outline" 
        size="lg" 
        className="w-full text-destructive border-destructive/20 hover:bg-destructive/10 hover:text-destructive h-14 font-bold rounded-xl"
        onClick={logout}
      >
        <LogOut className="mr-2 h-5 w-5" />
        Log Out
      </Button>
    </div>
  );
}
