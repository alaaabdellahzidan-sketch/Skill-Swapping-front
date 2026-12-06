import { useState, useEffect, useRef } from 'react';
import { useI18n } from './I18nContext.jsx';
import { api } from './api.js';

// The server picks the 10 questions, checks every answer and decides pass/fail (so it cannot be faked in the browser).
export default function Exam({ skill, onPass, onRetry, onError }) {
  const { t } = useI18n();
  const [attempt, setAttempt] = useState(null);   // { attemptId, questions: [{ position, question, options }] }
  const questions = attempt?.questions || [];
  const medical = skill === 'Pharmacy' || skill === 'Nursing';
  const skillLabel = medical ? t('cat_' + skill.toLowerCase()) : skill;
  const [i, setI] = useState(0), [sel, setSel] = useState(null), [rightIdx, setRightIdx] = useState(null), [left, setLeft] = useState(60);
  const [result, setResult] = useState(null);     // { percent, passed } after the last question
  const timeout = useRef();
  const loading = !attempt;
  const done = attempt && i >= questions.length;

  useEffect(() => {
    api.exam.start().then(setAttempt).catch(onError);
    return () => clearTimeout(timeout.current);
  }, []);
  useEffect(() => {
    if (loading || done || sel !== null) return;
    const id = setInterval(() => setLeft(s => s - 1), 1000);
    return () => clearInterval(id);
  }, [loading, i, sel, done]);
  // After the last question, ask the server for the final result.
  useEffect(() => { if (done && !result) api.exam.finish(attempt.attemptId).then(setResult).catch(onError); }, [done]);

  const answer = async (idx) => {
    setSel(idx);
    try {
      const r = await api.exam.answer(attempt.attemptId, questions[i].position, idx); // the server tells us the right answer only now
      setRightIdx(r.correctIndex);
      timeout.current = setTimeout(() => { setI(x => x + 1); setSel(null); setRightIdx(null); setLeft(60); }, idx === -1 ? 1400 : 1500);
    } catch (e) { onError(e); }
  };
  useEffect(() => { if (!loading && !done && sel === null && left <= 0) answer(-1); });

  if (loading || (done && !result)) return (
    <div className="exam-loading"><div className="exam-loading-inner"><div className="exam-loading-spinner" />
      <div className="exam-loading-title">{t('exam_gen')}</div>
      <div className="exam-loading-sub">{t('exam_prep')} "{skillLabel}"...</div>
      <div className="exam-loading-dots"><span /><span /><span /></div></div></div>
  );
  if (done) {
    const ok = result.passed;
    return (
      <div className={`result-container ${ok ? '' : 'result-fail'}`}>
        <div className="result-icon">{ok ? '🏆' : '😔'}</div>
        <div className="result-title">{t(ok ? 'pass' : 'fail')}</div>
        <div className="result-score">{result.percent}%</div>
        <div className="result-msg">{t(ok ? 'res_pass' : 'res_fail')}</div>
        <button className="btn-primary" onClick={ok ? onPass : onRetry}>{t(ok ? 'res_btn_pass' : 'res_btn_fail')}</button>
      </div>
    );
  }
  const q = questions[i], answered = sel !== null && rightIdx !== null;
  return (
    <div className="exam-container">
      <div className="exam-header">
        <div className="exam-title">{t('exam_title')}</div><div className="exam-subtitle">{t('exam_subtitle')}</div>
        <div className="exam-skill-badge">🎯 {skillLabel}</div>
        {medical && <div className="exam-subtitle" style={{ fontSize: '0.8rem' }}>{t('exam_edu_note')}</div>}
        <div className="exam-progress-wrap"><div className="exam-progress-bar"><div className="exam-progress-fill" style={{ width: `${i / questions.length * 100}%` }} /></div>
          <div className="exam-q-count">{t('q')} {i + 1} {t('of')} {questions.length}</div></div>
      </div>
      <div className="exam-body">
        <div className="exam-timer-wrap"><div className={`exam-timer ${left <= 10 ? 'danger' : ''}`}>{Math.max(left, 0)}</div><div className="exam-timer-label">{t('timer_label')}</div></div>
        <div className="exam-question">{q.question}</div>
        <div className="exam-options">
          {q.options.map((o, k) => (
            <button key={k} disabled={sel !== null} aria-label={`${String.fromCharCode(65 + k)}: ${o}`}
              className={`exam-option ${sel !== null ? 'disabled' : ''} ${answered && k === rightIdx ? 'correct' : ''} ${answered && sel === k && k !== rightIdx ? 'wrong' : ''}`}
              onClick={() => answer(k)}>{o}</button>
          ))}
        </div>
        {answered && <div className={`exam-feedback ${sel === rightIdx ? 'correct' : 'wrong'}`} style={{ display: 'block' }}>
          {sel === -1 ? t('time_up') : t(sel === rightIdx ? 'correct' : 'wrong')}</div>}
      </div>
    </div>
  );
}
