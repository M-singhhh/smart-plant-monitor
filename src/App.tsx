import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { OverviewTab } from './components/OverviewTab';
import { AnalyticsTab } from './components/AnalyticsTab';
import { OptimizeTab } from './components/OptimizeTab';
import { useMonitor } from './hooks/useMonitor';
import type { PlantKey } from './types';

type Tab = 'overview' | 'charts' | 'optimize';

export default function App() {
  const { state, selectedPlant, selectPlant, syncWeather } = useMonitor('tulip');
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  // Initial fetch on mount
  useEffect(() => {
    syncWeather(state.lat, state.lng, state.locationName);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLocationChange = (lat: number, lng: number) => {
    syncWeather(lat, lng);
  };

  const handleSelectPlant = (plant: PlantKey) => {
    selectPlant(plant);
  };

  const handleSync = () => {
    syncWeather(state.lat, state.lng, state.locationName);
  };

  return (
    <div className="app">
      <Sidebar
        selectedPlant={selectedPlant}
        onSelectPlant={handleSelectPlant}
        env={state.env}
        health={state.health}
        aiDescription={state.aiDescription}
        aiLoading={state.aiLoading}
        locationName={state.locationName}
        lat={state.lat}
        lng={state.lng}
        onLocationChange={handleLocationChange}
      />

      <main className="main">
        <div className="main-header">
          <div className="tabs">
            {(['overview', 'charts', 'optimize'] as Tab[]).map((tab) => (
              <button
                key={tab}
                className={`tab${activeTab === tab ? ' active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'overview' ? 'Overview' : tab === 'charts' ? 'Analytics' : 'Optimize'}
              </button>
            ))}
          </div>
          <button
            className="fetch-btn"
            disabled={state.weatherLoading}
            onClick={handleSync}
          >
            {state.weatherLoading ? (
              <span className="spinner" />
            ) : (
              <span>&#8635;</span>
            )}
            {state.weatherLoading ? 'Syncing...' : 'Sync Weather'}
          </button>
        </div>

        <div className="content">
          {activeTab === 'overview' && (
            <OverviewTab
              weather={state.weather}
              health={state.health}
              selectedPlant={selectedPlant}
            />
          )}
          {activeTab === 'charts' && (
            <AnalyticsTab
              weather={state.weather}
              selectedPlant={selectedPlant}
            />
          )}
          {activeTab === 'optimize' && (
            <OptimizeTab optimization={state.optimization} />
          )}
        </div>
      </main>
    </div>
  );
}
