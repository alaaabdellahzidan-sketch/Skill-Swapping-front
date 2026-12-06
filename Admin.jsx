import { useState, useEffect } from 'react';
import { useI18n } from './I18nContext.jsx';
import { api, errText } from './api.js';

// The payment screenshot is private, so we download it with the admin token and show it from memory.
function Proof({ id }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let url;
    api.admin.proof(id).then(u => { url = u; setSrc(u); }).catch(() => {});
    return () => url && URL.revokeObjectURL(url);
  }, [id]);
  return src ? <a href={src} target="_blank" rel="noopener noreferrer"><img src={src} alt="" style={{ maxWidth: '100%', maxHeight: 260, borderRadius: 10, marginTop: 10 }} /></a> : null;
}

// Admin only: approve or refuse the registration payments. Approving activates the learner's account.
export default function Admin({ toast }) {
  const { t } = useI18n();
  const [list, setList] = useState(null);
  const load = () => api.admin.payments('pending_review').then(setList).catch(e => { toast(errText(t, e)); setList([]); });
  useEffect(() => { load(); }, []);
  const review = async (p, status) => {
    try { await api.admin.review(p.id, status); toast(t(status === 'approved' ? 'admin_approved' : 'admin_rejected')); load(); }
    catch (e) { toast(errText(t, e)); }
  };
  return (
    <div className="profile-page">
      <div className="section-tag">{t('nav_admin')}</div>
      <h2 className="section-title" style={{ marginBottom: 20 }}>{t('admin_title')}</h2>
      {list && list.length === 0 && <p style={{ color: 'var(--muted)' }}>{t('admin_empty')}</p>}
      {(list || []).map(p => (
        <div className="profile-card" key={p.id} style={{ marginBottom: 16 }}>
          <div className="profile-card-title"><bdi>{p.user.name}</bdi> · {p.amount} {p.currency}</div>
          <div className="request-skills" dir="ltr" style={{ textAlign: 'start' }}>{p.user.email} · {p.user.phone}</div>
          <div className="request-skills" dir="ltr" style={{ textAlign: 'start' }}>{p.purpose === 'live' ? `🎥 session #${p.refId} · ` : p.purpose === 'swap' ? '🔄 swap · ' : ''}{p.method}{p.senderAccount ? ` · ${p.senderAccount}` : ''} · #{p.transactionRef} · {new Date(p.createdAt).toLocaleString()}</div>
          <Proof id={p.id} />
          <div className="request-actions" style={{ marginTop: 14 }}>
            <button className="req-action-btn accept" onClick={() => review(p, 'approved')}>{t('admin_approve')}</button>
            <button className="req-action-btn reject" onClick={() => review(p, 'rejected')}>{t('admin_reject')}</button>
          </div>
        </div>
      ))}
    </div>
  );
}
