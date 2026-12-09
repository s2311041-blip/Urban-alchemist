import React, { useState } from 'react';
import { AR_HOME } from '../constants/arTheme';
import { normalizeParticipantNumber } from '../utils/participantNumber';

export function ArParticipantGate({ onSubmit }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const submit = (event) => {
    event.preventDefault();
    const number = normalizeParticipantNumber(value);
    if (!number) {
      setError('半角の数字だけを入力してください。文字や記号は使えません。');
      return;
    }
    onSubmit(number);
  };

  return (
    <div style={styles.page}>
      <form style={styles.card} onSubmit={submit}>
        <p style={styles.kicker}>柏の葉ワークショップ</p>
        <h1 style={styles.title}>整理番号</h1>
        <p style={styles.lead}>
          配られた番号を、半角の数字で入力してください。全角の数字は半角に直して受け付けます。
        </p>
        <label htmlFor="participant-number" style={styles.label}>
          整理番号
        </label>
        <input
          id="participant-number"
          value={value}
          inputMode="numeric"
          autoCapitalize="off"
          autoComplete="off"
          enterKeyHint="done"
          placeholder="半角数字（例：12）"
          onChange={(event) => {
            setValue(event.target.value);
            setError('');
          }}
          style={styles.input}
        />
        {error ? <p style={styles.error}>{error}</p> : null}
        <button type="submit" style={styles.button}>
          この番号ではじめる
        </button>
      </form>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100dvh',
    display: 'grid',
    placeItems: 'center',
    padding: 20,
    background: AR_HOME.bg,
    color: AR_HOME.text,
  },
  card: {
    width: 'min(420px, 100%)',
    background: AR_HOME.surface,
    borderRadius: AR_HOME.radius,
    boxShadow: AR_HOME.shadowLg,
    padding: '28px 22px 22px',
  },
  kicker: {
    margin: 0,
    fontSize: 13,
    fontWeight: 700,
    color: AR_HOME.primary,
  },
  title: {
    margin: '8px 0 0',
    fontSize: 32,
    lineHeight: 1.15,
  },
  lead: {
    margin: '12px 0 18px',
    fontSize: 16,
    lineHeight: 1.6,
    color: AR_HOME.textSecondary,
  },
  label: {
    display: 'block',
    fontSize: 14,
    fontWeight: 700,
    marginBottom: 8,
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    fontSize: 28,
    fontWeight: 800,
    letterSpacing: '0.04em',
    padding: '14px 16px',
    borderRadius: 12,
    border: `2px solid ${AR_HOME.border}`,
    color: AR_HOME.text,
    background: AR_HOME.surfaceMuted,
  },
  error: {
    margin: '10px 0 0',
    color: '#b91c1c',
    fontSize: 14,
  },
  button: {
    marginTop: 18,
    width: '100%',
    border: 'none',
    borderRadius: 12,
    background: AR_HOME.primary,
    color: '#fff',
    fontSize: 18,
    fontWeight: 800,
    padding: '14px 16px',
    cursor: 'pointer',
  },
};
