import React, { useState } from 'react';
import { Hammer, ChevronRight } from 'lucide-react';
import { isNatureShape } from '../../constants/natureData';
import { BuildBottomBarCollapsedFab } from './build/controlBottomBar/BuildBottomBarCollapsedFab';
import { BuildPaletteTab } from './build/controlBottomBar/BuildPaletteTab';
import { BuildBottomBarFooter } from './build/controlBottomBar/BuildBottomBarFooter';
export const ControlBottomBar = ({
  undoStack, handleUndo,
  redoStack, handleRedo,
  selectedShape, handleSelectShape,
  isDesigningDiagonal,
  selectedMaterial, setSelectedMaterial,
  selectedScale, setSelectedScale,
  favorites, setFavorites,
  blockRotation, setBlockRotation,
  recentBlocks,
  selectedEditBlockId,
  diagonalFirstPoint,
  buildMode, finishBuildMode,
  startPlacingPreset,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [manualPaletteMode, setManualPaletteMode] = useState('blocks');
  const paletteMode = manualPaletteMode;

  if (isCollapsed) {
    return <BuildBottomBarCollapsedFab onExpand={() => setIsCollapsed(false)} />;
  }

  const selectShape = (shape) => {
    handleSelectShape(shape);
    setManualPaletteMode(isNatureShape(shape) ? 'nature' : 'blocks');
  };

  const paletteTabProps = {
    paletteMode,
    setPaletteMode: setManualPaletteMode,
    selectedShape,
    handleSelectShape: selectShape,
    isDesigningDiagonal,
    selectedMaterial,
    setSelectedMaterial,
    selectedScale,
    setSelectedScale,
    selectedEditBlockId,
  };

  const footerProps = {
    selectedShape,
    selectedEditBlockId,
    diagonalFirstPoint,
    undoStack,
    handleUndo,
    redoStack,
    handleRedo,
    buildMode,
    finishBuildMode,
  };

  return (
    <div
      style={{
        position: 'absolute',
        right: '15px',
        top: '15px',
        bottom: '15px',
        width: '340px',
        background: 'rgba(10, 11, 20, 0.88)',
        border: '1px solid rgba(0, 229, 255, 0.3)',
        borderRadius: '20px',
        boxShadow: '-10px 0 40px rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(16px)',
        zIndex: 1100,
        display: 'flex',
        flexDirection: 'column',
        animation: 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        pointerEvents: 'auto',
        color: 'white',
        overflow: 'hidden',
        fontFamily: '"Outfit", "Inter", sans-serif',
      }}
    >
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(255, 255, 255, 0.02)',
      }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Hammer size={18} color="#00e5ff" />
          <span style={{ fontWeight: 'bold', fontSize: '15px', letterSpacing: '0.5px' }}>
            {buildMode === 'free' ? '🧱 フリー建築パレット' : '🧱 建築パレット'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsCollapsed(true)}
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: 'none',
            borderRadius: '50%',
            width: '28px',
            height: '28px',
            color: '#aaa',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = 'rgba(0, 229, 255, 0.15)';
            e.currentTarget.style.color = '#00e5ff';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
            e.currentTarget.style.color = '#aaa';
          }}
          title="パレットをたたむ"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '16px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
      }}
      >
        <BuildPaletteTab {...paletteTabProps} />
      </div>

      <BuildBottomBarFooter {...footerProps} />

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(120%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes pulse {
          0% { transform: scale(1); box-shadow: 0 0 20px rgba(0, 229, 255, 0.6); }
          50% { transform: scale(1.05); box-shadow: 0 0 28px rgba(0, 229, 255, 0.9); }
          100% { transform: scale(1); box-shadow: 0 0 20px rgba(0, 229, 255, 0.6); }
        }
      `}</style>
    </div>
  );
};
