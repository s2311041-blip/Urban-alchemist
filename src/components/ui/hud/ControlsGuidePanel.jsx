import React from 'react';
import { controlsGuidePanelStyle } from './hudPanelStyles';
import { SIDE_PANEL_INSET } from '../../../constants/uiLayout';
import { useInputProfile } from '../../../utils/useInputProfile';
import { useGameStore } from '../../../store/useGameStore';

const Row = ({ keys, action }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
    <span style={{ color: '#ccc', lineHeight: 1.35 }}>{keys}</span>
    <span style={{ textAlign: 'right', lineHeight: 1.35 }}>{action}</span>
  </div>
);

export const ControlsGuidePanel = ({ viewMode }) => {
  const inputProfile = useInputProfile();
  const isTouch = inputProfile === 'touch';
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
        {isTouch ? ' · スマホ' : ''}
      </div>

      {isTouch ? (
        viewMode === 'tps' ? (
          <>
            <Row keys="スワイプ" action="視点の回転" />
            <Row keys="ピンチ" action="ズーム" />
            <Row keys="下部メニュー" action="建築・街の記録（AR）" />
            <div style={{
              marginTop: '4px',
              padding: '8px 0 0',
              borderTop: '1px solid rgba(255,255,255,0.12)',
              fontSize: '11px',
              color: '#b0bec5',
              lineHeight: 1.45,
            }}
            >
              街の記録（投稿）はスマホ向けです。島内の歩き回りは現状PC向け（キーボード）で、タッチ用の移動UIは今後追加予定です。
            </div>
          </>
        ) : (
          <>
            <Row keys="ドラッグ" action="カメラ移動" />
            <Row keys="ピンチ" action="ズーム" />
          </>
        )
      ) : (
        viewMode === 'tps' ? (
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
        )
      )}
    </div>
  );
};
