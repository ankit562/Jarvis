import { useState, useCallback } from 'react';

interface Location {
  lat: number;
  lon: number;
}

interface GeolocationError {
  code: number;
  message: string;
}

export const useGeolocation = () => {
  const [error, setError] = useState<GeolocationError | null>(null);

  const getCurrentLocation = useCallback((): Promise<Location> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const err = { code: 0, message: "Geolocation is not supported by your browser." };
        setError(err);
        reject(err);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          setError(null);
          resolve({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          });
        },
        (err) => {
          setError(err as GeolocationError);
          reject(err);
        }
      );
    });
  }, []);

  return { getCurrentLocation, error };
};
