import { useEffect, useRef } from 'react';
import L from 'leaflet';

const DEFAULT_CENTER = [7.5150, 80.9350]; // Matale, Wilgamuwa, Sri Lanka

export default function ShopMap({ shops = [], onSelectShop, heightClass = 'h-[380px]' }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: DEFAULT_CENTER,
      zoom: 10,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    // Farm headquarters marker
    L.circleMarker(DEFAULT_CENTER, {
      radius: 9,
      color: '#1B3B2B',
      fillColor: '#16A34A',
      fillOpacity: 0.95,
      weight: 3,
    })
      .bindPopup('<strong>Wimalasooriya Farms — Matale, Wilgamuwa</strong>')
      .addTo(layer);

    const bounds = [DEFAULT_CENTER];

    shops.forEach((shop) => {
      const lat = Number(shop.latitude);
      const lng = Number(shop.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
      bounds.push([lat, lng]);

      const title = shop.shopName || shop.name || 'Customer Shop';
      const marker = L.circleMarker([lat, lng], {
        radius: 8,
        color: '#16A34A',
        fillColor: '#1B3B2B',
        fillOpacity: 0.9,
        weight: 2.5,
      });

      marker.bindPopup(
        `<div style="min-width:160px;font-family:Inter,sans-serif">
          <strong>${title}</strong><br/>
          <small>${shop.shopAddress || 'No address'}</small><br/>
          <small>${shop.phone || ''}</small>
        </div>`
      );
      if (onSelectShop) {
        marker.on('click', () => onSelectShop(shop));
      }
      marker.addTo(layer);
    });

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
    }
  }, [shops, onSelectShop]);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[#E5E7E2] dark:border-[#262E2B] bg-[#F3F4F2] dark:bg-[#1D2421]">
      <div ref={containerRef} className={`w-full ${heightClass} z-0`} />
    </div>
  );
}
