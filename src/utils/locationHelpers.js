export const DEFAULT_COMPANY_LOCATION = {
  hubName: 'Wimalasooriya Farms — Matale & Wilgamuwa Hub',
  address: '511, Naminigama, Perakanaththa, Matale, Central Province, Sri Lanka',
  latitude: 7.55,
  longitude: 80.88,
  zoom: 15,
  googleMapsUrl: '',
  updatedAt: null,
  updatedBy: '',
};

export function clampZoom(value, fallback = DEFAULT_COMPANY_LOCATION.zoom) {
  const num = Math.round(Number(value));
  if (!Number.isFinite(num)) return fallback;
  return Math.min(19, Math.max(10, num));
}

export function isValidLatitude(value) {
  if (value === '' || value === null || value === undefined) return false;
  const n = Number(value);
  return Number.isFinite(n) && n >= -90 && n <= 90;
}

export function isValidLongitude(value) {
  if (value === '' || value === null || value === undefined) return false;
  const n = Number(value);
  return Number.isFinite(n) && n >= -180 && n <= 180;
}

export function isValidHttpsUrl(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return true;
  if (!trimmed.startsWith('https://')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function normalizeCompanyLocation(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_COMPANY_LOCATION };
  }
  const latitude = isValidLatitude(raw.latitude)
    ? Number(raw.latitude)
    : DEFAULT_COMPANY_LOCATION.latitude;
  const longitude = isValidLongitude(raw.longitude)
    ? Number(raw.longitude)
    : DEFAULT_COMPANY_LOCATION.longitude;
  const zoom = clampZoom(raw.zoom, DEFAULT_COMPANY_LOCATION.zoom);
  const customUrl = String(raw.googleMapsUrl || '').trim();

  return {
    hubName: String(raw.hubName || '').trim() || DEFAULT_COMPANY_LOCATION.hubName,
    address: String(raw.address || '').trim() || DEFAULT_COMPANY_LOCATION.address,
    latitude,
    longitude,
    zoom,
    googleMapsUrl: customUrl.startsWith('https://') ? customUrl : '',
    updatedAt: raw.updatedAt || null,
    updatedBy: String(raw.updatedBy || '').trim(),
  };
}

export function buildGoogleMapsDirectionsUrl(latitude, longitude, customUrl = '') {
  const cleanCustom = String(customUrl || '').trim();
  if (cleanCustom && isValidHttpsUrl(cleanCustom)) {
    return cleanCustom;
  }
  const lat = isValidLatitude(latitude)
    ? Number(latitude)
    : DEFAULT_COMPANY_LOCATION.latitude;
  const lng = isValidLongitude(longitude)
    ? Number(longitude)
    : DEFAULT_COMPANY_LOCATION.longitude;
  return `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

export function buildGoogleMapsEmbedUrl(latitude, longitude, zoom = 15) {
  const lat = isValidLatitude(latitude)
    ? Number(latitude)
    : DEFAULT_COMPANY_LOCATION.latitude;
  const lng = isValidLongitude(longitude)
    ? Number(longitude)
    : DEFAULT_COMPANY_LOCATION.longitude;
  const z = clampZoom(zoom);
  return `https://maps.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}&z=${z}&output=embed`;
}

export function formatCoordinates(latitude, longitude) {
  const lat = isValidLatitude(latitude)
    ? Number(latitude)
    : DEFAULT_COMPANY_LOCATION.latitude;
  const lng = isValidLongitude(longitude)
    ? Number(longitude)
    : DEFAULT_COMPANY_LOCATION.longitude;
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(6)}\u00b0 ${latDir}, ${Math.abs(lng).toFixed(6)}\u00b0 ${lngDir}`;
}

export function parseGoogleMapsUrl(rawInput) {
  const input = String(rawInput || '').trim();
  if (!input) {
    return {
      ok: false,
      isShortLink: false,
      message: 'Paste a Google Maps link or coordinate pair first.',
    };
  }

  if (/maps\.app\.goo\.gl|goo\.gl\/maps/i.test(input)) {
    return {
      ok: false,
      isShortLink: true,
      message:
        'Shortened maps.app.goo.gl links redirect server-side. Open the link in your browser, copy the full URL from the address bar, or tap "Use My Current GPS Location".',
    };
  }

  const decoded = (() => {
    try {
      return decodeURIComponent(input);
    } catch {
      return input;
    }
  })();

  let lat = null;
  let lng = null;
  let zoom = null;

  // 1. Exact pin marker tokens in Google Maps data blobs (!3dLAT!4dLNG)
  const pinMatch = decoded.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (pinMatch) {
    lat = Number(pinMatch[1]);
    lng = Number(pinMatch[2]);
  }

  // 2. Viewport or /place/.../@lat,lng(,zoomz)
  const atMatch = decoded.match(
    /@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)(?:,(\d+(?:\.\d+)?)z)?/i
  );
  if (atMatch) {
    if (!isValidLatitude(lat) || !isValidLongitude(lng)) {
      lat = Number(atMatch[1]);
      lng = Number(atMatch[2]);
    }
    if (atMatch[3]) {
      zoom = clampZoom(Number(atMatch[3]));
    }
  }

  // 3. Query parameters (?q=lat,lng, ?query=lat,lng, ?ll=lat,lng)
  if (!isValidLatitude(lat) || !isValidLongitude(lng)) {
    const queryMatch = decoded.match(
      /[?&](?:q|query|ll)=(-?\d+(?:\.\d+)?)[,\s+]+(-?\d+(?:\.\d+)?)/i
    );
    if (queryMatch) {
      lat = Number(queryMatch[1]);
      lng = Number(queryMatch[2]);
    }
  }

  // 4. Fallback: /search/lat,lng or raw "lat, lng" pasted directly
  if (!isValidLatitude(lat) || !isValidLongitude(lng)) {
    const rawPairMatch = decoded.match(
      /(?:^|[^\d.-])(-?\d{1,2}\.\d{3,})[,\s]+(-?\d{1,3}\.\d{3,})(?:[^\d.]|$)/
    );
    if (rawPairMatch) {
      lat = Number(rawPairMatch[1]);
      lng = Number(rawPairMatch[2]);
    }
  }

  if (!isValidLatitude(lat) || !isValidLongitude(lng)) {
    return {
      ok: false,
      isShortLink: false,
      message:
        'Could not find valid coordinates in that link. Try a full Google Maps URL containing @lat,lng or ?q=lat,lng.',
    };
  }

  return {
    ok: true,
    isShortLink: false,
    latitude: Number(lat.toFixed(6)),
    longitude: Number(lng.toFixed(6)),
    ...(zoom !== null ? { zoom } : {}),
  };
}
