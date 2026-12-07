import React from 'react';
import { SPECIES, SHAPE_META, isColorableNatureShape, DEFAULT_NATURE_COLORS } from '../../constants/natureData';
import { useGameStore } from '../../store/useGameStore';
import { useShallow } from 'zustand/react/shallow';

const HUE_PRESETS = [0, 30, 55, 120, 170, 220, 280, 330];
const SINGLE_VARIANT_SHAPES = new Set(['turf', 'hedge']);
const TRUNK = '#6d4c41';
const STEM = '#43a047';

function PlantGlyph({ shape, color }) {
  const leaf = color || '#4caf50';
  const frame = { width: 64, height: 52, viewBox: '0 0 64 52', 'aria-hidden': true };
  if (shape === 'flower') {
    return (
      <svg {...frame}>
        <rect x="30" y="24" width="4" height="22" rx="2" fill={STEM} />
        <circle cx="32" cy="18" r="11" fill={leaf} />
      </svg>
    );
  }
  if (shape === 'shrub') {
    return (
      <svg {...frame}>
        <rect x="29" y="34" width="6" height="12" rx="2" fill={TRUNK} />
        <circle cx="32" cy="24" r="16" fill={leaf} />
      </svg>
    );
  }
  if (shape === 'turf') {
    return (
      <svg {...frame}>
        <rect x="8" y="34" width="48" height="8" rx="2" fill={leaf} />
        <path d="M14 34 L16 22 L18 34 M24 34 L26 18 L28 34 M34 34 L36 20 L38 34 M44 34 L46 24 L48 34" stroke={leaf} strokeWidth="2" fill="none" />
      </svg>
    );
  }
  if (shape === 'hedge') {
    return (
      <svg {...frame}>
        <rect x="8" y="14" width="48" height="28" rx="4" fill={leaf} />
      </svg>
    );
  }
  if (shape === 'street_tree') {
    return (
      <svg {...frame}>
        <rect x="29" y="28" width="6" height="18" rx="2" fill={TRUNK} />
        <circle cx="32" cy="20" r="14" fill={leaf} />
      </svg>
    );
  }
  return (
    <svg {...frame}>
      <rect x="29" y="30" width="6" height="16" rx="2" fill={TRUNK} />
      <ellipse cx="32" cy="20" rx="22" ry="14" fill={leaf} />
    </svg>
  );
}

const hslToHex = (h, s, l) => {
  const sat = s / 100;
  const lig = l / 100;
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = lig - c / 2;
  const [r, g, b] = h < 60
    ? [c, x, 0]
    : h < 120
      ? [x, c, 0]
      : h < 180
        ? [0, c, x]
        : h < 240
          ? [0, x, c]
          : h < 300
            ? [x, 0, c]
            : [c, 0, x];
  const toHex = (v) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

const hexToHue = (hex) => {
  const cleaned = hex.replace('#', '');
  if (cleaned.length !== 6) return 0;
  const r = parseInt(cleaned.slice(0, 2), 16) / 255;
  const g = parseInt(cleaned.slice(2, 4), 16) / 255;
  const b = parseInt(cleaned.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return 0;
  const h = max === r
    ? ((g - b) / d) % 6
    : max === g
      ? (b - r) / d + 2
      : (r - g) / d + 4;
  const hue = Math.round(h * 60);
  return hue < 0 ? hue + 360 : hue;
};

export const NaturePalette = ({ handleSelectShape, disabled = false }) => {
  const { 
    selectedShape,
    setSelectedNatureSpecies, 
    selectedNatureColors, 
    setSelectedNatureColor 
  } = useGameStore(useShallow(state => ({
    selectedShape: state.selectedShape,
    setSelectedNatureSpecies: state.setSelectedNatureSpecies,
    selectedNatureColors: state.selectedNatureColors,
    setSelectedNatureColor: state.setSelectedNatureColor
  })));

  const shapesInTab = Object.entries(SHAPE_META);

  const handleSelect = (shape, speciesId = null) => {
    handleSelectShape(shape);
    setSelectedNatureSpecies(speciesId);
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      marginTop: '8px',
      paddingTop: '8px',
      borderTop: '1px solid rgba(255,255,255,0.08)',
      pointerEvents: disabled ? 'none' : 'auto',
      opacity: disabled ? 0.45 : 1,
    }}>

      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#69f0ae', letterSpacing: '0.03em' }}>
        🌿 植物
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        {shapesInTab.map(([shapeKey, meta]) => {
          const speciesList = SINGLE_VARIANT_SHAPES.has(shapeKey)
            ? (SPECIES[shapeKey] ?? []).slice(0, 1)
            : (SPECIES[shapeKey] ?? []);
          const isColorShape = isColorableNatureShape(shapeKey);
          const currentColor = selectedNatureColors?.[shapeKey] ?? DEFAULT_NATURE_COLORS[shapeKey] ?? '#4caf50';
          const isActive = selectedShape === shapeKey;
          const glyphColor = isColorShape ? currentColor : (shapeKey === 'hedge' ? '#2e7d32' : '#66bb6a');

          return (
            <button
              key={shapeKey}
              type="button"
              onClick={() => handleSelect(shapeKey, isColorShape ? null : (speciesList[0]?.id ?? null))}
              style={{
                background: isActive ? 'rgba(105,240,174,0.18)' : 'rgba(255,255,255,0.06)',
                color: isActive ? '#69f0ae' : '#f5f5f5',
                border: isActive ? '2px solid #69f0ae' : '1px solid rgba(255,255,255,0.16)',
                borderRadius: '12px',
                padding: '12px 8px 10px',
                minHeight: '108px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                boxShadow: isActive ? '0 0 12px rgba(105,240,174,0.28)' : 'none',
              }}
            >
              <PlantGlyph shape={shapeKey} color={glyphColor} />
              <span style={{ fontSize: '15px', lineHeight: 1.2 }}>{meta.label}</span>
              {isColorShape && (
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.72)' }}>
                  自由色
                </span>
              )}
            </button>
          );
        })}
      </div>

      {isColorableNatureShape(selectedShape) && (() => {
        const currentColor = selectedNatureColors?.[selectedShape] ?? DEFAULT_NATURE_COLORS[selectedShape] ?? '#4caf50';
        const currentHue = hexToHue(currentColor);
        const label = SHAPE_META[selectedShape]?.label ?? '植物';
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#e8f5e9' }}>
              {label}の色
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="color"
                value={currentColor}
                onChange={(e) => setSelectedNatureColor(selectedShape, e.target.value)}
                style={{
                  width: '42px',
                  height: '34px',
                  border: 'none',
                  borderRadius: '8px',
                  background: 'transparent',
                  cursor: 'pointer',
                }}
              />
              <input
                type="range"
                min="0"
                max="360"
                value={currentHue}
                onChange={(e) => setSelectedNatureColor(selectedShape, hslToHex(Number(e.target.value), 75, 55))}
                style={{ flex: 1, accentColor: '#69f0ae' }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '6px' }}>
              {HUE_PRESETS.map((hue) => {
                const sw = hslToHex(hue, 75, 55);
                return (
                  <button
                    key={`${selectedShape}-${hue}`}
                    type="button"
                    onClick={() => setSelectedNatureColor(selectedShape, sw)}
                    style={{
                      height: '22px',
                      borderRadius: '999px',
                      border: currentColor.toLowerCase() === sw.toLowerCase() ? '2px solid #fff' : '1px solid rgba(255,255,255,0.25)',
                      background: sw,
                      cursor: 'pointer',
                    }}
                    title={sw}
                  />
                );
              })}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
