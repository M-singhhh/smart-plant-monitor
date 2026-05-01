import type { WeatherData, PlantKey } from '../types';
import { PLANTS } from '../utils/plantUtils';
import { TempChart, HumChart, RainChart } from './Charts';
import { TulipScene } from './TulipScene';

interface OverviewTabProps {
  weather: WeatherData | null;
  health: number | null;
  selectedPlant: PlantKey;
}

export function OverviewTab({ weather, health, selectedPlant }: OverviewTabProps) {
  const plant = PLANTS[selectedPlant];

  return (
    <div id="tab-overview">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: 20, marginBottom: 20 }}>
        <div className="chart-card">
          <h3>7-Day Temperature Forecast</h3>
          <div className="chart-wrap">
            <TempChart weather={weather} />
          </div>
        </div>
        <div style={{ background: '#0a1208', border: '1px solid #1e3a1f', borderRadius: 12, padding: 16 }}>
          <h3 style={{ fontSize: 12, color: '#4a7a4e', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>
            {plant.name} Growth Stage
          </h3>
          <TulipScene health={health} plant={plant} />
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Humidity Trend</h3>
          <div className="chart-wrap">
            <HumChart weather={weather} />
          </div>
        </div>
        <div className="chart-card">
          <h3>Precipitation</h3>
          <div className="chart-wrap">
            <RainChart weather={weather} />
          </div>
        </div>
      </div>
    </div>
  );
}
