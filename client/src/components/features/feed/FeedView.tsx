import { useLocationStore } from '@/store/useLocationStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useNearbyRequests } from '@/hooks/useRequests';
import type { RequestData } from '@/hooks/useRequests';
import { formatDistanceToNow } from 'date-fns';
import { Compass, Users, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

interface FeedViewProps {
  onOpenDetail: (req: RequestData) => void;
}

export function FeedView({ onOpenDetail }: FeedViewProps) {
  const { position } = useLocationStore();
  const { user } = useAuthStore();
  const { data: requests, isLoading, error } = useNearbyRequests(position?.lat, position?.lng, 5);
  
  const feedRequests = (requests || []).filter((req: RequestData) => {
    // If user is populated as an object, check _id
    const ownerId = typeof req.user === 'object' ? req.user?._id : req.user;
    return ownerId !== user?.id;
  });

  if (isLoading) {
    return (
      <div className="p-4 space-y-4 pt-8">
        <h2 className="text-2xl font-black text-primary mb-6">Nearby Requests</h2>
        {[...Array(4)].map((_, i) => (
          <div key={i} className="p-4 rounded-xl border border-border bg-card shadow-sm space-y-3">
            <div className="flex justify-between">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <Skeleton className="h-4 w-1/3" />
            <div className="pt-2 border-t border-border mt-4">
              <Skeleton className="h-9 w-full rounded-md" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center pt-20">
        <p className="text-destructive font-medium">Failed to load nearby requests.</p>
      </div>
    );
  }

  if (!feedRequests || feedRequests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] p-6 text-center">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
          <Compass className="h-8 w-8 text-primary" />
        </div>
        <h3 className="text-xl font-bold text-primary mb-2">It's quiet here...</h3>
        <p className="text-muted-foreground max-w-[250px]">
          There are no active requests in your 5km radius. 
          Check back later or be the first to ask for help!
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 pt-8 pb-24">
      <h2 className="text-2xl font-black text-primary mb-6 tracking-tight">Nearby Requests</h2>
      <div className="space-y-4">
        {feedRequests.map((req: RequestData) => (
          <div 
            key={req._id} 
            className="group relative bg-card border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-200 active:scale-[0.98] overflow-hidden"
            onClick={() => onOpenDetail(req)}
          >
            {req.status === 'help_offered' && (
              <div className="absolute top-0 right-0 w-16 h-16 overflow-hidden rounded-tr-xl">
                <div className="absolute transform rotate-45 bg-accent text-accent-foreground text-[10px] font-bold py-1 right-[-35px] top-[15px] w-[120px] text-center shadow-sm z-10">
                  HELPING
                </div>
              </div>
            )}
            {req.status === 'completed' && (
              <div className="absolute top-0 right-0 w-16 h-16 overflow-hidden rounded-tr-xl z-20">
                <div className="absolute transform rotate-45 bg-indigo-600 text-white text-[10px] font-bold py-1 right-[-35px] top-[15px] w-[120px] text-center shadow-md">
                  DONE
                </div>
              </div>
            )}
            
            <div className="pr-10">
              <h3 className="font-bold text-[1.1rem] text-primary leading-tight mb-2 line-clamp-2">
                {req.title}
              </h3>
              
              <div className="flex items-center gap-3 text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  <span className="truncate max-w-[150px]" title={req.location?.address || 'Nearby'}>
                    {req.location?.address || 'Nearby'}
                  </span>
                </div>
                <span>•</span>
                <span>{formatDistanceToNow(new Date(req.createdAt), { addSuffix: true })}</span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-3 mt-1">
              <div className="flex items-center gap-1.5 text-sm font-medium text-primary/80">
                <Users className="h-4 w-4" />
                <span>{req.responses.length} responses</span>
              </div>
              <Button size="sm" variant="ghost" className="h-8 font-semibold text-primary hover:bg-primary/5">
                View &rarr;
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
