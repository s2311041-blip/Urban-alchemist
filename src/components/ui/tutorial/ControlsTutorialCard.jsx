import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../../store/useGameStore';

const BUILD_CONTROLS = '右側にブロックの形状・素材・デコレーション・消去のメニューが出ます。地面を2回タップ（ダブルクリック）すると配置できます（建築中も1本指で視点回転、2本指でズームができます）。Fボタンでブロックの向きを回転できます。';

const STEPS = [
  {
    title: '移動',
    body: '矢印キー（↑↓←→）で前後左右に歩けます。スペースキーでジャンプもできます。',
  },
  {
    title: '視点の操作',
    body: 'トラックパッドを1本指で押しながら動かすと視点が回ります。2本指で上下になぞると、ズーム（拡大・縮小）ができます。',
  },
  {
    title: '建築のやり方',
    body: `住民に話しかけて、建築モードに入ると、${BUILD_CONTROLS}`,
  },
  {
    title: '試し置き',
    body: '下のボタンを押すと、今だけ自由に建築を試せます。ここで置いたものはチュートリアルを終えると消えるので、気軽にお試しください（本番は住民の声を聞いてから組み立てます）。',
    practice: true,
  },
];

export const ControlsTutorialCard = () => {
  const [step, setStep] = useState(0);
  const [triedPractice, setTriedPractice] = useState(false);
  const practiceIds = useRef(new Set());
  const narrativeFeedback = useGameStore((s) => s.narrativeFeedback);
  const activeBug = useGameStore((s) => s.activeBug);
  const isQuestBoardOpen = useGameStore((s) => s.isQuestBoardOpen);
  const buildMode = useGameStore((s) => s.buildMode);
  const current = STEPS[step];
  const canFinish = triedPractice || buildMode === 'free';

  useEffect(() => {
    let known = new Set(
      useGameStore.getState().placedBlocks.map((block) => block?.id).filter(Boolean),
    );
    return useGameStore.subscribe((state) => {
      const allowPractice = !state.buildMode || state.buildMode === 'free';
      for (const block of state.placedBlocks ?? []) {
        if (!block?.id || known.has(block.id)) continue;
        known.add(block.id);
        if (allowPractice && !block.presetLocked) practiceIds.current.add(block.id);
      }
    });
  }, []);

  const finish = () => {
    const { placedBlocks, buildMode: mode, setPlacedBlocks, finishBuildMode, setControlsTutorialSeen } = useGameStore.getState();
    const drop = practiceIds.current;
    if (drop.size > 0) {
      setPlacedBlocks(placedBlocks.filter((block) => !drop.has(block.id)));
    }
    if (mode === 'free') finishBuildMode?.();
    setControlsTutorialSeen(true);
  };

  if (narrativeFeedback || activeBug || isQuestBoardOpen) return null;

  return (
    <div
      onPointerDown={(event) => event.stopPropagation()}
      style={{
        position: 'relative',
        width: 'min(640px, calc(100vw - 48px))',
        background: 'rgba(6, 16, 30, 0.94)',
        color: '#eaf4ff',
        border: '1px solid rgba(144, 202, 249, 0.45)',
        borderRadius: 16,
        padding: '18px 20px 18px',
        fontSize: 16,
        boxShadow: '0 12px 32px rgba(0,0,0,0.35)',
        pointerEvents: 'auto',
      }}
    >
      <div style={{ fontSize: 14, color: '#90caf9', fontWeight: 800, marginBottom: 4 }}>
        操作説明
        {' '}
        {step + 1}
        /
        {STEPS.length}
      </div>
      <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>
        {current.practice && buildMode === 'free' ? '試し置き中' : current.title}
      </div>
      <div style={{ fontSize: 17, lineHeight: 1.6, color: '#eceff1' }}>
        {current.practice && buildMode === 'free'
          ? '右側に建築パレットが開いています。ひと通り試せたら、「はじめる」ボタンを押すと試し置きが消えて本番がスタートします！'
          : current.body}
      </div>
      {current.practice && buildMode !== 'free' && (
        <button
          type="button"
          onClick={() => {
            setTriedPractice(true);
            useGameStore.getState().startDIY?.('free');
          }}
          style={{
            marginTop: 12,
            width: '100%',
            padding: '10px 12px',
            fontSize: 16,
            borderRadius: 10,
            border: '1px solid rgba(0, 229, 255, 0.45)',
            background: 'rgba(0, 229, 255, 0.12)',
            color: '#80deea',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          試しに置いてみる
        </button>
      )}
      {current.practice && buildMode === 'free' && (
        <div style={{
          marginTop: 12,
          padding: '10px 12px',
          borderRadius: 10,
          background: 'rgba(0, 229, 255, 0.08)',
          border: '1px solid rgba(0, 229, 255, 0.28)',
          fontSize: 16,
          lineHeight: 1.6,
          color: '#e0f7fa',
        }}
        >
          <div style={{ fontSize: 15, fontWeight: 800, color: '#80deea', marginBottom: 4 }}>
            建築の操作
          </div>
          {BUILD_CONTROLS}
        </div>
      )}
      <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
        <button
          type="button"
          onClick={() => { if (canFinish) finish(); }}
          disabled={!canFinish}
          style={{
            flex: 1,
            padding: '10px 8px',
            borderRadius: 10,
            border: 'none',
            fontSize: 16,
            background: 'rgba(255,255,255,0.08)',
            color: canFinish ? '#b0bec5' : 'rgba(176,190,197,0.35)',
            cursor: canFinish ? 'pointer' : 'not-allowed',
          }}
        >
          とばす
        </button>
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep((value) => value - 1)}
            style={{
              flex: 1,
              padding: '10px 8px',
              borderRadius: 10,
              border: 'none',
              fontSize: 16,
              background: 'rgba(255,255,255,0.08)',
              color: '#eaf4ff',
              cursor: 'pointer',
            }}
          >
            戻る
          </button>
        )}
        <button
          type="button"
          disabled={step === STEPS.length - 1 && !canFinish}
          onClick={() => {
            if (step < STEPS.length - 1) setStep(step + 1);
            else if (canFinish) finish();
          }}
          style={{
            flex: 1.4,
            padding: '10px 8px',
            borderRadius: 10,
            border: 'none',
            fontSize: 16,
            background: step === STEPS.length - 1 && !canFinish ? '#455a64' : '#1565c0',
            color: step === STEPS.length - 1 && !canFinish ? 'rgba(255,255,255,0.45)' : '#fff',
            fontWeight: 800,
            cursor: step === STEPS.length - 1 && !canFinish ? 'not-allowed' : 'pointer',
          }}
        >
          {step < STEPS.length - 1 ? '次へ' : 'はじめる'}
        </button>
      </div>
      <div style={{
        position: 'absolute',
        left: '50%',
        bottom: -9,
        transform: 'translateX(-50%)',
        width: 0,
        height: 0,
        borderLeft: '9px solid transparent',
        borderRight: '9px solid transparent',
        borderTop: '9px solid rgba(6, 16, 30, 0.94)',
      }}
      />
    </div>
  );
};
