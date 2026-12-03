import React from 'react';
import { controlsGuidePanelStyle } from './hudPanelStyles';
import { SIDE_PANEL_INSET } from '../../../constants/uiLayout';
import { useGameStore } from '../../../store/useGameStore';

const Row = ({ keys, action }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
    <span style={{ color: '#ccc', lineHeight: 1.35 }}>{keys}</span>
    <span style={{ textAlign: 'right', lineHeight: 1.35 }}>{action}</span>
  </div>
);

export const ControlsGuidePanel = ({ viewMode }) => {
  const isWorldMapOpen = useGameStore((s) => s.isWorldMapOpen);
  const buildMode = useGameStore((s) => s.buildMode);

  if (isWorldMapOpen || buildMode) return null;

  return (
    <div style={{
      ...controlsGuidePanelStyle({
        position: 'absolute',
        bottom: `${SIDE_PANEL_INSET}px`,
        left: `${SIDE_PANEL_INSET}px`,
        background: 'rgba(0,0,0,0.72)',
        color: 'white',
        fontSize: '11px',
        display: 'flex',
        flexDirection: 'column',
        gap: '5px',
        pointerEvents: 'none',
        zIndex: 10,
        padding: '10px 12px',
        borderRadius: '12px',
        maxHeight: '42vh',
        overflowY: 'auto',
      }),
    }}
    >
      <div style={{ fontWeight: 'bold', marginBottom: '2px', fontSize: '12px', lineHeight: 1.3 }}>
        🎮 操作ガイド ({viewMode === 'tps' ? 'アバター' : '神様'})
      </div>

      {viewMode === 'tps' ? (
        <>
          <Row keys="矢印" action="前後左右に移動" />
          <Row keys="Space" action="ジャンプ" />
          <Row keys="1本指でドラッグ" action="視点を回す" />
          <Row keys="2本指で上下" action="ズーム" />
        </>
      ) : (
        <>
          <Row keys="1本指でドラッグ" action="視点を回す" />
          <Row keys="2本指で押してドラッグ" action="カメラを移動" />
          <Row keys="2本指で上下" action="ズーム" />
        </>
      )}
    </div>
  );
};
