import { create } from 'zustand';

interface Position {
  lat: number;
  lng: number;
  address?: string;
}

interface LocationState {
  position: Position | null;
  error: string | null;
  isLoading: boolean;
  setPosition: (pos: Position) => void;
  setError: (error: string) => void;
  fetchLocation: () => void;
}

export const useLocationStore = create<LocationState>((set) => ({
  position: null,
  error: null,
  isLoading: true,
  setPosition: (pos) => set({ position: pos, error: null, isLoading: false }),
  setError: (error) => set({ error, isLoading: false }),
  fetchLocation: () => {
    set({ isLoading: true, error: null });
    if (!navigator.geolocation) {
      set({ error: 'Geolocation is not supported by your browser', isLoading: false });
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        let address = '';
        
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
          const data = await res.json();
          if (data && data.display_name) {
            // Simplify address to just neighborhood/suburb and city if possible
            address = data.address?.suburb || data.address?.neighbourhood || data.address?.city || data.display_name.split(',')[0];
          }
        } catch (e) {
          console.warn("Reverse geocoding failed", e);
        }

        set({ 
          position: { lat, lng, address },
          isLoading: false 
        });
      },
      (err) => {
        let msg = "Could not get location.";
        if (err.code === 1) msg = "Please allow location access to use AasPaas.";
        if (err.code === 2) msg = "Location unavailable. Check GPS.";
        if (err.code === 3) msg = "Location request timed out.";
        set({ error: msg, isLoading: false });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }
}));
