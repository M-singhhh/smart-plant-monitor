export type PlantKey = 'tulip' | 'rose' | 'sunflower' | 'basil';

export interface PlantConfig {
  name: string;
  emoji: string;
  optTemp: [number, number];
  optHum: [number, number];
  optRain: [number, number];
  petals: [string, string];
  optPh: string;
}

export interface WeatherData {
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    weathercode: number[];
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    relativehumidity_2m: number[];
    precipitation: number[];
    windspeed_10m: number[];
  };
}

export interface EnvSnapshot {
  avgTemp: number;
  humidity: number;
  weeklyRain: number;
  avgWind: number;
}

export interface OptimizationResult {
  water: number;
  sun: number;
  fertiliser: number;
  ph: string;
  stress: number;
  growthVelocity: number;
  recWater: string;
  recSun: string;
  recFert: string;
  recPh: string;
  recStress: string;
  recGrow: string;
}
