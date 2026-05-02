import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useDropzone } from 'react-dropzone';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCreateRequest } from '@/hooks/useRequests';
import { useLocationStore } from '@/store/useLocationStore';
import { toast } from 'sonner';
import { ImagePlus, MapPin, X } from 'lucide-react';

const createSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(50, 'Title too long'),
  description: z.string().min(10, 'Description must be at least 10 characters').max(500, 'Description too long'),
  contactInfo: z.string().min(5, 'Contact info is required'),
  address: z.string().optional(),
});

type CreateValues = z.infer<typeof createSchema>;

interface CreateRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateRequestModal({ isOpen, onClose }: CreateRequestModalProps) {
  const { position, fetchLocation } = useLocationStore();
  const { mutateAsync: createRequest, isPending } = useCreateRequest();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<CreateValues>({
    resolver: zodResolver(createSchema)
  });

  // Pre-fill the address when it becomes available
  useState(() => {
    if (position?.address) {
      setValue('address', position.address);
    }
  });

  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles[0]) {
      setFile(acceptedFiles[0]);
      setPreview(URL.createObjectURL(acceptedFiles[0]));
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024 // 5MB
  });

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    setPreview(null);
  };

  const onSubmit = async (data: CreateValues) => {
    if (!position) {
      toast.error('Location is required to post a request');
      fetchLocation();
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('contactInfo', data.contactInfo);
      formData.append('lat', position.lat.toString());
      formData.append('lng', position.lng.toString());
      if (data.address) {
        formData.append('address', data.address);
      } else if (position.address) {
        formData.append('address', position.address);
      }
      if (file) {
        formData.append('image', file);
      }

      await createRequest(formData);
      toast.success('Request posted successfully!');
      reset();
      setFile(null);
      setPreview(null);
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Failed to post request');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md bg-card w-[95vw] rounded-2xl p-0 overflow-hidden border-border max-h-[90dvh] flex flex-col">
        <div className="p-6 pb-2 border-b border-border bg-background/50 backdrop-blur-sm sticky top-0 z-10">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black text-primary">Need Help?</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Ask your neighbors. Keep it brief and clear.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="p-6 overflow-y-auto">
          <form id="create-request-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="title" className="font-bold text-primary">What do you need?</Label>
              <Input id="title" placeholder="e.g., Need jumper cables, Lost dog..." className="h-12 bg-background border-border" {...register('title')} />
              {errors.title && <p className="text-sm text-destructive font-medium">{errors.title.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="font-bold text-primary">Details</Label>
              <textarea 
                id="description" 
                placeholder="Give a bit more context..." 
                className="flex min-h-[100px] w-full rounded-md border border-border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                {...register('description')} 
              />
              {errors.description && <p className="text-sm text-destructive font-medium">{errors.description.message}</p>}
            </div>

            <div className="space-y-2">
              <Label className="font-bold text-primary">Photo (Optional)</Label>
              <div 
                {...getRootProps()} 
                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${
                  isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 bg-background/50'
                }`}
              >
                <input {...getInputProps()} />
                {preview ? (
                  <div className="relative w-full h-40 rounded-lg overflow-hidden group">
                    <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                    <button 
                      onClick={clearFile}
                      className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-4 space-y-2 text-muted-foreground">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-1">
                      <ImagePlus className="h-6 w-6 text-primary" />
                    </div>
                    <p className="text-sm font-medium">Tap to upload a photo</p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="font-bold text-primary">Location / Neighborhood</Label>
              <Input id="address" placeholder="e.g., Downtown, near Central Park" className="h-12 bg-background border-border" {...register('address')} />
              {errors.address && <p className="text-sm text-destructive font-medium">{errors.address.message}</p>}
              <p className="text-xs text-muted-foreground">We pre-filled this based on your GPS, but you can change it.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactInfo" className="font-bold text-primary">Contact Info (Visible only to helpers)</Label>
              <Input id="contactInfo" placeholder="Phone number, apt number, etc." className="h-12 bg-background border-border" {...register('contactInfo')} />
              {errors.contactInfo && <p className="text-sm text-destructive font-medium">{errors.contactInfo.message}</p>}
            </div>

            {!position && (
              <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-lg flex items-start gap-2">
                <MapPin className="h-5 w-5 shrink-0 mt-0.5" />
                <p>We need your location to post this so neighbors can find it. Please allow location access.</p>
              </div>
            )}
          </form>
        </div>

        <div className="p-4 border-t border-border bg-background/80 backdrop-blur-md sticky bottom-0 z-10 flex gap-3">
          <Button type="button" variant="outline" className="flex-1 h-12 font-bold" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="create-request-form" className="flex-1 h-12 font-bold shadow-md" disabled={isPending || !position}>
            {isPending ? 'Posting...' : 'Post Request'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
