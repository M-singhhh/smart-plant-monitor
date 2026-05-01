import type { PlantConfig, PlantKey, EnvSnapshot, OptimizationResult, WeatherData } from '../types';

export const PLANTS: Record<PlantKey, PlantConfig> = {
  tulip: {
    name: 'Tulip',
    emoji: '🌷',
    optTemp: [15, 20],
    optHum: [60, 70],
    optRain: [10, 25],
    petals: ['#e91e63', '#f48fb1'],
    optPh: '6.5',
  },
  rose: {
    name: 'Rose',
    emoji: '🌹',
    optTemp: [18, 24],
    optHum: [55, 65],
    optRain: [15, 30],
    petals: ['#c62828', '#ef9a9a'],
    optPh: '6.5',
  },
  sunflower: {
    name: 'Sunflower',
    emoji: '🌻',
    optTemp: [21, 26],
    optHum: [50, 60],
    optRain: [8, 20],
    petals: ['#f9a825', '#ffee58'],
    optPh: '6.0',
  },
  basil: {
    name: 'Basil',
    emoji: '🌿',
    optTemp: [20, 28],
    optHum: [65, 75],
    optRain: [12, 25],
    petals: ['#2e7d32', '#a5d6a7'],
    optPh: '6.0',
  },
};

export function average(arr: number[]): number {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

export function scoreInRange(val: number, lo: number, hi: number): number {
  if (val >= lo && val <= hi) return 1;
  if (val < lo) return Math.max(0, 1 - (lo - val) / lo);
  return Math.max(0, 1 - (val - hi) / hi);
}

export function computeHealthScore(env: EnvSnapshot, plant: PlantConfig): number {
  const tempScore = scoreInRange(env.avgTemp, plant.optTemp[0], plant.optTemp[1]);
  const humScore = scoreInRange(env.humidity, plant.optHum[0], plant.optHum[1]);
  const rainScore = scoreInRange(env.weeklyRain / 7, plant.optRain[0], plant.optRain[1]);
  return Math.round((tempScore * 0.4 + humScore * 0.35 + rainScore * 0.25) * 100);
}

export function extractEnvSnapshot(weather: WeatherData): EnvSnapshot {
  const daily = weather.daily;
  const hourly = weather.hourly;
  const avgTemp = average(
    daily.temperature_2m_max.map((v, i) => (v + daily.temperature_2m_min[i]) / 2)
  );
  const humidity = hourly.relativehumidity_2m.find((v) => v != null) ?? 60;
  const weeklyRain = daily.precipitation_sum.reduce((a, b) => a + b, 0);
  const avgWind = average(hourly.windspeed_10m.filter((v) => v != null).slice(0, 24));
  return { avgTemp, humidity, weeklyRain, avgWind };
}

export function computeOptimizations(
  env: EnvSnapshot,
  plant: PlantConfig
): OptimizationResult {
  const { avgTemp, humidity, weeklyRain, avgWind } = env;
  const tDiff = avgTemp - (plant.optTemp[0] + plant.optTemp[1]) / 2;
  const dailyRain = weeklyRain / 7;

  const water = Math.max(100, Math.round(350 - dailyRain * 10 + (avgTemp > 25 ? tDiff * 8 : 0)));
  const sun = Math.max(4, Math.round(6 + (avgTemp < plant.optTemp[0] ? 2 : 0)));
  const fertiliser = Math.round(8 + (avgTemp < 18 ? 4 : 0));
  const stress = Math.min(99, Math.round(Math.abs(tDiff) * 5 + (humidity > plant.optHum[1] ? 10 : 0)));
  const growthVelocity = Math.round(15 + (100 - stress) * 0.3);

  return {
    water,
    sun,
    fertiliser,
    ph: plant.optPh,
    stress,
    growthVelocity,
    recWater: dailyRain > plant.optRain[1] ? 'Skip watering today' : 'Water in early morning',
    recSun: avgTemp > 30 ? 'Provide shade 12–3 pm' : 'Full sun recommended',
    recFert: 'Apply NPK 10-10-10',
    recPh: `Add lime if below ${plant.optPh}`,
    recStress: stress > 50 ? 'High risk — adjust environment' : 'Conditions acceptable',
    recGrow: `Est. ${growthVelocity} mm growth next week`,
  };
}

export function getGrowthStageIndex(health: number): number {
  return Math.min(6, Math.floor((health / 100) * 7));
}

export const GROWTH_STAGES = ['Seed', 'Germination', 'Sprout', 'Vegetative', 'Bud', 'Flowering', 'Maturity'];
