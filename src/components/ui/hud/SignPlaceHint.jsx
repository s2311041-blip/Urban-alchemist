import React from 'react';
import { useGameStore } from '../../../store/useGameStore';

const ACCENT = '#90caf9';

/** 案内看板を初めて選んだとき、中央で読んで「次へ」を押すまで建築を止める。 */
export const SignPlaceHint = () => {
  const buildMode = useGameStore((state) => state.buildMode);
  const selectedShape = useGameStore((state) => state.selectedShape);
  const signTapHintSeen = useGameStore((state) => state.signTapHintSeen);
  const setSignTapHintSeen = useGameStore((state) => state.setSignTapHintSeen);
  if (!buildMode || selectedShape !== 'sign_post' || signTapHintSeen) return null;

  return (
    <div
      data-testid="sign-place-hint"
      onPointerDown={(event) => event.stopPropagation()}
      style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(5, 10, 20, 0.88)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        backdropFilter: 'blur(8px)',
        padding: 16,
        boxSizing: 'border-box',
      }}
    >
      <div style={{
        background: 'linear-gradient(135deg, rgba(20, 30, 50, 0.95), rgba(15, 20, 35, 0.98))',
        border: `1px solid ${ACCENT}55`,
        borderRadius: 24,
        width: 'min(90vw, 540px)',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255,255,255,0.1)',
        overflow: 'hidden',
      }}
      >
        <div style={{
          padding: '16px 24px',
          background: 'rgba(0, 0, 0, 0.2)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          fontSize: 13,
          color: 'rgba(255,255,255,0.6)',
          fontWeight: 500,
        }}
        >
          操作
        </div>
        <div style={{
          padding: '28px 24px',
          minHeight: 120,
          display: 'flex',
          alignItems: 'center',
          fontSize: 17,
          lineHeight: 1.6,
          color: '#eceff1',
          fontWeight: 700,
        }}
        >
          置いた看板をタップして文字を入力すると、看板に文字を表示できます。
        </div>
        <div style={{
          padding: '16px 24px',
          background: 'rgba(0, 0, 0, 0.2)',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          display: 'flex',
          justifyContent: 'flex-end',
        }}
        >
          <button
            type="button"
            onClick={() => setSignTapHintSeen(true)}
            style={{
              background: `${ACCENT}22`,
              color: ACCENT,
              border: `1px solid ${ACCENT}66`,
              padding: '10px 24px',
              borderRadius: 12,
              fontSize: 15,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            次へ ▶
          </button>
        </div>
      </div>
    </div>
  );
};
