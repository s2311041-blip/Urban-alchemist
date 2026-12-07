import React from 'react';
import { SATISFACTION_ATTRS, MIN_ISLAND_SATISFACTION } from '../../../constants/satisfactionAttributes';

const gaugeRowStyle = {
  display: 'flex',
  alignItems: 'center',
  marginBottom: '8px',
};

const gaugeBarContainerStyle = (height = 12, track = 'rgba(255, 255, 255, 0.1)') => ({
  flex: 1,
  height: `${height}px`,
  background: track,
  borderRadius: '6px',
  overflow: 'hidden',
  position: 'relative',
  marginRight: '8px',
});

function clampPercent(percent) {
  return Math.max(0, Math.min(100, percent));
}

function mixWithWhite(hex, amount) {
  const cleaned = String(hex).replace('#', '');
  if (cleaned.length !== 6) return hex;
  const n = parseInt(cleaned, 16);
  const mix = (channel) => Math.round(channel + (255 - channel) * amount);
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `rgb(${r}, ${g}, ${b})`;
}

function formatDelta(delta) {
  if (delta === 0) return '±0';
  return delta > 0 ? `+${delta}` : `${delta}`;
}

export function SatisfactionGaugePanel({
  values = {},
  baseline = null,
  deltas = null,
  compact = false,
  readable = false,
  showMinLine = true,
  showNumericDetail = false,
  title = null,
}) {
  const labelWidth = readable ? 64 : (compact ? 44 : 108);
  const fontSize = readable ? 17 : (compact ? 11 : 13);
  const barHeight = readable ? 26 : (showNumericDetail ? 14 : (compact ? 12 : 14));
  const detailNumbers = showNumericDetail && baseline != null;
  const valueColumnWidth = detailNumbers ? (readable ? 156 : 108) : (compact ? 42 : 48);

  return (
    <div>
      {title && (
        <div style={{
          fontSize: readable ? 15 : (compact ? 12 : 14),
          color: '#cfd8dc',
          marginBottom: 8,
          fontWeight: 600,
        }}
        >
          {title}
        </div>
      )}
      {SATISFACTION_ATTRS.map((attr) => {
        const value = values[attr.key] ?? 0;
        const baseValue = baseline?.[attr.key];
        const delta = deltas?.[attr.key]
          ?? (baseline != null ? Math.round(value - (baseValue ?? 0)) : null);

        return (
          <div style={{ ...gaugeRowStyle, marginBottom: readable ? 12 : gaugeRowStyle.marginBottom }} key={attr.key}>
            <div style={{
              width: labelWidth,
              fontSize,
              fontWeight: 'bold',
              color: '#eceff1',
              flexShrink: 0,
            }}
            >
              {compact ? attr.shortLabel : attr.label}
            </div>
            <div style={gaugeBarContainerStyle(barHeight)}>
              {(() => {
                const current = clampPercent(value);
                const origin = baseline != null ? clampPercent(baseValue ?? 0) : null;
                const rising = origin != null && current > origin;
                const falling = origin != null && current < origin;
                const solidEnd = rising ? origin : current;
                return (
                  <>
                    {falling && (
                      <div style={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: `${origin}%`,
                        background: attr.color,
                        opacity: 0.35,
                      }}
                      />
                    )}
                    <div style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: `${solidEnd}%`,
                      background: attr.color,
                    }}
                    />
                    {rising && (
                      <>
                        <div style={{
                          position: 'absolute',
                          left: `${origin}%`,
                          top: 0,
                          bottom: 0,
                          width: `${current - origin}%`,
                          background: mixWithWhite(attr.color, 0.62),
                        }}
                        />
                        <div style={{
                          position: 'absolute',
                          left: `${origin}%`,
                          top: 0,
                          bottom: 0,
                          width: 2,
                          marginLeft: -1,
                          background: '#fff',
                          zIndex: 3,
                        }}
                        />
                      </>
                    )}
                  </>
                );
              })()}
              {showMinLine && (
                <div style={{
                  position: 'absolute',
                  left: `${MIN_ISLAND_SATISFACTION}%`,
                  top: 0,
                  bottom: 0,
                  width: '2px',
                  background: 'rgba(255,80,80,0.55)',
                  zIndex: 2,
                }}
                />
              )}
            </div>
            <div style={{
              width: valueColumnWidth,
              textAlign: 'right',
              fontWeight: 'bold',
              fontSize: readable ? 18 : (showNumericDetail ? 12 : (compact ? 11 : 13)),
              color: value < MIN_ISLAND_SATISFACTION ? '#ef9a9a' : '#fff',
              flexShrink: 0,
              lineHeight: 1.25,
            }}
            >
              {detailNumbers ? (
                <>
                  <span style={{ color: readable ? '#cfd8dc' : '#90a4ae', fontWeight: 600 }}>
                    {Math.round(baseValue ?? 0)}
                  </span>
                  <span style={{ color: readable ? '#eceff1' : '#78909c', margin: '0 4px' }}>→</span>
                  <span>{Math.round(value)}</span>
                </>
              ) : (
                `${Math.round(value)}%`
              )}
            </div>
            {delta != null && (showNumericDetail || delta !== 0) && (
              <div style={{
                width: readable ? 64 : (showNumericDetail ? 40 : 32),
                textAlign: 'right',
                fontSize: readable ? 18 : (showNumericDetail ? 12 : 11),
                fontWeight: 700,
                color: delta > 0 ? '#81c784' : (delta < 0 ? '#ef5350' : '#b0bec5'),
                flexShrink: 0,
              }}
              >
                {formatDelta(Math.round(delta))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function PlanSatisfactionDeltas({ deltas }) {
  if (!deltas) return null;
  return (
    <div style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: '4px 8px',
      marginTop: 6,
    }}
    >
      {SATISFACTION_ATTRS.map((attr) => {
        const d = deltas[attr.key] ?? 0;
        if (d === 0) return null;
        return (
          <span
            key={attr.key}
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: d > 0 ? '#81c784' : '#ef5350',
            }}
          >
            {attr.shortLabel}
            {' '}
            {formatDelta(Math.round(d))}
          </span>
        );
      })}
    </div>
  );
}
