import type { PlantConfig } from '../types';
import { GROWTH_STAGES, getGrowthStageIndex } from '../utils/plantUtils';

interface TulipSceneProps {
  health: number | null;
  plant: PlantConfig;
}

export function TulipScene({ health, plant }: TulipSceneProps) {
  const h = health === null ? 20 : Math.round(20 + (health / 100) * 120);
  const bloom = health !== null && health > 60;
  const stageIdx = health === null ? 0 : getGrowthStageIndex(health);

  return (
    <>
      <div className="tulip-scene">
        <div className="soil">
          <span style={{ fontSize: 11, color: '#8a6a50' }}>Soil moisture optimal</span>
        </div>
        {/* Stem */}
        <div
          className="stem"
          style={{
            height: h,
            left: 'calc(50% - 3px)',
            bottom: 40,
            position: 'absolute',
            width: 6,
            background: '#2d7a35',
            borderRadius: 3,
            transition: 'height 1.2s ease',
          }}
        />
        {/* Right leaf */}
        {h > 40 && (
          <div
            style={{
              position: 'absolute',
              left: 'calc(50% + 3px)',
              bottom: 40 + h * 0.3,
              width: 30,
              height: 14,
              background: '#2d7a35',
              borderRadius: '50%',
              transform: 'rotate(30deg)',
              transition: 'all 1s ease',
            }}
          />
        )}
        {/* Left leaf */}
        {h > 70 && (
          <div
            style={{
              position: 'absolute',
              left: 'calc(50% - 33px)',
              bottom: 40 + h * 0.5,
              width: 30,
              height: 14,
              background: '#2d7a35',
              borderRadius: '50%',
              transform: 'rotate(-30deg)',
              transition: 'all 1s ease',
            }}
          />
        )}
        {/* Flower head */}
        <div
          style={{
            position: 'absolute',
            left: 'calc(50% - 22px)',
            bottom: 40 + h,
            transition: 'all 1s ease',
          }}
        >
          {bloom ? (
            <>
              {[-60, 0, 60, 120, 180, -120].map((angle, i) => (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    width: 18,
                    height: 28,
                    borderRadius: '50%',
                    transformOrigin: '50% 100%',
                    background: i % 2 === 0 ? plant.petals[0] : plant.petals[1],
                    transform: `rotate(${angle}deg) translateY(-10px)`,
                    opacity: 0.9,
                    left: 13,
                    top: 0,
                    transition: 'all 1s ease',
                  }}
                />
              ))}
            </>
          ) : (
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: '50%',
                background: '#4a7a4e',
                margin: 4,
              }}
            />
          )}
        </div>
      </div>

      {/* Growth label */}
      <div className="growth-stage">
        {health === null
          ? 'Awaiting data...'
          : bloom
          ? `${plant.name} in full bloom`
          : `${plant.name} growing — ${health}% health`}
      </div>

      {/* Stage chips */}
      <div className="growth-stages">
        {GROWTH_STAGES.map((stage, i) => (
          <div key={stage} className={`stage-chip${i === stageIdx ? ' current' : ''}`}>
            <div className="stage-dot" />
            {stage}
          </div>
        ))}
      </div>
    </>
  );
}
