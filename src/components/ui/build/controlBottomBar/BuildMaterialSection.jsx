import React from 'react';
import { BUILD_MATERIAL_OPTIONS, MATERIAL_COLORS } from '../../../../constants/gameData';
import { useGameStore } from '../../../../store/useGameStore';
import { useShallow } from 'zustand/react/shallow';

/** 右パレット内の素材選択（左フロートパレットの代替・モバイル向け） */
export function BuildMaterialSection({ disabled = false }) {
  const store = useGameStore(useShallow((state) => ({
    selectedMaterial: state.selectedMaterial,
    setSelectedMaterial: state.setSelectedMaterial,
    selectedGlassColor: state.selectedGlassColor,
    setSelectedGlassColor: state.setSelectedGlassColor,
  })));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ fontSize: 12, fontWeight: 'bold', color: '#00e5ff' }}>
        🎨 素材
      </div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: 8,
        opacity: disabled ? 0.5 : 1,
        pointerEvents: disabled ? 'none' : 'auto',
      }}
      >
        {BUILD_MATERIAL_OPTIONS.map((mat) => {
          const active = store.selectedMaterial === mat.id;
          return (
            <div key={mat.id} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <button
                type="button"
                onClick={() => store.setSelectedMaterial(mat.id)}
                style={{
                  width: '100%',
                  background: active ? 'rgba(0, 229, 255, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                  color: 'white',
                  border: active ? '1.5px solid #00e5ff' : '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: 12,
                  padding: '10px 8px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  fontFamily: 'inherit',
                }}
              >
                <div style={{
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  background: mat.id === 'glass' && active
                    ? (store.selectedGlassColor || MATERIAL_COLORS.glass)
                    : MATERIAL_COLORS[mat.id],
                  border: '1px solid rgba(255,255,255,0.35)',
                  boxShadow: active ? '0 0 10px rgba(0,229,255,0.45)' : 'none',
                }}
                />
                <span style={{ fontSize: 11, fontWeight: 700 }}>{mat.label}</span>
              </button>
              {mat.id === 'glass' && active && (
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '4px 8px',
                  borderRadius: 8,
                  background: 'rgba(255,255,255,0.06)',
                }}
                >
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#fff' }}>色</span>
                  <input
                    type="color"
                    aria-label="ガラスの色"
                    value={store.selectedGlassColor || '#E1F5FE'}
                    onChange={(e) => store.setSelectedGlassColor(e.target.value)}
                    style={{
                      width: 36,
                      height: 24,
                      padding: 0,
                      border: '1px solid rgba(255,255,255,0.35)',
                      borderRadius: 6,
                      background: 'transparent',
                      cursor: 'pointer',
                    }}
                  />
                </label>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
