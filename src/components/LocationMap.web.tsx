
import {
  MapContainer,
  TileLayer,
  Circle,
  CircleMarker,
  useMap,
  useMapEvents,
} from 'react-leaflet';

import 'leaflet/dist/leaflet.css';

type Location = {
  latitude: number;
  longitude: number;
};

type LocationMapProps = {
  location: Location;
  radius: number;
  onSelect: (location: Location) => void;
};

function MapController({ location }: { location: Location }) {
  const map = useMap();

  map.setView(
    [location.latitude, location.longitude],
    map.getZoom()
  );

  return null;
}

function MapClickHandler({
  onSelect,
}: {
  onSelect: (location: Location) => void;
}) {
  useMapEvents({
    click(event) {
      onSelect({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      });
    },
  });

  return null;
}

export default function LocationMap({
  location,
  radius,
  onSelect,
}: LocationMapProps) {
  return (
    <div
      style={{
        width: '100%',
        height: 350,
        overflow: 'hidden',
        borderRadius: 10,
      }}
    >
      <MapContainer
        center={[
          location.latitude,
          location.longitude,
        ]}
        zoom={14}
        style={{
          width: '100%',
          height: '100%',
        }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController location={location} />

        <MapClickHandler onSelect={onSelect} />

        <Circle
          center={[
            location.latitude,
            location.longitude,
          ]}
          radius={radius}
          pathOptions={{
            color: '#2563eb',
            fillColor: '#3b82f6',
            fillOpacity: 0.2,
          }}
        />

        <CircleMarker
          center={[
            location.latitude,
            location.longitude,
          ]}
          radius={7}
          pathOptions={{
            color: '#ffffff',
            fillColor: '#2563eb',
            fillOpacity: 1,
            weight: 2,
          }}
        />
      </MapContainer>
    </div>
  );
}
