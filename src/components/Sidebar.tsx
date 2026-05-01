import { useEffect, useRef } from 'react';
import type { PlantKey, EnvSnapshot } from '../types';
import { PLANTS } from '../utils/plantUtils';

interface SidebarProps {
  selectedPlant: PlantKey;
  onSelectPlant: (p: PlantKey) => void;
  env: EnvSnapshot | null;
  health: number | null;
  aiDescription: string;
  aiLoading: boolean;
  locationName: string;
  lat: number;
  lng: number;
  onLocationChange: (lat: number, lng: number) => void;
}

export function Sidebar({
  selectedPlant,
  onSelectPlant,
  env,
  health,
  aiDescription,
  aiLoading,
  locationName,
  lat,
  lng,
  onLocationChange,
}: SidebarProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<any>(null);
  const markerRef = useRef<any>(null);

  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return;
    // @ts-ignore
    const L = window.L;
    if (!L) return;

    leafletMap.current = L.map(mapRef.current, { zoomControl: false, attributionControl: false }).setView([lat, lng], 5);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { maxZoom: 18 }).addTo(leafletMap.current);
    markerRef.current = L.circleMarker([lat, lng], {
      radius: 8,
      color: '#2d7a35',
      fillColor: '#81c784',
      fillOpacity: 0.9,
      weight: 2,
    }).addTo(leafletMap.current);

    leafletMap.current.on('click', (e: any) => {
      const newLat = parseFloat(e.latlng.lat.toFixed(4));
      const newLng = parseFloat(e.latlng.lng.toFixed(4));
      markerRef.current.setLatLng([newLat, newLng]);
      onLocationChange(newLat, newLng);
    });
  }, []);

  // Sync marker when lat/lng change externally
  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    }
  }, [lat, lng]);

  const healthColor = health === null ? '#2d7a35' : health > 70 ? '#2d7a35' : health > 40 ? '#f9a825' : '#c62828';
  const circ = 213.6;
  const arcOffset = health === null ? circ : circ - (health / 100) * circ;

  const envItems = [
    { id: 'temp', label: 'Temp °C', val: env ? env.avgTemp.toFixed(1) : '—', pct: env ? Math.min(100, (env.avgTemp / 40) * 100) : 0 },
    { id: 'hum', label: 'Humidity %', val: env ? Math.round(env.humidity) : '—', pct: env ? Math.min(100, env.humidity) : 0 },
    { id: 'rain', label: 'Rain mm', val: env ? env.weeklyRain.toFixed(1) : '—', pct: env ? Math.min(100, (env.weeklyRain / 50) * 100) : 0 },
    { id: 'wind', label: 'Wind km/h', val: env ? env.avgWind.toFixed(1) : '—', pct: env ? Math.min(100, (env.avgWind / 60) * 100) : 0 },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <div className="logo-leaf" />
          <div>
            <h1>Plant Monitor</h1>
            <p>Smart growth intelligence</p>
          </div>
        </div>
      </div>

      {/* Plant Selector */}
      <div className="section">
        <div className="section-title">Select Plant</div>
        <div className="plant-select">
          {(Object.keys(PLANTS) as PlantKey[]).map((key) => (
            <button
              key={key}
              className={`plant-btn${selectedPlant === key ? ' active' : ''}`}
              onClick={() => onSelectPlant(key)}
            >
              <span className="emoji">{PLANTS[key].emoji}</span>
              <span className="name">{PLANTS[key].name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Map */}
      <div className="section">
        <div className="section-title">Location — Click to Select</div>
        <div className="map-container" ref={mapRef} />
        <div className="location-info">
          <div className="location-dot" />
          <div className="location-text">
            <p>{locationName}</p>
            <small>{lat}°N, {lng}°E</small>
          </div>
        </div>
      </div>

      {/* Env Cards */}
      <div className="section">
        <div className="section-title">Live Environment</div>
        <div className="env-grid">
          {envItems.map((item) => (
            <div key={item.id} className="env-card">
              <div className="val">{item.val}</div>
              <div className="lbl">{item.label}</div>
              <div className="bar-wrap">
                <div className="bar" style={{ width: `${item.pct}%`, transition: 'width 0.6s' }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Health Ring */}
      <div className="section">
        <div className="section-title">Plant Health Score</div>
        <div className="health-ring">
          <svg width="80" height="80" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="34" fill="none" stroke="#1e3a1f" strokeWidth="6" />
            <circle
              cx="40" cy="40" r="34" fill="none"
              stroke={healthColor} strokeWidth="6"
              strokeDasharray={circ}
              strokeDashoffset={arcOffset}
              strokeLinecap="round"
              style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', transition: 'stroke-dashoffset 1s, stroke 0.5s' }}
            />
          </svg>
          <div className="score">{health ?? '—'}</div>
        </div>
        <div className="section-title" style={{ textAlign: 'center', marginTop: 0, marginBottom: 10 }}>
          AI Analysis
        </div>
        <div className={`ai-desc${aiLoading ? ' loading' : ''}`}>{aiDescription}</div>
      </div>
    </aside>
  );
}
