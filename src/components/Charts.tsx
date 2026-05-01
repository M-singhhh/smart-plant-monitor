import { useEffect, useRef } from 'react';
import type { WeatherData, PlantKey } from '../types';
import { PLANTS, average, scoreInRange } from '../utils/plantUtils';

// ─── shared chart defaults ────────────────────────────────────────────────────

const baseDataset = {
  borderColor: '#2d7a35',
  backgroundColor: 'rgba(45,122,53,0.15)',
  pointBackgroundColor: '#81c784',
  tension: 0.4,
};

const scaleDefaults = {
  x: { ticks: { color: '#4a7a4e', font: { size: 10 } }, grid: { color: '#1e3a1f' } },
  y: { ticks: { color: '#4a7a4e', font: { size: 10 } }, grid: { color: '#1e3a1f' } },
};

function useChart(
  ref: React.RefObject<HTMLCanvasElement | null>,
  builder: () => { type: string; data: any; options: any } | null,
  deps: any[]
) {
  const chartRef = useRef<any>(null);

  useEffect(() => {
    // @ts-ignore
    const Chart = window.Chart;
    if (!Chart || !ref.current) return;
    const cfg = builder();
    if (!cfg) return;
    if (chartRef.current) chartRef.current.destroy();
    chartRef.current = new Chart(ref.current, cfg);
    return () => { chartRef.current?.destroy(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

// ─── Temperature Chart ────────────────────────────────────────────────────────

export function TempChart({ weather }: { weather: WeatherData | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useChart(ref, () => {
    if (!weather) return null;
    const labels = weather.daily.time.map((d) => d.slice(5));
    return {
      type: 'line',
      data: {
        labels,
        datasets: [
          { ...baseDataset, data: weather.daily.temperature_2m_max, label: 'Max' },
          { borderColor: '#6fa870', backgroundColor: 'transparent', pointBackgroundColor: '#4a7a4e', tension: 0.4, data: weather.daily.temperature_2m_min, label: 'Min' },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: scaleDefaults },
    };
  }, [weather]);
  return <canvas ref={ref} />;
}

// ─── Humidity Chart ───────────────────────────────────────────────────────────

export function HumChart({ weather }: { weather: WeatherData | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useChart(ref, () => {
    if (!weather) return null;
    const labels = weather.daily.time.map((d) => d.slice(5));
    const humSampled = weather.hourly.relativehumidity_2m.filter((_, i) => i % 24 === 12).slice(0, 7);
    return {
      type: 'line',
      data: {
        labels,
        datasets: [{ ...baseDataset, borderColor: '#4fc3f7', backgroundColor: 'rgba(79,195,247,0.1)', pointBackgroundColor: '#81d4fa', data: humSampled }],
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: scaleDefaults },
    };
  }, [weather]);
  return <canvas ref={ref} />;
}

// ─── Rain Chart ───────────────────────────────────────────────────────────────

export function RainChart({ weather }: { weather: WeatherData | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useChart(ref, () => {
    if (!weather) return null;
    const labels = weather.daily.time.map((d) => d.slice(5));
    return {
      type: 'bar',
      data: {
        labels,
        datasets: [{ backgroundColor: 'rgba(45,122,53,0.6)', borderColor: '#2d7a35', borderRadius: 4, data: weather.daily.precipitation_sum }],
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: scaleDefaults },
    };
  }, [weather]);
  return <canvas ref={ref} />;
}

// ─── Growth Score Chart ───────────────────────────────────────────────────────

export function GrowthChart({ weather, plantKey }: { weather: WeatherData | null; plantKey: PlantKey }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useChart(ref, () => {
    if (!weather) return null;
    const plant = PLANTS[plantKey];
    const labels = weather.daily.time.map((d) => d.slice(5));
    const scores = weather.daily.temperature_2m_max.map((v, i) => {
      const avg = (v + weather.daily.temperature_2m_min[i]) / 2;
      return Math.round(scoreInRange(avg, plant.optTemp[0], plant.optTemp[1]) * 100);
    });
    return {
      type: 'line',
      data: {
        labels,
        datasets: [{ ...baseDataset, borderColor: '#a5d6a7', backgroundColor: 'rgba(165,214,167,0.15)', data: scores }],
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: scaleDefaults },
    };
  }, [weather, plantKey]);
  return <canvas ref={ref} />;
}

// ─── Radar Chart ──────────────────────────────────────────────────────────────

export function RadarChart({ weather }: { weather: WeatherData | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useChart(ref, () => {
    if (!weather) return null;
    const avgHum = average(weather.hourly.relativehumidity_2m.filter((v) => v != null).slice(0, 24));
    const avgWind = average(weather.hourly.windspeed_10m.filter((v) => v != null).slice(0, 24));
    const avgTemp = average(weather.daily.temperature_2m_max.map((v, i) => (v + weather.daily.temperature_2m_min[i]) / 2));
    const totalRain = weather.daily.precipitation_sum.reduce((a, b) => a + b, 0);
    return {
      type: 'radar',
      data: {
        labels: ['Temperature', 'Humidity', 'Rain', 'Wind', 'Sunlight'],
        datasets: [{
          data: [
            Math.min(100, Math.round((avgTemp / 40) * 100)),
            Math.min(100, Math.round(avgHum)),
            Math.min(100, Math.round((totalRain / 50) * 100)),
            Math.min(100, Math.round((avgWind / 60) * 100)),
            Math.round(Math.random() * 30 + 60),
          ],
          borderColor: '#2d7a35',
          backgroundColor: 'rgba(45,122,53,0.2)',
          pointBackgroundColor: '#81c784',
          tension: 0.1,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          r: {
            ticks: { color: '#4a7a4e', font: { size: 9 }, backdropColor: 'transparent' },
            grid: { color: '#1e3a1f' },
            angleLines: { color: '#1e3a1f' },
            pointLabels: { color: '#6fa870', font: { size: 10 } },
          },
        },
      },
    };
  }, [weather]);
  return <canvas ref={ref} />;
}

// ─── Overview Bar Chart ───────────────────────────────────────────────────────

export function OverviewChart({ weather }: { weather: WeatherData | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useChart(ref, () => {
    if (!weather) return null;
    const labels = weather.daily.time.map((d) => d.slice(5));
    return {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'Temp Max', data: weather.daily.temperature_2m_max.map((v) => parseFloat(v.toFixed(1))), backgroundColor: 'rgba(239,154,58,0.7)', borderRadius: 3 },
          { label: 'Precip', data: weather.daily.precipitation_sum.map((v) => parseFloat(v.toFixed(1))), backgroundColor: 'rgba(45,122,53,0.7)', borderRadius: 3 },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: true, labels: { color: '#4a7a4e', font: { size: 10 } } } },
        scales: scaleDefaults,
      },
    };
  }, [weather]);
  return <canvas ref={ref} />;
}
