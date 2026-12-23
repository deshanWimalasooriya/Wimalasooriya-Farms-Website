import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  CheckCircle2,
  Crosshair,
  ExternalLink,
  Link2,
  Loader2,
  MapPin,
  RotateCcw,
  Save,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import useCompanyLocation from '../../hooks/useCompanyLocation';
import { saveCompanyLocation } from '../../services/farmService';
import { formatDateTime, mapFirestoreError } from '../../utils/farmHelpers';
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  clampZoom,
  DEFAULT_COMPANY_LOCATION,
  formatCoordinates,
  isValidHttpsUrl,
  isValidLatitude,
  isValidLongitude,
  parseGoogleMapsUrl,
} from '../../utils/locationHelpers';

const fieldCls =
  'w-full rounded-xl bg-[#F8F8F5] dark:bg-white/[0.05] border border-[#E3E7E1] dark:border-white/15 px-3.5 py-2.5 text-sm text-[#111827] dark:text-white placeholder:text-[#525856]/70 dark:placeholder:text-white/40 outline-none focus:border-[#1B3B2B] dark:focus:border-emerald-400/60 transition';

export default function CompanyLocationCard() {
  const { isAdmin } = useAuth();
  const { showSuccess, showError } = useToast();
  const { location, isSavedDoc } = useCompanyLocation();

  const [form, setForm] = useState({
    hubName: DEFAULT_COMPANY_LOCATION.hubName,
    address: DEFAULT_COMPANY_LOCATION.address,
    latitude: String(DEFAULT_COMPANY_LOCATION.latitude),
    longitude: String(DEFAULT_COMPANY_LOCATION.longitude),
    zoom: DEFAULT_COMPANY_LOCATION.zoom,
    googleMapsUrl: '',
  });
  const [hasInitialized, setHasInitialized] = useState(false);

  const [mapsLinkInput, setMapsLinkInput] = useState('');
  const [linkFeedback, setLinkFeedback] = useState(null); // { type: 'success' | 'warn' | 'error', text }
  const [gpsBusy, setGpsBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState('embed'); // 'embed' | 'pin'

  const pinContainerRef = useRef(null);
  const pinMapRef = useRef(null);
  const pinMarkerRef = useRef(null);

  // Sync initial Firestore values once loaded (and whenever user hasn't edited dirty state)
  useEffect(() => {
    if (!hasInitialized || !isSavedDoc) {
      setForm({
        hubName: location.hubName,
        address: location.address,
        latitude: String(location.latitude),
        longitude: String(location.longitude),
        zoom: location.zoom,
        googleMapsUrl: location.googleMapsUrl || '',
      });
      if (isSavedDoc) setHasInitialized(true);
    }
  }, [location, isSavedDoc, hasInitialized]);

  const numericLat = isValidLatitude(form.latitude)
    ? Number(form.latitude)
    : location.latitude;
  const numericLng = isValidLongitude(form.longitude)
    ? Number(form.longitude)
    : location.longitude;
  const numericZoom = clampZoom(form.zoom);

  // Debounce ~400ms for iframe map preview updates
  const [debouncedPreview, setDebouncedPreview] = useState({
    lat: numericLat,
    lng: numericLng,
    zoom: numericZoom,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedPreview({
        lat: numericLat,
        lng: numericLng,
        zoom: numericZoom,
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [numericLat, numericLng, numericZoom]);

  // Optional Leaflet interactive pin picker (uses installed leaflet package)
  useEffect(() => {
    if (previewMode !== 'pin' || !pinContainerRef.current) {
      return undefined;
    }

    const map = L.map(pinContainerRef.current, {
      center: [numericLat, numericLng],
      zoom: numericZoom,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const markerIcon = L.divIcon({
      className: 'wf-pin-marker',
      html: `<div style="width:24px;height:24px;border-radius:9999px;background:#22C55E;border:3px solid #101C15;box-shadow:0 4px 12px rgba(0,0,0,0.45);"></div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    const marker = L.marker([numericLat, numericLng], {
      draggable: true,
      icon: markerIcon,
    }).addTo(map);

    const updateCoords = (latlng) => {
      setHasInitialized(true);
      setForm((prev) => ({
        ...prev,
        latitude: Number(latlng.lat).toFixed(6),
        longitude: Number(latlng.lng).toFixed(6),
      }));
    };

    marker.on('dragend', () => {
      updateCoords(marker.getLatLng());
    });

    map.on('click', (e) => {
      marker.setLatLng(e.latlng);
      updateCoords(e.latlng);
    });

    pinMapRef.current = map;
    pinMarkerRef.current = marker;

    return () => {
      map.remove();
      pinMapRef.current = null;
      pinMarkerRef.current = null;
    };
    // Intentionally initialize once when entering 'pin' mode; subsequent sync handled below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewMode]);

  useEffect(() => {
    if (previewMode !== 'pin' || !pinMapRef.current || !pinMarkerRef.current) return;
    pinMarkerRef.current.setLatLng([numericLat, numericLng]);
    pinMapRef.current.setView([numericLat, numericLng], numericZoom, { animate: true });
  }, [previewMode, numericLat, numericLng, numericZoom]);

  const latError = useMemo(() => {
    if (form.latitude === '') return 'Latitude is required.';
    return isValidLatitude(form.latitude) ? '' : 'Must be between -90 and 90.';
  }, [form.latitude]);

  const lngError = useMemo(() => {
    if (form.longitude === '') return 'Longitude is required.';
    return isValidLongitude(form.longitude) ? '' : 'Must be between -180 and 180.';
  }, [form.longitude]);

  const urlError = useMemo(() => {
    return isValidHttpsUrl(form.googleMapsUrl)
      ? ''
      : 'Custom directions link must start with https://';
  }, [form.googleMapsUrl]);

  const hasValidationError = Boolean(
    latError || lngError || urlError || !form.hubName.trim() || !form.address.trim()
  );

  const previewEmbedUrl = buildGoogleMapsEmbedUrl(
    debouncedPreview.lat,
    debouncedPreview.lng,
    debouncedPreview.zoom
  );
  const verifyDirectionsUrl = buildGoogleMapsDirectionsUrl(
    numericLat,
    numericLng,
    isValidHttpsUrl(form.googleMapsUrl) ? form.googleMapsUrl : ''
  );
  const formattedCoords = formatCoordinates(numericLat, numericLng);

  if (!isAdmin) return null;

  const handleExtractMapsLink = () => {
    const res = parseGoogleMapsUrl(mapsLinkInput);
    if (!res.ok) {
      setLinkFeedback({
        type: res.isShortLink ? 'warn' : 'error',
        text: res.message,
      });
      return;
    }
    setHasInitialized(true);
    setForm((prev) => ({
      ...prev,
      latitude: res.latitude.toFixed(6),
      longitude: res.longitude.toFixed(6),
      ...(res.zoom ? { zoom: res.zoom } : {}),
    }));
    setLinkFeedback({
      type: 'success',
      text: `Extracted coordinates: ${formatCoordinates(res.latitude, res.longitude)}${
        res.zoom ? ` (Zoom ${res.zoom})` : ''
      }`,
    });
  };

  const handleUseCurrentGps = () => {
    if (!navigator.geolocation) {
      showError('Geolocation is not supported by this browser.');
      return;
    }
    setGpsBusy(true);
    setLinkFeedback(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setHasInitialized(true);
        setForm((prev) => ({
          ...prev,
          latitude: lat.toFixed(6),
          longitude: lng.toFixed(6),
        }));
        setLinkFeedback({
          type: 'success',
          text: `GPS lock acquired: ${formatCoordinates(lat, lng)}`,
        });
        showSuccess('Locked your current GPS coordinates.');
        setGpsBusy(false);
      },
      (err) => {
        const msg =
          err.code === 1
            ? 'Location permission denied. Allow location access in browser settings or paste a Google Maps URL.'
            : err.code === 2
              ? 'GPS signal unavailable. Move outdoors or paste a Google Maps URL.'
              : 'Location request timed out. Please try again.';
        setLinkFeedback({ type: 'error', text: msg });
        showError(msg);
        setGpsBusy(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const handleResetToSaved = () => {
    setHasInitialized(true);
    setForm({
      hubName: location.hubName,
      address: location.address,
      latitude: String(location.latitude),
      longitude: String(location.longitude),
      zoom: location.zoom,
      googleMapsUrl: location.googleMapsUrl || '',
    });
    setLinkFeedback(null);
    showSuccess('Restored saved farm location.');
  };

  const handleSaveLocation = async (e) => {
    e.preventDefault();
    if (hasValidationError) {
      showError('Please fix the highlighted location fields before saving.');
      return;
    }
    setSaving(true);
    try {
      await saveCompanyLocation({
        hubName: form.hubName,
        address: form.address,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        zoom: numericZoom,
        googleMapsUrl: form.googleMapsUrl,
      });
      setHasInitialized(true);
      showSuccess('Company location saved and synced live across the website!');
    } catch (err) {
      showError(mapFirestoreError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-labelledby="company-location-heading"
      className="rounded-2xl bg-white border border-[#E3E7E1] shadow-sm dark:bg-[#121C16]/85 dark:backdrop-blur-xl dark:border-white/12 dark:shadow-2xl p-6 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3E7E1] dark:border-white/10 pb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F3F4F2] border border-[#E3E7E1] text-[#1B3B2B] dark:bg-white/[0.06] dark:border-white/10 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <div>
            <h3
              id="company-location-heading"
              className="font-heading text-base font-bold text-[#111827] dark:text-white"
            >
              Company Location &amp; Map
            </h3>
            <p className="text-xs text-[#525856] dark:text-white/60 mt-0.5">
              Synced live via{' '}
              <code className="px-1.5 py-0.5 rounded bg-[#F3F4F2] dark:bg-white/[0.06] border border-[#E3E7E1] dark:border-white/12 text-[11px] font-semibold text-[#1B3B2B] dark:text-emerald-300">
                farm_settings/companyLocation
              </code>{' '}
              to Contact, Footer, About, and Dispatch views.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-emerald-500/15 dark:border-emerald-400/25 dark:text-emerald-300 text-[11px] font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
          {isSavedDoc ? 'Firestore Synced' : 'Default Coordinates Active'}
        </span>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Smart Location Input Controls */}
        <form onSubmit={handleSaveLocation} className="lg:col-span-6 space-y-4">
          {/* Quick Google Maps Link Importer */}
          <div className="rounded-xl bg-[#F8F8F5] dark:bg-white/[0.04] border border-[#E3E7E1] dark:border-white/10 p-4 space-y-3">
            <label
              htmlFor="gmaps-link-importer"
              className="block text-xs font-semibold text-[#111827] dark:text-white/85"
            >
              Paste Google Maps Link (Auto-Extract Coordinates)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Link2
                  className="w-4 h-4 text-[#525856] dark:text-white/45 absolute left-3 top-3"
                  strokeWidth={1.75}
                />
                <input
                  id="gmaps-link-importer"
                  type="text"
                  value={mapsLinkInput}
                  onChange={(e) => setMapsLinkInput(e.target.value)}
                  placeholder="https://www.google.com/maps/place/.../@7.55,80.88,15z"
                  className={`${fieldCls} pl-9 text-xs`}
                />
              </div>
              <button
                type="button"
                onClick={handleExtractMapsLink}
                className="shrink-0 rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-white/12 dark:hover:bg-white/20 dark:border dark:border-white/20 font-semibold px-4 py-2.5 text-xs transition cursor-pointer"
              >
                Extract
              </button>
            </div>

            <button
              type="button"
              onClick={handleUseCurrentGps}
              disabled={gpsBusy}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#E3E7E1] bg-white hover:bg-[#F3F4F2] text-[#1B3B2B] dark:bg-white/[0.06] dark:hover:bg-white/12 dark:border-white/15 dark:text-emerald-300 font-semibold px-4 py-2 text-xs transition cursor-pointer disabled:opacity-60"
            >
              {gpsBusy ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Crosshair className="w-3.5 h-3.5" strokeWidth={1.75} />
              )}
              {gpsBusy ? 'Locking GPS Coordinates...' : 'Use My Current GPS Location'}
            </button>

            {linkFeedback && (
              <div
                className={`rounded-lg px-3 py-2 text-xs border ${
                  linkFeedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-500/15 dark:border-emerald-400/25 dark:text-emerald-300'
                    : linkFeedback.type === 'warn'
                      ? 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-[#D6B265]/15 dark:border-[#D6B265]/30 dark:text-[#D6B265]'
                      : 'bg-red-50 border-red-200 text-red-700 dark:bg-red-500/15 dark:border-red-400/25 dark:text-red-300'
                }`}
              >
                {linkFeedback.text}
              </div>
            )}
          </div>

          {/* Hub & Address Fields */}
          <div>
            <label
              htmlFor="location-hub-name"
              className="block text-xs font-semibold text-[#111827] dark:text-white/85 mb-1.5"
            >
              Hub / Farm Display Name *
            </label>
            <input
              id="location-hub-name"
              type="text"
              required
              value={form.hubName}
              onChange={(e) => {
                setHasInitialized(true);
                setForm({ ...form, hubName: e.target.value });
              }}
              placeholder="Wimalasooriya Farms — Matale & Wilgamuwa Hub"
              className={fieldCls}
            />
          </div>

          <div>
            <label
              htmlFor="location-address"
              className="block text-xs font-semibold text-[#111827] dark:text-white/85 mb-1.5"
            >
              Full Street Address *
            </label>
            <input
              id="location-address"
              type="text"
              required
              value={form.address}
              onChange={(e) => {
                setHasInitialized(true);
                setForm({ ...form, address: e.target.value });
              }}
              placeholder="511, Naminigama, Perakanaththa, Matale, Central Province, Sri Lanka"
              className={fieldCls}
            />
          </div>

          {/* Latitude & Longitude */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="location-lat"
                className="block text-xs font-semibold text-[#111827] dark:text-white/85 mb-1.5"
              >
                Latitude (-90 to 90) *
              </label>
              <input
                id="location-lat"
                type="number"
                step="0.000001"
                min={-90}
                max={90}
                required
                value={form.latitude}
                onChange={(e) => {
                  setHasInitialized(true);
                  setForm({ ...form, latitude: e.target.value });
                }}
                className={`${fieldCls} tabular-nums`}
              />
              {latError && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{latError}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="location-lng"
                className="block text-xs font-semibold text-[#111827] dark:text-white/85 mb-1.5"
              >
                Longitude (-180 to 180) *
              </label>
              <input
                id="location-lng"
                type="number"
                step="0.000001"
                min={-180}
                max={180}
                required
                value={form.longitude}
                onChange={(e) => {
                  setHasInitialized(true);
                  setForm({ ...form, longitude: e.target.value });
                }}
                className={`${fieldCls} tabular-nums`}
              />
              {lngError && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{lngError}</p>
              )}
            </div>
          </div>

          {/* Zoom Slider */}
          <div className="rounded-xl bg-[#F8F8F5] dark:bg-white/[0.04] border border-[#E3E7E1] dark:border-white/10 px-4 py-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="location-zoom"
                className="font-semibold text-[#111827] dark:text-white/85"
              >
                Map Zoom Level
              </label>
              <span className="px-2 py-0.5 rounded-full bg-white dark:bg-white/10 border border-[#E3E7E1] dark:border-white/15 font-bold text-[#1B3B2B] dark:text-emerald-300 tabular-nums">
                {numericZoom}x
              </span>
            </div>
            <input
              id="location-zoom"
              type="range"
              min={10}
              max={19}
              step={1}
              value={numericZoom}
              onChange={(e) => {
                setHasInitialized(true);
                setForm({ ...form, zoom: Number(e.target.value) });
              }}
              className="w-full accent-[#1B3B2B] dark:accent-emerald-400 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#525856] dark:text-white/45 tabular-nums">
              <span>10 (District)</span>
              <span>15 (Estate Default)</span>
              <span>19 (Gate Detail)</span>
            </div>
          </div>

          {/* Custom Directions Link */}
          <div>
            <label
              htmlFor="location-gmaps-url"
              className="block text-xs font-semibold text-[#111827] dark:text-white/85 mb-1.5"
            >
              Custom Directions Link (Optional — auto-generated if blank)
            </label>
            <input
              id="location-gmaps-url"
              type="url"
              value={form.googleMapsUrl}
              onChange={(e) => {
                setHasInitialized(true);
                setForm({ ...form, googleMapsUrl: e.target.value });
              }}
              placeholder={buildGoogleMapsDirectionsUrl(numericLat, numericLng)}
              className={fieldCls}
            />
            {urlError && (
              <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{urlError}</p>
            )}
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={saving || hasValidationError}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-white dark:hover:bg-[#EDF2EE] dark:text-[#101C15] font-semibold px-5 py-2.5 text-sm shadow-lg transition disabled:opacity-50 cursor-pointer"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" strokeWidth={1.75} />
              )}
              {saving ? 'Saving Location...' : 'Save Location'}
            </button>

            <button
              type="button"
              onClick={handleResetToSaved}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F3F4F2] hover:bg-[#E3E7E1] border border-[#E3E7E1] text-[#111827] dark:bg-white/10 dark:hover:bg-white/18 dark:border-white/20 dark:text-white font-semibold px-4 py-2.5 text-sm transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
              Reset to Saved
            </button>
          </div>

          {/* Metadata Footer */}
          <div className="pt-2 border-t border-[#E3E7E1] dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#525856] dark:text-white/55">
            <span>
              Last updated:{' '}
              <strong className="text-[#111827] dark:text-white/80">
                {location.updatedAt ? formatDateTime(location.updatedAt) : 'Not saved yet'}
              </strong>
            </span>
            {location.updatedBy && (
              <span>
                Updated by:{' '}
                <strong className="text-[#111827] dark:text-white/80">
                  {location.updatedBy}
                </strong>
              </span>
            )}
          </div>
        </form>

        {/* Right Column: Live Interactive Map Preview */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525856] dark:text-white/55">
              Live Map Preview
            </span>
            <div className="inline-flex rounded-xl bg-[#F3F4F2] dark:bg-white/[0.06] border border-[#E3E7E1] dark:border-white/12 p-1 text-xs">
              <button
                type="button"
                onClick={() => setPreviewMode('embed')}
                className={`px-3 py-1 rounded-lg font-semibold transition cursor-pointer ${
                  previewMode === 'embed'
                    ? 'bg-white text-[#1B3B2B] shadow-sm dark:bg-white dark:text-[#101C15]'
                    : 'text-[#525856] dark:text-white/70 hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                Google Maps Embed
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('pin')}
                className={`px-3 py-1 rounded-lg font-semibold transition cursor-pointer ${
                  previewMode === 'pin'
                    ? 'bg-white text-[#1B3B2B] shadow-sm dark:bg-white dark:text-[#101C15]'
                    : 'text-[#525856] dark:text-white/70 hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                Interactive Pin
              </button>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-[#E3E7E1] dark:border-white/15 aspect-[4/3] bg-[#F3F4F2] dark:bg-[#0B120E] shadow-lg">
            {previewMode === 'embed' ? (
              <iframe
                title="Company Location Google Maps Preview"
                src={previewEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0"
              />
            ) : (
              <div ref={pinContainerRef} className="w-full h-full z-0" />
            )}

            {/* Bottom Overlay Bar */}
            <div className="absolute bottom-3 left-3 right-3 z-[500] rounded-xl bg-white/95 border border-[#E3E7E1] dark:bg-[#121C16]/90 dark:backdrop-blur-xl dark:border-white/15 px-4 py-3 shadow-xl flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#111827] dark:text-white truncate">
                  <CheckCircle2
                    className="w-3.5 h-3.5 text-[#16A34A] dark:text-emerald-400 shrink-0"
                    strokeWidth={1.75}
                  />
                  <span className="truncate">{form.hubName || location.hubName}</span>
                </div>
                <div className="text-[11px] text-[#525856] dark:text-white/65 tabular-nums mt-0.5">
                  {formattedCoords} &bull; Zoom {numericZoom}x
                  {previewMode === 'pin' ? ' • Click or drag pin to adjust' : ''}
                </div>
              </div>

              <a
                href={verifyDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-white dark:hover:bg-[#EDF2EE] dark:text-[#101C15] font-semibold px-3 py-1.5 text-xs transition shrink-0"
              >
                Verify on Google Maps
                <ExternalLink className="w-3 h-3" strokeWidth={1.75} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
