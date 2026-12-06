import { useState, useEffect } from 'react';
import { useI18n } from './I18nContext.jsx';
import { api, errText } from './api.js';

// A session from the server -> the shape used below.
const fromApi = (s) => ({ id: s.id, ar: s.titleAr, en: s.titleEn, host: s.host.name, avatar: s.host.avatar, start: Date.parse(s.startsAt), dur: s.durationMin, people: s.people, reminded: s.reminded });
const MIN = 60000;
const statusOf = (s, now) => now < s.start ? 'upcoming' : now < s.start + s.dur * MIN ? 'live' : 'ended';
const fmtDate = (ms, lang) => new Date(ms).toLocaleString(lang === 'ar' ? 'ar-EG' : lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function Live({ user, toast, go }) {
  const { t, lang } = useI18n();
  const [sessions, setSessions] = useState([]), [form, setForm] = useState(null), [now, setNow] = useState(Date.now());
  const load = () => api.live.list().then(l => setSessions(l.map(fromApi))).catch(e => toast(errText(t, e)));
  useEffect(() => { load(); const id = setInterval(() => { setNow(Date.now()); load(); }, 15000); return () => clearInterval(id); }, [user?.id]);
  const title = (s) => lang === 'ar' ? s.ar : s.en;
  // The meeting room is a real video room (Jitsi, or the link the teacher gave). The server sends the link only when we join.
  const join = async (s) => {
    if (!user) { toast(t('live_login_first')); setTimeout(() => go('login'), 900); return; }
    const tab = window.open('', '_blank'); // opened now so the browser does not block it
    try { const r = await api.live.join(s.id); if (tab) tab.location.href = r.meetingLink; else window.location.href = r.meetingLink; load(); }
    catch (e) { tab?.close(); toast(errText(t, e)); }
  };
  const toggleRemind = async (s) => {
    if (!user) { toast(t('live_login_first')); setTimeout(() => go('login'), 900); return; }
    try { await api.live.remind(s.id, !s.reminded); if (!s.reminded) toast(t('live_toast_remind')); load(); } catch (e) { toast(errText(t, e)); }
  };
  const save = async () => {
    const e = {}, ttl = form.title.trim(), when = form.when ? new Date(form.when).getTime() : 0;
    if (ttl.length < 3) e.title = 'live_err_title';
    if (!form.when) e.when = 'live_err_when'; else if (when <= Date.now()) e.when = 'live_err_past';
    setForm(f => ({ ...f, err: e })); if (Object.keys(e).length) return;
    try { await api.live.create({ title: ttl, startsAt: new Date(when).toISOString(), durationMin: +form.dur }); setForm(null); toast(t('live_created')); load(); }
    catch (err) { if (err.errors) setForm(f => ({ ...f, err: err.errors })); else toast(errText(t, err)); }
  };
  const fe = (k) => form.err?.[k] && <div className="email-error" role="alert" style={{ display: 'flex' }}>{t(form.err[k])}</div>;

  const list = sessions.filter(s => statusOf(s, now) !== 'ended').sort((a, b) => a.start - b.start);
  return (
    <div className="live-page">
      <div className="live-head">
        <div><div className="section-tag">{t('nav_live')}</div><h2 className="section-title" style={{ marginBottom: 8 }}>{t('live_title')}</h2><p className="section-sub">{t('live_sub')}</p></div>
        {user?.role === 'teacher' && !form && <button className="btn-primary" onClick={() => setForm({ title: '', when: '', dur: 60, err: {} })}>{t('live_schedule')}</button>}
      </div>
      {form && <div className="profile-card live-form">
        <div className="form-group"><label className="form-label">{t('live_form_title')}</label><input className={`form-input${form.err?.title ? ' invalid' : ''}`} value={form.title} onChange={e => setForm({ ...form, title: e.target.value, err: { ...form.err, title: '' } })} />{fe('title')}</div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">{t('live_form_when')}</label><input className={`form-input${form.err?.when ? ' invalid' : ''}`} type="datetime-local" value={form.when} onChange={e => setForm({ ...form, when: e.target.value, err: { ...form.err, when: '' } })} />{fe('when')}</div>
          <div className="form-group"><label className="form-label">{t('live_form_dur')}</label><select className="form-input" value={form.dur} onChange={e => setForm({ ...form, dur: e.target.value })}>{[30, 45, 60, 90].map(d => <option key={d} value={d}>{d}</option>)}</select></div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}><button className="btn-primary" onClick={save}>{t('live_form_save')}</button><button className="btn-secondary" onClick={() => setForm(null)}>✕</button></div>
      </div>}
      {list.length === 0 && <p style={{ color: 'var(--muted)' }}>{t('live_empty')}</p>}
      <div className="live-grid">{list.map(s => { const live = statusOf(s, now) === 'live'; return (
        <article key={s.id} className={`live-card ${live ? 'is-live' : ''}`}>
          <div className="live-card-top"><span className={`live-status ${live ? 'live' : ''}`}>{t(live ? 'live_now' : 'live_upcoming')}</span><span className="live-meta">{s.dur} {t('live_min')}</span></div>
          <div className="live-card-title">{title(s)}</div>
          <div className="live-card-host"><span>{s.avatar || '🎓'}</span> {t('by')} {s.host}</div>
          <div className="live-meta">📅 {fmtDate(s.start, lang)} · 👥 {s.people} {t('live_people')}</div>
          {live ? <button className="btn-primary" onClick={() => join(s)}>{t('live_join')}</button>
            : <button className="btn-secondary" onClick={() => toggleRemind(s)}>{t(s.reminded ? 'live_reminded' : 'live_remind')}</button>}
        </article>); })}</div>
    </div>
  );
}
