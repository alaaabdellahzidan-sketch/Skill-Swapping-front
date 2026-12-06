import { useState, useEffect } from 'react';
import { useI18n } from './I18nContext.jsx';
import { PAYMENT_CONFIG, PAYMENT_METHODS, EMPTY_PAYMENT, MAX_PROOF_BYTES, validatePayment, buildPaymentPayload } from './payment.js';
import { submitPayment } from './api.js';

const FIELD_ERR = { sender: 'pay_sender', ref: 'pay_ref' };

// Dedicated payment page — opens when a learner uses skill swapping (purpose 'swap') or joins a live session (purpose 'live', refId = session id).
// onBack(): close without paying · onDone(): leave after the receipt is submitted
export default function Checkout({ purpose, refId, onBack, onDone }) {
  const { t } = useI18n();
  const [p, setP] = useState(EMPTY_PAYMENT);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [preview, setPreview] = useState('');
  const m = PAYMENT_METHODS.find(x => x.id === p.method);

  useEffect(() => {
    if (!p.proof) { setPreview(''); return; }
    const u = URL.createObjectURL(p.proof); setPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [p.proof]);

  const err = (k) => errors[k] ? <div className="email-error" role="alert" style={{ display: 'flex' }}>{t(errors[k])}</div> : null;
  const pick = (x) => { if (x.soon) return; setP({ ...EMPTY_PAYMENT, method: x.id }); setErrors({}); };
  const set = (k) => (e) => {
    setP(x => ({ ...x, [k]: e.target.value }));
    setErrors(er => { const n = { ...er }; delete n[FIELD_ERR[k]]; delete n.submit; return n; });
  };
  const fld = (k) => `form-input${errors[FIELD_ERR[k]] ? ' invalid' : ''}`;
  const onProof = (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    if (!f.type.startsWith('image/')) return setErrors(er => ({ ...er, pay_proof: 'err_proof_type' }));
    if (f.size > MAX_PROOF_BYTES) return setErrors(er => ({ ...er, pay_proof: 'err_proof_size' }));
    setP(x => ({ ...x, proof: f })); setErrors(er => { const n = { ...er }; delete n.pay_proof; return n; });
  };

  const PAY_FIELDS = ['pay_method', 'pay_sender', 'pay_ref', 'pay_proof'];
  const submit = async () => {
    const e = validatePayment(p); setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try { await submitPayment(purpose, refId, buildPaymentPayload(p), p.proof); setDone(true); window.scrollTo?.(0, 0); }
    catch (e) {
      // field errors from the server (same keys as validatePayment); anything else is shown as one message
      const errs = e.errors || {}, other = Object.entries(errs).find(([k]) => !PAY_FIELDS.includes(k));
      setErrors({ ...errs, ...(other || !Object.keys(errs).length ? { submit: other ? other[1] : 'err_submit' } : {}) });
    }
    finally { setBusy(false); }
  };

  if (done) return (
    <div className="checkout-page"><div className="checkout-card checkout-status" role="status">
      <div className="pay-check pending">⏳</div>
      <div className="pay-status-title">{t('pay_pending_title')}</div>
      <div className="form-hint" style={{ marginBottom: 22 }}>{t('pay_pending_sub')}</div>
      <button className="btn-full" onClick={onDone}>{t('pay_pending_home')}</button>
    </div></div>
  );

  return (
    <div className="checkout-page"><div className="checkout-card">
      <button type="button" className="checkout-back" onClick={onBack} disabled={busy}>{t('pay_back')}</button>
      <div className="form-title">💳 {t('pay_page_title')}</div>
      <div className="form-sub">{t('pay_sub')}</div>
      <div className="pay-amount"><span>{t('pay_amount')}</span><strong dir="ltr">{PAYMENT_CONFIG.amount} {PAYMENT_CONFIG.currency}</strong></div>

      <div className="pay-methods" role="radiogroup" aria-label={t('pay_title')}>
        {PAYMENT_METHODS.map(x => (
          <button key={x.id} type="button" role="radio" aria-checked={p.method === x.id} disabled={!!x.soon}
            className={`pay-method${p.method === x.id ? ' active' : ''}`} onClick={() => pick(x)}>
            <span className="pay-icon">{x.icon}</span><span>{t(x.key)}</span>
            {x.soon && <span className="pay-soon">{t('pay_soon')}</span>}
          </button>
        ))}
      </div>
      {err('pay_method')}

      {m && (
        <div className="pay-details">
          <div className="pay-ins">{t(m.kind === 'fawry' ? 'pay_ins_fawry' : m.kind === 'wallet' ? 'pay_ins_wallet' : 'pay_ins_instapay')}</div>
          <div className="pay-receiver"><span>{t(m.kind === 'fawry' ? 'pay_to_fawry' : 'pay_to')}</span><strong dir="ltr">{PAYMENT_CONFIG.receivers[m.id]}</strong></div>

          {m.kind !== 'fawry' && (
            <div className="form-group">
              <label className="form-label">{t(m.kind === 'wallet' ? 'pay_sender_wallet' : 'pay_sender_insta')}</label>
              <input className={fld('sender')} dir="ltr" inputMode={m.kind === 'wallet' ? 'tel' : 'text'} value={p.sender} onChange={set('sender')}
                placeholder={m.kind === 'wallet' ? `${m.prefix}xxxxxxxx` : 'name@instapay'} aria-invalid={!!errors.pay_sender} />{err('pay_sender')}
            </div>
          )}
          <div className="form-group">
            <label className="form-label">{t(m.kind === 'fawry' ? 'pay_ref_fawry' : 'pay_ref')}</label>
            <input className={fld('ref')} dir="ltr" value={p.ref} onChange={set('ref')} maxLength={25} aria-invalid={!!errors.pay_ref} />{err('pay_ref')}
          </div>

          <div className="form-group">
            <label className="form-label">{t('pay_proof')}</label>
            <label className={`proof-box${errors.pay_proof ? ' invalid' : ''}`}>
              {preview ? <img className="proof-preview" src={preview} alt="" /> : <><span className="proof-icon">📷</span><span>{t('pay_proof_pick')}</span></>}
              <input type="file" accept="image/*" onChange={onProof} />
            </label>
            {p.proof && <button type="button" className="proof-remove" onClick={() => setP(x => ({ ...x, proof: null }))}>✕ {t('pay_proof_remove')}</button>}
            {err('pay_proof')}
          </div>
          <div className="form-hint">{t('pay_note_review')}</div>
        </div>
      )}

      {err('submit')}
      <button className="btn-full" style={{ marginTop: 18 }} onClick={submit} disabled={busy}>
        {busy ? t('pay_sending') : t('pay_submit')}
      </button>
    </div></div>
  );
}
