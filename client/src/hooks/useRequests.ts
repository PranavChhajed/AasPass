import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '../services/apiClient';

export interface Location {
  type: string;
  coordinates: [number, number];
  address?: string;
}

export interface UserRef {
  _id: string;
  name: string;
}

export interface Response {
  _id: string;
  message: string;
  contact: string;
  user: string | UserRef;
  timestamp: string;
}

export interface RequestData {
  _id: string;
  title: string;
  description: string;
  imageUrl?: string;
  status: 'open' | 'help_offered' | 'completed';
  contactInfo: string;
  location: Location;
  user?: UserRef;
  responses: Response[];
  createdAt: string;
}

export function useNearbyRequests(lat?: number, lng?: number, radius = 5) {
  return useQuery({
    queryKey: ['requests', 'nearby', lat, lng, radius],
    queryFn: async () => {
      if (!lat || !lng) return [] as RequestData[];
      const res = await fetchClient(`/requests/nearby?lat=${lat}&lng=${lng}&radius=${radius}`);
      return res.data as RequestData[];
    },
    enabled: !!lat && !!lng,
    refetchInterval: 15000, // Refresh every 15 seconds for near real-time updates
  });
}

export function useMyRequests() {
  return useQuery({
    queryKey: ['requests', 'me'],
    queryFn: async () => {
      const res = await fetchClient(`/requests/me`);
      return res.data as { posted: RequestData[], helped: RequestData[] };
    },
    refetchInterval: 15000, // Refresh every 15 seconds
  });
}

export function useCreateRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      return await fetchClient(`/requests`, {
        method: 'POST',
        body: formData,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requests'] });
    },
  });
}

export function useRespondRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, message, contact }: { id: string; message: string; contact: string }) => {
      return await fetchClient(`/requests/${id}/respond`, {
        method: 'POST',
        body: JSON.stringify({ message, contact }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requests'] });
    },
  });
}

export function useUpdateStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return await fetchClient(`/requests/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requests'] });
    },
  });
}

export function useDeleteRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return await fetchClient(`/requests/${id}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requests'] });
    },
  });
}
