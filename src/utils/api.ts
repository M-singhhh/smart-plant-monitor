
console.log("ENV:", import.meta.env);
console.log("KEY:", import.meta.env.VITE_GEMINI_API_KEY);



import type { WeatherData } from '../types';

export async function fetchWeatherData(lat: number, lng: number): Promise<WeatherData> {
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${lat}&longitude=${lng}` +
    `&hourly=temperature_2m,relativehumidity_2m,precipitation,windspeed_10m` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode` +
    `&forecast_days=7&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Weather fetch failed');
  return res.json() as Promise<WeatherData>;
}

export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
    );
    const data = await res.json();
    return (
      data.address?.city ||
      data.address?.town ||
      data.address?.state ||
      data.display_name?.split(',')[0] ||
      'Selected Location'
    );
  } catch {
    return 'Selected Location';
  }
}

export async function generateAIDescription(
  plantName: string,
  optTemp: [number, number],
  optRain: [number, number],
  avgTemp: number,
  weeklyRain: number,
  locationName: string
): Promise<string> {

  const prompt =
    `You are a plant health expert. Analyze this data for a ${plantName} plant in 2 sentences (max 60 words):\n` +
    `- Average temperature: ${avgTemp.toFixed(1)}°C (optimal: ${optTemp[0]}–${optTemp[1]}°C)\n` +
    `- Weekly rainfall: ${weeklyRain.toFixed(1)}mm (optimal: ${optRain[0] * 7}–${optRain[1] * 7}mm)\n` +
    `- Location: ${locationName}\n` +
    `Give a concise health status and one key recommendation.`;

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

const res = await fetch(
  `https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
    }),
  }
);

if (!res.ok) {
  console.error("AI ERROR:", await res.text());
  throw new Error("AI fetch failed");
}

const data = await res.json();

return (
  data.candidates?.[0]?.content?.parts?.[0]?.text ||
  "Analysis unavailable."
);
}
