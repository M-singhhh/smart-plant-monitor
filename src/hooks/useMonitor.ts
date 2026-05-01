import { useState, useCallback } from 'react';
import type { WeatherData, PlantKey, EnvSnapshot, OptimizationResult } from '../types';
import { PLANTS, computeHealthScore, computeOptimizations, extractEnvSnapshot } from '../utils/plantUtils';
import { fetchWeatherData, reverseGeocode, generateAIDescription } from '../utils/api';

export interface MonitorState {
  weather: WeatherData | null;
  env: EnvSnapshot | null;
  health: number | null;
  optimization: OptimizationResult | null;
  aiDescription: string;
  aiLoading: boolean;
  weatherLoading: boolean;
  locationName: string;
  lat: number;
  lng: number;
}

export function useMonitor(initialPlant: PlantKey = 'tulip') {
  const [selectedPlant, setSelectedPlant] = useState<PlantKey>(initialPlant);
  const [state, setState] = useState<MonitorState>({
    weather: null,
    env: null,
    health: null,
    optimization: null,
    aiDescription: 'Fetch weather data to generate plant health analysis...',
    aiLoading: false,
    weatherLoading: false,
    locationName: 'Lucknow, India',
    lat: 26.85,
    lng: 80.95,
  });

  const syncWeather = useCallback(
    async (lat: number, lng: number, locName?: string) => {
      setState((s) => ({ ...s, weatherLoading: true, aiLoading: true, aiDescription: 'Analysing plant health...' }));
      try {
        const [weather, name] = await Promise.all([
          fetchWeatherData(lat, lng),
          locName ? Promise.resolve(locName) : reverseGeocode(lat, lng),
        ]);
        const plant = PLANTS[selectedPlant];
        const env = extractEnvSnapshot(weather);
        const health = computeHealthScore(env, plant);
        const optimization = computeOptimizations(env, plant);

        setState((s) => ({
          ...s,
          weather,
          env,
          health,
          optimization,
          weatherLoading: false,
          locationName: name,
          lat,
          lng,
        }));

        // Fire AI description separately so charts render immediately
        try {
          const desc = await generateAIDescription(
            plant.name,
            plant.optTemp,
            plant.optRain,
            env.avgTemp,
            env.weeklyRain,
            name
          );
          setState((s) => ({ ...s, aiDescription: desc, aiLoading: false }));
        } catch {
          setState((s) => ({
            ...s,
            aiDescription: 'AI analysis unavailable. Check API key configuration.',
            aiLoading: false,
          }));
        }
      } catch {
        setState((s) => ({
          ...s,
          weatherLoading: false,
          aiLoading: false,
          aiDescription: 'Failed to fetch weather data. Please try again.',
        }));
      }
    },
    [selectedPlant]
  );

  const selectPlant = useCallback(
    (plant: PlantKey) => {
      setSelectedPlant(plant);
      if (state.weather) {
        const p = PLANTS[plant];
        const env = extractEnvSnapshot(state.weather);
        const health = computeHealthScore(env, p);
        const optimization = computeOptimizations(env, p);
        setState((s) => ({ ...s, health, optimization }));
      }
    },
    [state.weather]
  );

  return { state, selectedPlant, selectPlant, syncWeather };
}
