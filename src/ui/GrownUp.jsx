import { useState } from 'react';
import { useText } from '../i18n/index.js';
import { newSum } from '../share/index.js';

// A sum that a small child cannot do: what comes after it needs a grown-up.
export function GrownUp({ onPassed }) {
  const t = useText();
  const [sum, setSum] = useState(newSum);
  const [answer, setAnswer] = useState('');
  const [missed, setMissed] = useState(false);

  const check = (e) => {
    e.preventDefault();
    if (Number(answer) === sum.answer) {
      onPassed();
      return;
    }
    setMissed(true);
    setSum(newSum());
    setAnswer('');
  };

  return (
    <form className="grown-up" onSubmit={check}>
      <label className="field">
        <span>{t.grownUp.ask}</span>
        <b>{sum.question} =</b>
        <input type="text" inputMode="numeric" autoComplete="off" enterKeyHint="done" maxLength={4} value={answer}
          onChange={(e) => setAnswer(e.target.value.replace(/\D/g, ''))} />
      </label>
      <p role="status">{missed && t.grownUp.missed}</p>
      <button type="submit" className="button primary" disabled={!answer}>{t.grownUp.next}</button>
    </form>
  );
}
