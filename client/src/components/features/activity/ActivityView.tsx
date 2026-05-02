import { useMyRequests } from '@/hooks/useRequests';
import type { RequestData } from '@/hooks/useRequests';
import { format } from 'date-fns';
import { History, CheckCircle2, Clock } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';


interface ActivityViewProps {
  onOpenDetail: (req: RequestData) => void;
}

export function ActivityView({ onOpenDetail }: ActivityViewProps) {
  const { data: requestsData, isLoading, error } = useMyRequests();

  if (isLoading) {
    return (
      <div className="p-4 space-y-6 pt-8">
        <h2 className="text-2xl font-black text-primary mb-8">My Activity</h2>
        <div className="pl-6 space-y-8 relative">
          <div className="absolute left-10 top-0 bottom-0 w-0.5 bg-border rounded-full" />
          {[...Array(3)].map((_, i) => (
            <div key={i} className="relative">
              <Skeleton className="absolute -left-6 top-1 h-4 w-4 rounded-full" />
              <div className="pl-6 space-y-3">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-16 w-full rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center pt-20">
        <p className="text-destructive font-medium">Failed to load your activity.</p>
      </div>
    );
  }

  const posted = requestsData?.posted || [];
  const helped = requestsData?.helped || [];

  const renderTimeline = (requests: RequestData[], type: 'posted' | 'helped') => {
    if (requests.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center mb-4">
            <History className="h-8 w-8 text-muted-foreground/50" />
          </div>
          <p className="text-muted-foreground text-sm font-medium">
            No {type} requests yet.
          </p>
        </div>
      );
    }

    return (
      <div className="relative pl-6 mt-6">
        {/* Timeline Line */}
        <div className="absolute left-[7px] top-4 bottom-0 w-0.5 bg-border rounded-full" />
        
        <div className="space-y-6">
          {requests.map((req) => {
            const isCompleted = req.status === 'completed';
            const isHelping = req.status === 'help_offered';
            
            return (
              <div key={req._id} className="relative group">
                {/* Timeline Dot */}
                <div className={cn(
                  "absolute -left-[23.5px] top-4 h-[18px] w-[18px] rounded-full border-4 border-background shadow-sm transition-colors duration-300 z-10 flex items-center justify-center",
                  isCompleted ? "bg-success border-success/20" : 
                  isHelping ? "bg-accent border-accent/20" : 
                  "bg-primary border-primary/20"
                )}>
                  {isCompleted && <CheckCircle2 className="h-2.5 w-2.5 text-success-foreground absolute" />}
                </div>

                <div 
                  className={cn(
                    "relative overflow-hidden ml-4 bg-card border border-border rounded-xl p-4 shadow-sm transition-all duration-200 active:scale-[0.98] cursor-pointer",
                    isCompleted && "bg-success/5 border-success/20"
                  )}
                  onClick={() => onOpenDetail(req)}
                >
                  {isHelping && (
                    <div className="absolute top-0 right-0 w-14 h-14 overflow-hidden rounded-tr-xl">
                      <div className="absolute transform rotate-45 bg-accent text-accent-foreground text-[8px] font-bold py-0.5 right-[-30px] top-[12px] w-[100px] text-center shadow-sm z-10">
                        HELPING
                      </div>
                    </div>
                  )}
                  {isCompleted && (
                    <div className="absolute top-0 right-0 w-14 h-14 overflow-hidden rounded-tr-xl z-20">
                      <div className="absolute transform rotate-45 bg-indigo-600 text-white text-[8px] font-bold py-0.5 right-[-30px] top-[12px] w-[100px] text-center shadow-md">
                        DONE
                      </div>
                    </div>
                  )}
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-[1.05rem] text-primary leading-tight flex-1 pr-2">
                      {req.title}
                    </h3>
                    <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider bg-background px-2 py-1 rounded-md border border-border">
                      {req.status.replace('_', ' ')}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-3">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{format(new Date(req.createdAt), 'MMM d, h:mm a')}</span>
                  </div>

                  {type === 'posted' && req.responses.length > 0 && !isCompleted && (
                    <div className="border-t border-border/50 pt-3 mt-1 flex flex-col gap-2">
                      <span className="text-xs font-bold text-muted-foreground uppercase">Helpers</span>
                      <div className="flex flex-wrap gap-2">
                        {req.responses.map((resp, i) => (
                          <div key={i} className="flex items-center gap-1.5 bg-primary/5 px-2 py-1 rounded-md border border-primary/10">
                            <div className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center text-[8px] font-bold text-primary">
                              {typeof resp.user === 'object' && resp.user.name ? resp.user.name.charAt(0) : '?'}
                            </div>
                            <span className="text-xs font-bold text-primary truncate max-w-[100px]">
                              {typeof resp.user === 'object' ? resp.user.name : 'Unknown'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {type === 'helped' && (
                    <div className="border-t border-border/50 pt-3 mt-1 flex flex-col gap-1">
                      <span className="text-xs font-bold text-muted-foreground uppercase">Posted By</span>
                      <div className="flex items-center gap-1.5">
                        <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                          {req.user && typeof req.user === 'object' && req.user.name ? req.user.name.charAt(0) : '?'}
                        </div>
                        <span className="text-sm font-bold text-primary">
                          {req.user && typeof req.user === 'object' ? req.user.name : 'Unknown User'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 pt-8 pb-24 h-full flex flex-col">
      <h2 className="text-2xl font-black text-primary mb-6 tracking-tight">My Activity</h2>
      
      <Tabs defaultValue="posted" className="w-full flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-2 bg-muted/50 p-1 border border-border/50 rounded-xl">
          <TabsTrigger value="posted" className="rounded-lg font-bold data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm">
            Posted ({posted.length})
          </TabsTrigger>
          <TabsTrigger value="helped" className="rounded-lg font-bold data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm">
            Helped ({helped.length})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="posted" className="flex-1 mt-0">
          {renderTimeline(posted, 'posted')}
        </TabsContent>
        <TabsContent value="helped" className="flex-1 mt-0">
          {renderTimeline(helped, 'helped')}
        </TabsContent>
      </Tabs>
    </div>
  );
}
