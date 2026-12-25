import { useEffect, useRef } from 'react';
import L from 'leaflet';
import useCompanyLocation from '../hooks/useCompanyLocation';

export default function ShopMap({ shops = [], onSelectShop, heightClass = 'h-[380px]' }) {
  const { location } = useCompanyLocation();
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: [location.latitude, location.longitude],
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
    // Initial center only; coordinate updates below re-center cleanly
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const hqCenter = [location.latitude, location.longitude];

    L.circleMarker(hqCenter, {
      radius: 9,
      color: '#0F764A',
      fillColor: '#10B981',
      fillOpacity: 0.95,
      weight: 3,
    })
      .bindPopup(
        `<strong>${location.hubName}</strong><br/><small>${location.address}</small>`
      )
      .addTo(layer);

    const bounds = [hqCenter];

    shops.forEach((shop) => {
      const lat = Number(shop.latitude);
      const lng = Number(shop.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
      bounds.push([lat, lng]);

      const title = shop.shopName || shop.name || 'Customer Shop';
      const marker = L.circleMarker([lat, lng], {
        radius: 8,
        color: '#10B981',
        fillColor: '#0F764A',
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
    } else {
      map.setView(hqCenter, Math.min(13, location.zoom));
    }
  }, [shops, onSelectShop, location.latitude, location.longitude, location.hubName, location.address, location.zoom]);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[#DCE6E0] dark:border-[#1E3529] bg-[#EEF5F1] dark:bg-[#111E17]">
      <div ref={containerRef} className={`w-full ${heightClass} z-0`} />
    </div>
  );
}
