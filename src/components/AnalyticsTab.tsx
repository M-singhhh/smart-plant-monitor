import type { WeatherData, PlantKey } from '../types';
import { GrowthChart, RadarChart, OverviewChart } from './Charts';

interface AnalyticsTabProps {
  weather: WeatherData | null;
  selectedPlant: PlantKey;
}

export function AnalyticsTab({ weather, selectedPlant }: AnalyticsTabProps) {
  return (
    <div id="tab-charts">
      <div className="charts-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 16 }}>
        <div className="chart-card">
          <h3>Growth Score Over Time</h3>
          <div className="chart-wrap">
            <GrowthChart weather={weather} plantKey={selectedPlant} />
          </div>
        </div>
        <div className="chart-card">
          <h3>Environment Radar</h3>
          <div className="chart-wrap" style={{ height: 200 }}>
            <RadarChart weather={weather} />
          </div>
        </div>
      </div>
      <div className="chart-card">
        <h3>Weekly Environmental Overview</h3>
        <div className="chart-wrap" style={{ height: 180 }}>
          <OverviewChart weather={weather} />
        </div>
      </div>
    </div>
  );
}
