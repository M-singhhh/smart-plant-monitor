import type { OptimizationResult } from '../types';

interface OptimizeTabProps {
  optimization: OptimizationResult | null;
}

interface AlgoCardProps {
  title: string;
  value: string | number;
  unit: string;
  rec: string;
}

function AlgoCard({ title, value, unit, rec }: AlgoCardProps) {
  return (
    <div className="algo-card">
      <div className="algo-title">{title}</div>
      <div className="algo-val">{value}</div>
      <div className="algo-sub">{unit}</div>
      <div className="rec">{rec}</div>
    </div>
  );
}

export function OptimizeTab({ optimization: opt }: OptimizeTabProps) {
  const empty = 'Sync data to compute';
  return (
    <div id="tab-optimize">
      <div className="algo-grid">
        <AlgoCard title="Optimal Watering" value={opt?.water ?? '—'} unit="ml / day" rec={opt?.recWater ?? empty} />
        <AlgoCard title="Sunlight Needed" value={opt?.sun ?? '—'} unit="hrs / day" rec={opt?.recSun ?? empty} />
        <AlgoCard title="Fertiliser Dose" value={opt?.fertiliser ?? '—'} unit="g / week" rec={opt?.recFert ?? empty} />
        <AlgoCard title="Soil pH Target" value={opt?.ph ?? '—'} unit="pH level" rec={opt?.recPh ?? empty} />
        <AlgoCard title="Temp Stress Index" value={opt?.stress ?? '—'} unit="risk %" rec={opt?.recStress ?? empty} />
        <AlgoCard title="Growth Velocity" value={opt?.growthVelocity ?? '—'} unit="mm / week" rec={opt?.recGrow ?? empty} />
      </div>
    </div>
  );
}
