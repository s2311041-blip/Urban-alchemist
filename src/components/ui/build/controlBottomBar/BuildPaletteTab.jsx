import React from 'react';
import { useShallow } from 'zustand/react/shallow';
import { BlockButton } from '../../BlockButton';
import { NaturePalette } from '../../NaturePalette';
import { BuildMaterialSection } from './BuildMaterialSection';
import { useGameStore } from '../../../../store/useGameStore';

export const BuildPaletteTab = (props) => {
  const {
    paletteMode, setPaletteMode,
    selectedShape, handleSelectShape, isDesigningDiagonal,
  } = props;
  const { poleAxis, setPoleAxis } = useGameStore(useShallow((state) => ({
    poleAxis: state.poleAxis,
    setPoleAxis: state.setPoleAxis,
  })));
  const axisButton = (axis, label) => {
    const active = (poleAxis === 'horizontal' ? 'horizontal' : 'vertical') === axis;
    return (
      <button
        type="button"
        onClick={() => setPoleAxis(axis)}
        style={{
          background: active ? 'rgba(0, 229, 255, 0.18)' : 'rgba(255,255,255,0.04)',
          color: active ? '#00e5ff' : '#ddd',
          border: active ? '1.5px solid #00e5ff' : '1px solid rgba(255,255,255,0.12)',
          borderRadius: 10,
          padding: '8px 6px',
          fontSize: 11,
          fontWeight: 'bold',
          cursor: 'pointer',
        }}
      >
        {label}
      </button>
    );
  };
  return (
    <>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setPaletteMode('blocks')}
                style={{
                  flex: 1,
                  background: paletteMode === 'blocks' ? 'rgba(0, 229, 255, 0.15)' : 'rgba(255,255,255,0.04)',
                  color: paletteMode === 'blocks' ? '#00e5ff' : '#aaa',
                  border: paletteMode === 'blocks' ? '1px solid rgba(0, 229, 255, 0.45)' : '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '10px',
                  padding: '8px',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                🧱 建築
              </button>
              <button
                onClick={() => setPaletteMode('nature')}
                style={{
                  flex: 1,
                  background: paletteMode === 'nature' ? 'rgba(105, 240, 174, 0.15)' : 'rgba(255,255,255,0.04)',
                  color: paletteMode === 'nature' ? '#69f0ae' : '#aaa',
                  border: paletteMode === 'nature' ? '1px solid rgba(105,240,174,0.45)' : '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '10px',
                  padding: '8px',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                🌿 植物
              </button>
            </div>

            {paletteMode === 'blocks' ? (
            <>
            {/* 形状選択セクション */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#00e5ff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                📦 ブロック形状
              </div>
              <div 
                style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(2, 1fr)', 
                  gap: '8px',
                  pointerEvents: (selectedShape === 'diagonal' && isDesigningDiagonal) ? 'none' : 'auto',
                  opacity: (selectedShape === 'diagonal' && isDesigningDiagonal) ? 0.5 : 1
                }}
              >
                <BlockButton active={selectedShape==='block'} onClick={()=>handleSelectShape('block')} color="#eceff1" label="立方体" shortcut="1" />
                <BlockButton active={selectedShape==='half'} onClick={()=>handleSelectShape('half')} color="#eceff1" label="ハーフ" shortcut="2" />
                <BlockButton active={selectedShape==='slope'} onClick={()=>handleSelectShape('slope')} color="#eceff1" label="階段" shortcut="3" />
                <BlockButton active={selectedShape==='pole'} onClick={()=>handleSelectShape('pole')} color="#eceff1" label="丸柱" shortcut="4" />
                <BlockButton active={selectedShape==='path'} onClick={()=>handleSelectShape('path')} color="#eceff1" label="歩道" shortcut="5" />
              </div>
              {selectedShape === 'pole' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {axisButton('vertical', '垂直')}
                  {axisButton('horizontal', '水平')}
                </div>
              )}

              {/* 装飾ブロック */}
              <div style={{ fontSize: '11px', fontWeight: 'bold', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>
                🪑 デコレーション
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                <BlockButton active={selectedShape==='bench'} onClick={()=>handleSelectShape('bench')} color="#00e5ff" label="ベンチ" />
                <BlockButton active={selectedShape==='light_pole'} onClick={()=>handleSelectShape('light_pole')} color="#00e5ff" label="街灯" />
                <BlockButton active={selectedShape==='sign_post'} onClick={()=>handleSelectShape('sign_post')} color="#00e5ff" label="案内看板" />
              </div>

              <BuildMaterialSection disabled={selectedShape === 'diagonal' && isDesigningDiagonal} />

              {/* 特殊ツール */}
              <div style={{ fontSize: '11px', fontWeight: 'bold', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>
                🔨 建築ツール
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                <BlockButton active={selectedShape==='eraser'} onClick={()=>handleSelectShape('eraser')} color="#ff5252" label="消去" isEraser={true} shortcut="9" />
              </div>
            </div>
            </>
            ) : (
              <NaturePalette
                handleSelectShape={handleSelectShape}
                disabled={selectedShape === 'diagonal' && isDesigningDiagonal}
              />
            )}

    </>
  );
};
