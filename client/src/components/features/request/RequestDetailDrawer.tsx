import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription, DrawerFooter, DrawerClose } from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/useAuthStore';
import { useRespondRequest, useUpdateStatus } from '@/hooks/useRequests';
import type { RequestData } from '@/hooks/useRequests';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Clock, User, HeartHandshake, X } from 'lucide-react';
import { toast } from 'sonner';

interface RequestDetailDrawerProps {
  request: RequestData | null;
  isOpen: boolean;
  onClose: () => void;
}

export function RequestDetailDrawer({ request, isOpen, onClose }: RequestDetailDrawerProps) {
  const { user } = useAuthStore();
  const { mutateAsync: respondToRequest, isPending: isResponding } = useRespondRequest();
  const { mutateAsync: updateStatus, isPending: isUpdating } = useUpdateStatus();
  
  const [responseMsg, setResponseMsg] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [showRespondForm, setShowRespondForm] = useState(false);

  if (!request) return null;

  const isOwner = user?.id === request.user?._id;
  const isCompleted = request.status === 'completed';
  const hasResponded = request.responses.some(r => r.user === user?.id);

  const handleRespond = async () => {
    if (!responseMsg || !contactInfo) {
      toast.error('Please provide both message and contact info');
      return;
    }
    try {
      await respondToRequest({ id: request._id, message: responseMsg, contact: contactInfo });
      toast.success('Response sent!');
      setShowRespondForm(false);
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Failed to send response');
    }
  };

  const handleUpdateStatus = async (status: string) => {
    try {
      await updateStatus({ id: request._id, status });
      toast.success('Status updated');
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="bg-card max-h-[96vh] flex flex-col rounded-t-[2rem] border-border">
        
        {/* Header Image (Optional) */}
        {request.imageUrl && (
          <div className="relative w-full h-48 bg-muted shrink-0">
            <img src={request.imageUrl} alt={request.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent" />
            <DrawerClose className="absolute top-4 right-4 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center backdrop-blur-sm">
              <X className="h-5 w-5" />
            </DrawerClose>
          </div>
        )}

        <div className="overflow-y-auto px-6 py-4 flex-1">
          {!request.imageUrl && (
            <DrawerClose className="absolute top-4 right-4 w-8 h-8 bg-muted text-muted-foreground rounded-full flex items-center justify-center">
              <X className="h-5 w-5" />
            </DrawerClose>
          )}

          <div className="mb-6 mt-2">
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md border ${
                isCompleted ? 'bg-success/10 text-success border-success/20' :
                request.status === 'help_offered' ? 'bg-accent/20 text-accent-foreground border-accent/30' :
                'bg-primary/10 text-primary border-primary/20'
              }`}>
                {request.status.replace('_', ' ')}
              </span>
              <span className="text-xs text-muted-foreground flex items-center gap-1 font-medium">
                <Clock className="h-3 w-3" />
                {formatDistanceToNow(new Date(request.createdAt), { addSuffix: true })}
              </span>
            </div>
            <DrawerTitle className="text-2xl font-black text-primary leading-tight mb-3">
              {request.title}
            </DrawerTitle>
            <DrawerDescription className="text-foreground text-base leading-relaxed whitespace-pre-wrap">
              {request.description}
            </DrawerDescription>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-8">
            <div className="bg-background rounded-xl p-3 border border-border flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase">Posted by</div>
                <div className="text-sm font-bold text-primary truncate">{request.user?.name || 'Anonymous'}</div>
              </div>
            </div>
            <div className="bg-background rounded-xl p-3 border border-border flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <MapPin className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase">Location</div>
                <div className="text-sm font-bold text-primary truncate" title={request.location?.address || 'Nearby'}>
                  {request.location?.address || 'Nearby'}
                </div>
              </div>
            </div>
          </div>

          {/* Owner Actions */}
          {isOwner && (
            <div className="space-y-6">
              <h3 className="font-bold text-primary border-b border-border pb-2">Responses ({request.responses.length})</h3>
              {request.responses.length === 0 ? (
                <p className="text-muted-foreground text-sm italic">No responses yet. Hang tight!</p>
              ) : (
                <div className="space-y-3">
                  {request.responses.map(resp => (
                    <div key={resp._id} className="bg-background border border-border rounded-xl p-4 shadow-sm">
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-bold text-primary text-sm">
                          Helper: {typeof resp.user === 'object' ? resp.user.name : resp.user}
                        </div>
                        <div className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(resp.timestamp))} ago</div>
                      </div>
                      <p className="text-sm text-foreground mb-3">{resp.message}</p>
                      <div className="bg-muted/50 p-2 rounded-lg border border-border text-xs font-mono">
                        Contact: <span className="font-bold text-primary">{resp.contact}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Respond Form */}
          {showRespondForm && !isOwner && (
            <div className="bg-background border border-border p-5 rounded-2xl shadow-inner mt-4 animate-in slide-in-from-bottom-4 duration-300">
              <h3 className="font-bold text-primary mb-4 flex items-center gap-2">
                <HeartHandshake className="h-5 w-5" /> I can help!
              </h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Message</Label>
                  <Input 
                    value={responseMsg} 
                    onChange={e => setResponseMsg(e.target.value)} 
                    placeholder="I can bring this to you in 10 mins..."
                    className="bg-card"
                  />
                </div>
                <div className="space-y-2">
                  <Label>My Contact Info</Label>
                  <Input 
                    value={contactInfo} 
                    onChange={e => setContactInfo(e.target.value)} 
                    placeholder="Phone number, exact location, etc."
                    className="bg-card"
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" className="flex-1" onClick={() => setShowRespondForm(false)}>Cancel</Button>
                  <Button className="flex-1 font-bold shadow-sm" onClick={handleRespond} disabled={isResponding}>
                    {isResponding ? 'Sending...' : 'Send'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        <DrawerFooter className="border-t border-border bg-card px-6 py-4 mt-auto">
          {isOwner ? (
            <div className="flex gap-2 w-full">
              <Button 
                variant="outline" 
                className="flex-1 font-bold" 
                disabled={isUpdating || !isCompleted} 
                onClick={() => handleUpdateStatus('open')}
              >
                Reopen Request
              </Button>
              <Button 
                className="flex-1 bg-success hover:bg-success/90 text-success-foreground font-bold shadow-md" 
                disabled={isUpdating || isCompleted} 
                onClick={() => handleUpdateStatus('completed')}
              >
                Mark Complete
              </Button>
            </div>
          ) : (
            <>
              {!showRespondForm && !isCompleted && !hasResponded && (
                <Button size="lg" className="w-full h-14 text-lg font-bold shadow-md relative overflow-hidden group" onClick={() => setShowRespondForm(true)}>
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                  <HeartHandshake className="mr-2 h-5 w-5" />
                  I Can Help
                </Button>
              )}
              {hasResponded && (
                <div className="w-full p-4 bg-primary/10 text-primary font-bold text-center rounded-xl border border-primary/20">
                  You offered help for this request.
                </div>
              )}
            </>
          )}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
