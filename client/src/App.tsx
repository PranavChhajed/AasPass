import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useAuthStore } from './store/useAuthStore';
import { useLocationStore } from './store/useLocationStore';
import { AuthLayout } from './components/features/auth/AuthLayout';
import { LandingView } from './components/features/landing/LandingView';
import { AppLayout } from './components/layout/AppLayout';

// Features
import { MapView } from './components/features/map/MapView';
import { FeedView } from './components/features/feed/FeedView';
import { ActivityView } from './components/features/activity/ActivityView';
import { ProfileView } from './components/features/profile/ProfileView';

// Modals
import { CreateRequestModal } from './components/features/request/CreateRequestModal';
import { RequestDetailDrawer } from './components/features/request/RequestDetailDrawer';
import type { RequestData } from './hooks/useRequests';

const queryClient = new QueryClient();

export default function App() {
  const { user, checkAuth } = useAuthStore();
  const { fetchLocation } = useLocationStore();
  const [activeTab, setActiveTab] = useState<'map' | 'feed' | 'activity' | 'profile'>('map');
  const [showLanding, setShowLanding] = useState(window.location.hash !== '#login' && window.location.hash !== '#signup');
  
  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<RequestData | null>(null);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (user) {
      fetchLocation();
    }
  }, [user, fetchLocation]);

  if (!user) {
    if (showLanding) {
      return (
        <QueryClientProvider client={queryClient}>
          <LandingView onGetStarted={() => {
            window.location.hash = '#login';
            setShowLanding(false);
          }} />
          <Toaster position="top-center" />
        </QueryClientProvider>
      );
    }

    return (
      <QueryClientProvider client={queryClient}>
        <AuthLayout />
        <Toaster position="top-center" />
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <AppLayout 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        onCreateRequest={() => setIsCreateModalOpen(true)}
      >
        {activeTab === 'map' && <MapView onOpenDetail={(req) => setSelectedRequest(req)} />}
        {activeTab === 'feed' && <FeedView onOpenDetail={(req) => setSelectedRequest(req)} />}
        {activeTab === 'activity' && <ActivityView onOpenDetail={(req) => setSelectedRequest(req)} />}
        {activeTab === 'profile' && <ProfileView />}
      </AppLayout>

      {/* Overlays */}
      <CreateRequestModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
      />
      <RequestDetailDrawer 
        request={selectedRequest} 
        isOpen={!!selectedRequest} 
        onClose={() => setSelectedRequest(null)} 
      />

      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}
