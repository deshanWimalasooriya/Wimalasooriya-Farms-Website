import { useEffect, useMemo, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  DEFAULT_COMPANY_LOCATION,
  formatCoordinates,
  normalizeCompanyLocation,
} from '../utils/locationHelpers';

export default function useCompanyLocation() {
  const [location, setLocation] = useState(() => ({ ...DEFAULT_COMPANY_LOCATION }));
  const [loading, setLoading] = useState(() => Boolean(db));
  const [error, setError] = useState(null);
  const [isSavedDoc, setIsSavedDoc] = useState(false);

  useEffect(() => {
    if (!db) {
      setLocation({ ...DEFAULT_COMPANY_LOCATION });
      setIsSavedDoc(false);
      setLoading(false);
      return undefined;
    }

    const ref = doc(db, 'farm_settings', 'companyLocation');
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          setLocation(normalizeCompanyLocation(snap.data()));
          setIsSavedDoc(true);
        } else {
          setLocation({ ...DEFAULT_COMPANY_LOCATION });
          setIsSavedDoc(false);
        }
        setError(null);
        setLoading(false);
      },
      (err) => {
        setError(err?.message || 'Unable to sync company location.');
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  const directionsUrl = useMemo(
    () =>
      buildGoogleMapsDirectionsUrl(
        location.latitude,
        location.longitude,
        location.googleMapsUrl
      ),
    [location.latitude, location.longitude, location.googleMapsUrl]
  );

  const embedUrl = useMemo(
    () =>
      buildGoogleMapsEmbedUrl(location.latitude, location.longitude, location.zoom),
    [location.latitude, location.longitude, location.zoom]
  );

  const formattedCoords = useMemo(
    () => formatCoordinates(location.latitude, location.longitude),
    [location.latitude, location.longitude]
  );

  return {
    location,
    loading,
    error,
    isSavedDoc,
    directionsUrl,
    embedUrl,
    formattedCoords,
  };
}
