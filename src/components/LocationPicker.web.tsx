
import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';

type Location = {
  latitude: number;
  longitude: number;
};

type LocationMapProps = {
  location: Location;
  radius: number;
  onSelect: (location: Location) => void;
};

const DEFAULT_LOCATION: Location = {
  latitude: 13.7563,
  longitude: 100.5018,
};

export default function LocationPicker() {
  const [location, setLocation] =
    useState<Location>(DEFAULT_LOCATION);

  const [radius, setRadius] = useState(1000);

  const [MapComponent, setMapComponent] =
    useState<ComponentType<LocationMapProps> | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');


  useEffect(() => {
    getCurrentLocation();
  }, []);


  useEffect(() => {
    import('./LocationMap.web').then((module) => {
      setMapComponent(() => module.default);
    });
  }, []);

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported.');
      return;
    }

    setLoading(true);
    setError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });

        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
  }

  function handleLocationSelect(newLocation: Location) {
    setLocation(newLocation);
  }

  return (
    <div style={{ width: '100%' }}>
      <h3>Select Location</h3>

      <button
        onClick={getCurrentLocation}
        disabled={loading}
      >
        {loading ? 'Locating...' : 'Use my location'}
      </button>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {MapComponent && (
        <MapComponent
          location={location}
          radius={radius}
          onSelect={handleLocationSelect}
        />
      )}

      <div style={{ marginTop: 16 }}>
        <label>
          Search radius: {radius} m
        </label>

        <input
          type="range"
          min={100}
          max={5000}
          step={100}
          value={radius}
          onChange={(event) =>
            setRadius(Number(event.target.value))
          }
          style={{ width: '100%' }}
        />
      </div>

      <p>
        Latitude: {location.latitude.toFixed(6)}
      </p>

      <p>
        Longitude: {location.longitude.toFixed(6)}
      </p>
    </div>
  );
}
