import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useLocationStore } from '@/store/useLocationStore';
import { useNearbyRequests } from '@/hooks/useRequests';
import type { RequestData } from '@/hooks/useRequests';
import { Button } from '@/components/ui/button';

// Helper component to center map when location changes
function MapController({ center }: { center: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, 14);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center?.[0], center?.[1], map]);
  return null;
}

// Custom icons
const createIcon = (color: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512" width="32" height="32"><path fill="${color}" d="M172.3 501.7C27 291 0 269.4 0 192 0 86 86 0 192 0s192 86 192 192c0 77.4-27 99-172.3 309.7-9.5 13.8-29.9 13.8-39.5 0zM192 272c44.2 0 80-35.8 80-80s-35.8-80-80-80-80 35.8-80 80 35.8 80 80 80z"/></svg>`;
  return L.divIcon({
    html: svg,
    className: 'bg-transparent',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

const openIcon = createIcon('#EF4444'); // Red (Needs help)
const helpOfferedIcon = createIcon('#F59E0B'); // Amber (In progress)
const completedIcon = createIcon('#0b4530'); // Modern Green (Done)

interface MapViewProps {
  onOpenDetail: (req: RequestData) => void;
}

export function MapView({ onOpenDetail }: MapViewProps) {
  const { position, isLoading, error, fetchLocation } = useLocationStore();
  const { data: requests, refetch, isFetching } = useNearbyRequests(position?.lat, position?.lng, 5); // 5km

  if (isLoading && !position) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center space-y-4">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-muted-foreground font-medium animate-pulse">Locating you...</p>
      </div>
    );
  }

  if (error && !position) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center space-y-4">
        <div className="w-16 h-16 bg-destructive/10 text-destructive rounded-full flex items-center justify-center text-2xl mb-2">!</div>
        <p className="text-destructive font-medium">{error}</p>
        <Button onClick={fetchLocation} variant="outline">Try Again</Button>
      </div>
    );
  }

  const defaultCenter: [number, number] = position ? [position.lat, position.lng] : [0, 0];

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={defaultCenter}
        zoom={14}
        zoomControl={false}
        className="w-full h-full z-0"
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          attribution='&copy; OpenStreetMap &copy; CARTO'
          maxZoom={20}
        />
        <MapController center={position ? [position.lat, position.lng] : null} />

        {position && (
          <>
            <Circle
              center={[position.lat, position.lng]}
              radius={5000} // 5km
              pathOptions={{ color: '#2C4A34', fillColor: '#2C4A34', fillOpacity: 0.05, weight: 1 }}
            />
            <Marker
              position={[position.lat, position.lng]}
              icon={L.divIcon({
                html: '<div class="w-4 h-4 bg-primary border-2 border-white rounded-full shadow-md"></div>',
                className: 'bg-transparent',
                iconSize: [16, 16],
                iconAnchor: [8, 8],
              })}
            />
          </>
        )}

        {(requests || []).map((req: RequestData) => {
          let icon = openIcon;
          if (req.status === 'help_offered') icon = helpOfferedIcon;
          if (req.status === 'completed') icon = completedIcon;

          return (
            <Marker
              key={req._id}
              position={[req.location.coordinates[1], req.location.coordinates[0]]}
              icon={icon}
              eventHandlers={{
                click: () => onOpenDetail(req)
              }}
            >
              <Popup className="rounded-xl border-0 shadow-lg overflow-hidden">
                <div className="p-1 min-w-[140px] text-center">
                  <h3 className="font-bold text-sm text-primary mb-1">{req.title}</h3>
                  <Button size="sm" className="w-full mt-2 h-8 text-xs" onClick={() => onOpenDetail(req)}>
                    View Details
                  </Button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Map Controls Overlay */}
      <div className="absolute top-4 right-4 z-[400] flex flex-col gap-2">
        <Button
          size="icon"
          variant="secondary"
          className="h-10 w-10 rounded-full shadow-md bg-card/90 backdrop-blur-sm border border-border"
          onClick={() => fetchLocation()}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11" /></svg>
        </Button>
        <Button
          size="icon"
          variant="secondary"
          className="h-10 w-10 rounded-full shadow-md bg-card/90 backdrop-blur-sm border border-border"
          onClick={() => refetch()}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={isFetching ? "animate-spin" : ""}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
        </Button>
      </div>
    </div>
  );
}
