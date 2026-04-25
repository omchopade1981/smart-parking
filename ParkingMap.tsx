import { useEffect, useRef, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
// @ts-ignore
import "leaflet.heat";
import { ParkingLot } from "./mockData";

// Fix for default marker icons in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

type ParkingMapProps = {
  lots: ParkingLot[];
  center: [number, number];
  zoom?: number;
  onLotSelect?: (lot: ParkingLot) => void;
  showHeatmap?: boolean;
  heatmapData?: [number, number, number][];
  userLocation?: [number, number] | null;
  isDark?: boolean;
};

/* ── Premium Tile Layers ── */
const TILES = {
  light: {
    url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
    attr: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
  },
  dark: {
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attr: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
  },
};

/* ── Amenity icons map ── */
const AMENITY_ICONS: Record<string, { icon: string; label: string }> = {
  covered: { icon: "🏠", label: "Covered" },
  cctv: { icon: "📹", label: "CCTV" },
  "24x7": { icon: "🕐", label: "24/7" },
  ev_charging: { icon: "⚡", label: "EV Charging" },
  handicap: { icon: "♿", label: "Accessible" },
  valet: { icon: "🚗", label: "Valet" },
  washroom: { icon: "🚻", label: "Washroom" },
};

/* ── Custom CSS injected once ── */
const CUSTOM_CSS_ID = "parkassist-map-styles";
function injectMapCSS() {
  if (document.getElementById(CUSTOM_CSS_ID)) return;
  const style = document.createElement("style");
  style.id = CUSTOM_CSS_ID;
  style.textContent = `
    /* ── Marker Styles ── */
    .pa-marker {
      position: relative;
      cursor: pointer;
    }
    .pa-marker-pin {
      width: 40px;
      height: 40px;
      border-radius: 50% 50% 50% 4px;
      transform: rotate(-45deg);
      transform-origin: center center;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 3px 14px rgba(0,0,0,0.25), 0 1px 4px rgba(0,0,0,0.15);
      border: 3px solid rgba(255,255,255,0.95);
      transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease;
    }
    .pa-marker:hover .pa-marker-pin {
      transform: rotate(-45deg) scale(1.18);
      box-shadow: 0 6px 24px rgba(0,0,0,0.35), 0 2px 8px rgba(0,0,0,0.2);
    }
    .pa-marker-count {
      transform: rotate(45deg);
      color: white;
      font-weight: 700;
      font-size: 13px;
      font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
      text-shadow: 0 1px 2px rgba(0,0,0,0.3);
      line-height: 1;
    }
    .pa-marker-pulse {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 40px;
      height: 40px;
      border-radius: 50%;
      animation: pa-pulse 2s ease-out infinite;
      pointer-events: none;
    }
    @keyframes pa-pulse {
      0% { transform: translate(-50%, -50%) scale(0.8); opacity: 0.6; }
      100% { transform: translate(-50%, -50%) scale(2.2); opacity: 0; }
    }
    .pa-marker-label {
      position: absolute;
      bottom: -20px;
      left: 50%;
      transform: translateX(-50%);
      white-space: nowrap;
      font-size: 10px;
      font-weight: 600;
      font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
      background: rgba(255,255,255,0.95);
      color: #334155;
      padding: 2px 6px;
      border-radius: 4px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.15);
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.2s ease;
    }
    .pa-marker:hover .pa-marker-label {
      opacity: 1;
    }

    /* ── User Location Marker ── */
    .pa-user-loc {
      position: relative;
    }
    .pa-user-dot {
      width: 16px;
      height: 16px;
      background: #3B82F6;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(59,130,246,0.5);
    }
    .pa-user-ring {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: rgba(59,130,246,0.2);
      animation: pa-user-pulse 2s ease-out infinite;
      pointer-events: none;
    }
    @keyframes pa-user-pulse {
      0% { transform: translate(-50%, -50%) scale(1); opacity: 0.5; }
      100% { transform: translate(-50%, -50%) scale(4); opacity: 0; }
    }

    /* ── Popup Styles ── */
    .leaflet-popup-content-wrapper {
      border-radius: 16px !important;
      padding: 0 !important;
      overflow: hidden;
      box-shadow: 0 8px 32px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.1) !important;
      border: 1px solid rgba(0,0,0,0.06);
    }
    .leaflet-popup-content {
      margin: 0 !important;
      width: 280px !important;
      font-family: 'Inter', 'Segoe UI', system-ui, sans-serif !important;
    }
    .leaflet-popup-tip {
      box-shadow: 0 4px 12px rgba(0,0,0,0.12) !important;
    }
    .pa-popup {
      padding: 0;
    }
    .pa-popup-header {
      padding: 14px 16px 10px;
      border-bottom: 1px solid #f1f5f9;
    }
    .pa-popup-name {
      font-size: 15px;
      font-weight: 700;
      color: #0f172a;
      margin: 0 0 4px 0;
      line-height: 1.3;
    }
    .pa-popup-address {
      font-size: 12px;
      color: #64748b;
      margin: 0;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .pa-popup-body {
      padding: 12px 16px;
    }
    .pa-popup-stats {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 8px;
      margin-bottom: 10px;
    }
    .pa-popup-stat {
      text-align: center;
      padding: 8px 4px;
      background: #f8fafc;
      border-radius: 10px;
    }
    .pa-popup-stat-value {
      font-size: 16px;
      font-weight: 700;
      line-height: 1.2;
    }
    .pa-popup-stat-label {
      font-size: 10px;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-top: 2px;
    }
    .pa-popup-amenities {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-bottom: 12px;
    }
    .pa-popup-amenity {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: 11px;
      color: #475569;
      background: #f1f5f9;
      padding: 3px 8px;
      border-radius: 6px;
      font-weight: 500;
    }
    .pa-popup-footer {
      padding: 0 16px 14px;
      display: flex;
      gap: 8px;
    }
    .pa-popup-btn {
      flex: 1;
      padding: 10px 16px;
      border: none;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      font-family: inherit;
      transition: all 0.15s ease;
      text-align: center;
    }
    .pa-popup-btn-primary {
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      color: white;
      box-shadow: 0 2px 8px rgba(37,99,235,0.3);
    }
    .pa-popup-btn-primary:hover {
      background: linear-gradient(135deg, #2563eb, #1d4ed8);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(37,99,235,0.4);
    }
    .pa-popup-btn-secondary {
      background: #f1f5f9;
      color: #334155;
    }
    .pa-popup-btn-secondary:hover {
      background: #e2e8f0;
    }
    .pa-popup-timing {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      color: #64748b;
      margin-bottom: 10px;
    }
    .pa-avail-bar {
      width: 100%;
      height: 6px;
      background: #e2e8f0;
      border-radius: 3px;
      overflow: hidden;
      margin-bottom: 10px;
    }
    .pa-avail-fill {
      height: 100%;
      border-radius: 3px;
      transition: width 0.6s ease;
    }

    /* ── Map controls polish ── */
    .leaflet-control-zoom {
      border: none !important;
      box-shadow: 0 2px 12px rgba(0,0,0,0.12) !important;
      border-radius: 12px !important;
      overflow: hidden;
    }
    .leaflet-control-zoom a {
      width: 36px !important;
      height: 36px !important;
      line-height: 36px !important;
      font-size: 18px !important;
      color: #334155 !important;
      border-bottom: 1px solid #f1f5f9 !important;
      transition: background 0.15s ease !important;
    }
    .leaflet-control-zoom a:hover {
      background: #f1f5f9 !important;
    }
    .leaflet-control-attribution {
      font-size: 10px !important;
      background: rgba(255,255,255,0.8) !important;
      padding: 2px 8px !important;
      border-radius: 6px 0 0 0 !important;
    }

    /* ── Dark mode overrides ── */
    .dark .pa-popup-header {
      border-bottom-color: #1e293b;
    }
    .dark .pa-popup-name { color: #f1f5f9; }
    .dark .pa-popup-address { color: #94a3b8; }
    .dark .pa-popup-stat { background: #1e293b; }
    .dark .pa-popup-stat-label { color: #64748b; }
    .dark .pa-popup-amenity { background: #1e293b; color: #94a3b8; }
    .dark .pa-popup-btn-secondary { background: #1e293b; color: #cbd5e1; }
    .dark .pa-popup-btn-secondary:hover { background: #334155; }
    .dark .pa-avail-bar { background: #334155; }
    .dark .pa-marker-label { background: #1e293b; color: #e2e8f0; }
    .dark .leaflet-popup-content-wrapper {
      background: #0f172a !important;
      border-color: rgba(255,255,255,0.1);
    }
    .dark .leaflet-popup-tip { background: #0f172a !important; }
    .dark .leaflet-control-zoom a {
      background: #1e293b !important;
      color: #e2e8f0 !important;
      border-bottom-color: #334155 !important;
    }
    .dark .leaflet-control-zoom a:hover { background: #334155 !important; }
    .dark .leaflet-control-zoom { box-shadow: 0 2px 12px rgba(0,0,0,0.4) !important; }
    .dark .leaflet-control-attribution {
      background: rgba(15,23,42,0.8) !important;
      color: #94a3b8 !important;
    }
    .dark .leaflet-control-attribution a { color: #60a5fa !important; }
  `;
  document.head.appendChild(style);
}

/* ── Color helpers ── */
function getMarkerColor(ratio: number) {
  if (ratio > 0.5) return { bg: "#22c55e", glow: "rgba(34,197,94,0.35)", label: "High" };
  if (ratio > 0.2) return { bg: "#f59e0b", glow: "rgba(245,158,11,0.35)", label: "Medium" };
  if (ratio > 0) return { bg: "#ef4444", glow: "rgba(239,68,68,0.35)", label: "Low" };
  return { bg: "#94a3b8", glow: "rgba(148,163,184,0.3)", label: "Full" };
}

function getBarColor(ratio: number) {
  if (ratio > 0.5) return "#22c55e";
  if (ratio > 0.2) return "#f59e0b";
  return "#ef4444";
}

export function ParkingMap({
  lots,
  center,
  zoom = 13,
  onLotSelect,
  showHeatmap = false,
  heatmapData = [],
  userLocation,
  isDark,
}: ParkingMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const heatmapLayerRef = useRef<any>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);

  // Detect dark mode from html class if not passed explicitly
  const dark = isDark ?? document.documentElement.classList.contains("dark");

  /* ── Initialize map ── */
  useEffect(() => {
    injectMapCSS();
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      zoomControl: true,
      attributionControl: true,
      zoomAnimation: true,
      fadeAnimation: true,
      markerZoomAnimation: true,
    }).setView(center, zoom);

    const tile = dark ? TILES.dark : TILES.light;
    tileLayerRef.current = L.tileLayer(tile.url, {
      attribution: tile.attr,
      maxZoom: 19,
      subdomains: "abcd",
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  /* ── Switch tiles on dark mode change ── */
  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    const tile = dark ? TILES.dark : TILES.light;
    tileLayerRef.current.setUrl(tile.url);
  }, [dark]);

  /* ── Build popup HTML ── */
  const buildPopupHTML = useCallback((lot: ParkingLot) => {
    const ratio = lot.availableSlots / lot.totalSlots;
    const barColor = getBarColor(ratio);
    const barWidth = Math.round(ratio * 100);
    const colorInfo = getMarkerColor(ratio);

    const amenityBadges = lot.amenities
      .slice(0, 4)
      .map((a) => {
        const info = AMENITY_ICONS[a] || { icon: "✦", label: a.replace("_", " ") };
        return `<span class="pa-popup-amenity">${info.icon} ${info.label}</span>`;
      })
      .join("");

    return `
      <div class="pa-popup">
        <div class="pa-popup-header">
          <p class="pa-popup-name">${lot.name}</p>
          <p class="pa-popup-address">📍 ${lot.address}</p>
        </div>
        <div class="pa-popup-body">
          <div class="pa-popup-stats">
            <div class="pa-popup-stat">
              <div class="pa-popup-stat-value" style="color:${colorInfo.bg}">${lot.availableSlots}</div>
              <div class="pa-popup-stat-label">Available</div>
            </div>
            <div class="pa-popup-stat">
              <div class="pa-popup-stat-value" style="color:#3b82f6">₹${lot.pricePerHour}</div>
              <div class="pa-popup-stat-label">Per Hour</div>
            </div>
            <div class="pa-popup-stat">
              <div class="pa-popup-stat-value" style="color:#f59e0b">★ ${lot.rating}</div>
              <div class="pa-popup-stat-label">${lot.totalRatings} reviews</div>
            </div>
          </div>
          <div class="pa-avail-bar">
            <div class="pa-avail-fill" style="width:${barWidth}%; background:${barColor}"></div>
          </div>
          <div class="pa-popup-timing">🕐 ${lot.openTime} – ${lot.closeTime}${lot.distance ? ` &nbsp;•&nbsp; 📏 ${lot.distance} km` : ""}</div>
          <div class="pa-popup-amenities">${amenityBadges}</div>
        </div>
        <div class="pa-popup-footer">
          <button class="pa-popup-btn pa-popup-btn-primary" data-lot-id="${lot.id}">
            Book Now →
          </button>
        </div>
      </div>
    `;
  }, []);

  /* ── Update markers when lots change ── */
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Clear existing markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    lots.forEach((lot) => {
      const ratio = lot.availableSlots / lot.totalSlots;
      const color = getMarkerColor(ratio);

      const showPulse = ratio <= 0.2 && ratio > 0;

      const customIcon = L.divIcon({
        className: "pa-marker",
        html: `
          ${showPulse ? `<div class="pa-marker-pulse" style="background:${color.glow}"></div>` : ""}
          <div class="pa-marker-pin" style="background: linear-gradient(135deg, ${color.bg}, ${adjustBrightness(color.bg, -20)});">
            <span class="pa-marker-count">${lot.availableSlots}</span>
          </div>
          <div class="pa-marker-label">₹${lot.pricePerHour}/hr</div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -36],
      });

      const marker = L.marker([lot.latitude, lot.longitude], {
        icon: customIcon,
        riseOnHover: true,
      }).addTo(mapInstanceRef.current!);

      const popupContent = buildPopupHTML(lot);
      const popup = L.popup({
        maxWidth: 300,
        minWidth: 280,
        closeButton: true,
        className: "pa-popup-wrapper",
      }).setContent(popupContent);

      marker.bindPopup(popup);

      // Attach event to Book Now button inside popup
      marker.on("popupopen", () => {
        const container = marker.getPopup()?.getElement();
        if (container) {
          const btn = container.querySelector<HTMLButtonElement>("[data-lot-id]");
          if (btn && onLotSelect) {
            btn.onclick = (e) => {
              e.stopPropagation();
              onLotSelect(lot);
            };
          }
        }
      });

      markersRef.current.push(marker);
    });
  }, [lots, onLotSelect, buildPopupHTML]);

  /* ── Heatmap layer ── */
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    if (heatmapLayerRef.current) {
      mapInstanceRef.current.removeLayer(heatmapLayerRef.current);
      heatmapLayerRef.current = null;
    }

    if (showHeatmap && heatmapData.length > 0 && (window as any).L?.heatLayer) {
      heatmapLayerRef.current = (window as any).L
        .heatLayer(heatmapData, {
          radius: 35,
          blur: 25,
          maxZoom: 17,
          minOpacity: 0.3,
          gradient: {
            0.0: "#22c55e",
            0.3: "#86efac",
            0.5: "#fde68a",
            0.7: "#fb923c",
            0.85: "#ef4444",
            1.0: "#dc2626",
          },
        })
        .addTo(mapInstanceRef.current);
    }
  }, [showHeatmap, heatmapData]);

  /* ── User location marker ── */
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    if (userLocation) {
      const icon = L.divIcon({
        className: "pa-user-loc",
        html: `
          <div class="pa-user-ring"></div>
          <div class="pa-user-dot"></div>
        `,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      userMarkerRef.current = L.marker(userLocation, {
        icon,
        zIndexOffset: 1000,
      })
        .addTo(mapInstanceRef.current)
        .bindPopup(
          '<div style="text-align:center;font-family:Inter,sans-serif;padding:4px 0"><strong style="font-size:13px">📍 You are here</strong></div>',
          { closeButton: false }
        );
    }
  }, [userLocation]);

  /* ── Update center ── */
  useEffect(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(center, zoom, {
        animate: true,
        duration: 1.2,
        easeLinearity: 0.25,
      });
    }
  }, [center, zoom]);

  return (
    <div
      ref={mapRef}
      className="w-full h-full rounded-lg overflow-hidden"
      style={{ isolation: "isolate" }}
    />
  );
}

/* ── Utility: adjust hex color brightness ── */
function adjustBrightness(hex: string, amount: number): string {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}