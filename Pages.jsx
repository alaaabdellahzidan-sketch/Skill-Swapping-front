import { useState, useMemo, useEffect, useRef } from 'react';
import { useI18n } from './I18nContext.jsx';
import { BLOCKED_DOMAINS, instructorProfiles, coursesData, COURSE_META } from './data2.js';
import { api, login, registerTeacher, registerLearner, errText, fileUrl } from './api.js';

const html = (s) => ({ dangerouslySetInnerHTML: { __html: s } });

export function About({ go }) {
  const { t } = useI18n();
  const team = [['👩‍💼', 'rgba(245,166,35,0.15)'], ['👨‍💻', 'rgba(45,212,191,0.15)'], ['👩‍🎨', 'rgba(224,92,92,0.15)'], ['👨‍🏫', 'rgba(245,166,35,0.15)']];
  return (
    <>
      <div className="about-hero">
        <div className="about-hero-text">
          <div className="section-tag">{t('about_tag')}</div>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(2.2rem,4vw,3.5rem)', fontWeight: 900, marginBottom: 20 }} {...html(t('about_h1'))} />
          <p style={{ color: 'var(--muted)', lineHeight: 1.8, maxWidth: 550, marginBottom: 28 }}>{t('about_sub')}</p>
          <button className="btn-primary" onClick={() => go('courses')}>{t('about_btn')}</button>
        </div>
        <div className="about-visual"><span className="av-emoji">🌍</span><div className="av-quote">{t('about_quote')}</div><div className="av-author">— B.B. King</div></div>
      </div>
      <section className="section">
        <div className="section-tag">{t('journey_tag')}</div><h2 className="section-title">{t('journey_title')}</h2>
        <div className="timeline" style={{ marginTop: 40 }}>
          {[2018, 2020, 2022, 2026].map((y, i) => (
            <div className="tl-item" key={y} style={i === 3 ? { paddingBottom: 0 } : null}>
              <div className="tl-dot" style={i === 3 ? { background: 'var(--teal)' } : null} />
              <div className="tl-year">{y}</div><div className="tl-title">{t(`tl${i + 1}t`)}</div><div className="tl-desc">{t(`tl${i + 1}d`)}</div>
            </div>
          ))}
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="section-tag">{t('team_tag')}</div><h2 className="section-title">{t('team_title')}</h2>
        <div className="team-grid" style={{ marginTop: 32 }}>
          {team.map(([e, bg], i) => <div className="team-card" key={i}><div className="team-avatar" style={{ background: bg }}>{e}</div><div className="team-name">{t('n' + (i + 1))}</div><div className="team-role">{t('r' + (i + 1))}</div></div>)}
        </div>
      </section>
      <footer><div className="footer-bottom" style={{ border: 'none', padding: '20px 0 0' }}><div className="footer-copy">© 2026 Skill Swapping Inc.</div></div></footer>
    </>
  );
}

function RoleSelect({ value, onChange }) {
  const { t } = useI18n();
  return (
    <div className="role-select-wrap">
      <div className="role-label">{t('reg_acct')}</div>
      <div className="role-options">
        {[['learner', '📚'], ['teacher', '🎓']].map(([r, ic]) => (
          <div key={r} role="button" tabIndex={0} className={`role-option ${value === r ? 'active' : ''}`} onClick={() => onChange(r)}
               onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onChange(r)}>
            <span className="role-icon">{ic}</span><span className="role-title">{t(`role_${r}_title`)}</span><span className="role-desc">{t(`role_${r}_desc`)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Login({ go, toast, setUser, startExam }) {
  const { t } = useI18n();
  const [f, setF] = useState({ email: '', pass: '' });
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!f.email || !f.pass) return toast(t('toast_fill_fields'));
    setBusy(true);
    try {
      const u = await login(f.email.trim(), f.pass); // the server decides the role (learner / teacher / admin)
      setUser(u); toast(t('toast_login_success'));
      if (u.role === 'teacher' && !u.examPassed) startExam(u.skill); // a teacher who has not passed yet continues with the exam
      else go(u.role === 'admin' ? 'admin' : 'courses');
    } catch (e) { toast(errText(t, e)); }
    finally { setBusy(false); }
  };
  return (
    <div className="auth-page">
      <div className="auth-left"><div className="auth-form">
        <div className="form-title">{t('login_title')}</div><div className="form-sub">{t('login_sub')}</div>
        <div className="form-group"><label className="form-label">{t('login_email')}</label>
          <input className="form-input" type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} placeholder="name@email.com" /></div>
        <div className="form-group"><label className="form-label">{t('login_pass')}</label>
          <PasswordInput className="form-input" value={f.pass} onChange={e => setF({ ...f, pass: e.target.value })} placeholder={t('login_pass_ph')} /></div>
        <div className="form-check"><label className="check-label"><input type="checkbox" /> <span>{t('login_remember')}</span></label><a className="forgot-link">{t('login_forgot')}</a></div>
        <button className="btn-full" onClick={submit} disabled={busy}>{t('login_btn')}</button>
        <div className="auth-switch"><span>{t('login_switch')}</span> <a onClick={() => go('register')}>{t('login_link')}</a></div>
      </div></div>
      <div className="auth-right"><div className="auth-illustration">🎓</div><div className="auth-right-title">{t('login_right_title')}</div><div className="auth-right-sub">{t('login_right_sub')}</div></div>
    </div>
  );
}

const SPECS = ['💻 Web Development', '🐍 Python Programming', '📊 Data Science', '🤖 Machine Learning', '🎨 UI/UX Design', '🔒 Cybersecurity', '📱 Mobile Development', '⚙️ DevOps'];
const isUni = (e) => {
  if (!e.includes('@')) return false;
  const d = e.split('@')[1].toLowerCase();
  if (!d.includes('.') || BLOCKED_DOMAINS.includes(d)) return false;
  return [/\.edu$/, /\.edu\.\w+$/, /\.ac\.\w+$/, /uni\./, /university/, /college/].some(p => p.test(d));
};
// Names: letters from any language (Arabic, Latin, accented...), with spaces, hyphens or apostrophes between words.
const NAME_CHARS = /^[\p{L}\p{M} '’\-]*$/u, NAME_RE = /^[\p{L}\p{M}]+(?:[ '’\-][\p{L}\p{M}]+)*$/u;
const isName = (s, max) => { const v = s.trim(); return v.replace(/[^\p{L}]/gu, '').length >= 2 && v.length <= max && NAME_RE.test(v); };
// Bio: letters (Arabic/English), spaces and basic punctuation only; max 100; no digits; no Arabic+English mixed inside one word; must look readable.
const BIO_MAX = 100, BIO_CHARS = /^[\p{L}\p{M} .,!?'’()\-–:؛،؟]*$/u;
const bioProblem = (s, full = false) => {
  const v = s.trim();
  if (/\p{N}/u.test(v)) return 'err_bio_digits';
  if (!BIO_CHARS.test(v)) return 'err_bio_chars';
  const words = v.split(/[\s.,!?'’()\-–:؛،؟]+/).filter(Boolean);
  if (words.some(w => /\p{Script=Arabic}/u.test(w) && /\p{Script=Latin}/u.test(w))) return 'err_bio_mixed';
  if (/(\p{L})\1{3,}/u.test(v) || words.some(w => w.length > 20)) return 'err_bio_gibberish';
  if (full && v.replace(/[^\p{L}]/gu, '').length < 10) return 'err_bio_short';
  return '';
};

// Skills are grouped into related fields: a person may only combine skills from ONE field.
const SKILL_FIELDS = [
  { id: 'tech', icon: '💻', skills: ['HTML & CSS', 'JavaScript', 'React', 'Node.js', 'Python', 'Mobile Development', 'Databases & SQL', 'DevOps', 'Machine Learning', 'Deep Learning', 'Data Analysis', 'Data Visualization', 'Ethical Hacking', 'Network Security'] },
  { id: 'design', icon: '🎨', skills: ['UI/UX Design', 'Figma', 'Graphic Design', 'Design Systems', 'User Research', 'Prototyping'] },
  { id: 'medical', icon: '🩺', skills: ['Pharmacology', 'Clinical Pharmacy', 'Drug Interactions', 'Nursing Fundamentals', 'Patient Care', 'First Aid', 'Infection Control', 'Vital Signs'] },
  { id: 'business', icon: '📈', skills: ['Digital Marketing', 'SEO', 'Content Writing', 'Social Media', 'Business Analytics', 'Project Management'] },
];
const SPEC_FIELD = { 'Web Development': 'tech', 'Python Programming': 'tech', 'Data Science': 'tech', 'Machine Learning': 'tech', 'Cybersecurity': 'tech', 'Mobile Development': 'tech', 'DevOps': 'tech', 'UI/UX Design': 'design', Pharmacy: 'medical', Nursing: 'medical' };
const fieldOf = (skill) => SKILL_FIELDS.find(f => f.skills.includes(skill))?.id;
const MAX_SKILLS = 6;

function SkillPicker({ value, onChange, only }) {
  const { t } = useI18n();
  const [msg, setMsg] = useState('');
  const active = only || (value.length ? fieldOf(value[0]) : null);
  const fname = (id) => t('field_' + id);
  const click = (s, fid) => {
    if (active && active !== fid) { setMsg(t('sp_unrelated').replace('{f}', fname(active))); return; }
    if (value.includes(s)) { onChange(value.filter(x => x !== s)); setMsg(''); return; }
    if (value.length >= MAX_SKILLS) { setMsg(t('sp_max')); return; }
    onChange([...value, s]); setMsg('');
  };
  return (
    <div className="skill-picker">
      {SKILL_FIELDS.filter(f => !only || f.id === only).map(f => { const locked = active && active !== f.id; return (
        <div key={f.id} className={`sp-field ${locked ? 'locked' : ''}`}>
          <div className="sp-label">{f.icon} {fname(f.id)}</div>
          <div className="sp-chips">{f.skills.map(s => (
            <button type="button" key={s} aria-pressed={value.includes(s)} aria-disabled={!!locked} className={`sp-chip ${value.includes(s) ? 'on' : ''}`} onClick={() => click(s, f.id)}>{s}</button>))}</div>
        </div>); })}
      {msg && <div className="email-error" role="alert" style={{ display: 'flex' }}>{msg}</div>}
      <div className="form-hint">{active && !only ? t('sp_locked_hint').replace('{f}', fname(active)) : t('sp_hint')} · {value.length}/{MAX_SKILLS}</div>
    </div>
  );
}

function PasswordInput({ className, value, onChange, placeholder, invalid }) {
  const { t } = useI18n();
  const [show, setShow] = useState(false);   // stays visible until the eye is pressed again
  return (
    <div className="pass-wrap">
      <input className={className} type={show ? 'text' : 'password'} value={value} onChange={onChange} placeholder={placeholder} aria-invalid={invalid} />
      <button type="button" className="pass-eye" aria-pressed={show} aria-label={t(show ? 'pass_hide' : 'pass_show')} onClick={() => setShow(x => !x)}>{show ? '🙈' : '👁️'}</button>
    </div>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MED_SPECS = [['Pharmacy', '💊', 'cat_pharmacy'], ['Nursing', '🩺', 'cat_nursing']];

export function Register({ go, toast, setUser, startExam }) {
  const { t } = useI18n();
  const [role, setRole] = useState('learner');
  const [emailType, setEmailType] = useState('university');
  const [f, setF] = useState({ fname: '', lname: '', email: '', phone: '', pass: '', bio: '', spec: '' });
  const [skills, setSkills] = useState([]);          // skills a learner wants to learn
  const [teachSkills, setTeachSkills] = useState([]); // extra skills a teacher wants to teach
  const [errors, setErrors] = useState({}); // { field: translationKey }
  const [photo, setPhoto] = useState('');       // preview address of the chosen photo
  const [photoFile, setPhotoFile] = useState(null); // the real file we upload
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState('form'); // learners: 'form' → 'pay' (separate payment page)
  const clearErr = (k) => setErrors(e => { if (!e[k]) return e; const n = { ...e }; delete n[k]; return n; });
  const set = (k) => (e) => {
    const v = e.target.value; setF({ ...f, [k]: v });
    // names: flag digits/symbols immediately while typing
    const live = (k === 'fname' || k === 'lname') ? (!NAME_CHARS.test(v) ? `err_${k}_chars` : '') : k === 'bio' ? bioProblem(v) : '';
    if (live) setErrors(er => ({ ...er, [k]: live })); else clearErr(k);
  };
  const cls = (k) => `form-input${errors[k] ? ' invalid' : ''}`;
  const fe = (k) => errors[k] ? <div className="email-error" role="alert" style={{ display: 'flex' }}>{t(errors[k])}</div> : null;
  const strength = useMemo(() => {
    const p = f.pass; let s = 0;
    if (p.length >= 8) s++; if (/[A-Z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  }, [f.pass]);
  const onPhoto = (e) => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    if (!file.type.startsWith('image/')) return setErrors(er => ({ ...er, photo: 'err_photo_type' }));
    if (file.size > 2 * 1024 * 1024) return setErrors(er => ({ ...er, photo: 'err_photo_size' }));
    setPhoto(URL.createObjectURL(file)); setPhotoFile(file); clearErr('photo');
  };
  const validate = () => {
    const e = {}, email = f.email.trim(), p = f.pass, phone = f.phone.trim(), digits = phone.replace(/\D/g, '');
    if (!f.fname.trim()) e.fname = 'err_fname'; else if (!isName(f.fname, 20)) e.fname = 'err_fname_chars';
    if (!f.lname.trim()) e.lname = 'err_lname'; else if (!isName(f.lname, 25)) e.lname = 'err_lname_chars';
    if (!email) e.email = 'err_email_req';
    else if (!EMAIL_RE.test(email)) e.email = 'err_email';
    else if (role === 'teacher' && emailType === 'university' && !isUni(email)) e.email = 'err_uni';
    if (!phone) e.phone = 'err_phone_req';
    else if (!/^\+?[\d\s\-()]+$/.test(phone) || digits.length < 7 || digits.length > 15) e.phone = 'err_phone';
    if (!p) e.pass = 'err_pass_req';
    else if (p.length < 8 || !/\d/.test(p) || !/[^A-Za-z0-9]/.test(p)) e.pass = 'err_pass';
    if (role === 'teacher') {
      if (!f.spec) e.spec = 'err_spec';
      if (!f.bio.trim()) e.bio = 'err_bio'; else if (bioProblem(f.bio, true)) e.bio = bioProblem(f.bio, true);
      if (!photo) e.photo = errors.photo === 'err_photo_type' || errors.photo === 'err_photo_size' ? errors.photo : 'err_photo';
    }
    return e;
  };
  const submit = async () => {
    const e = validate(); setErrors(e);
    if (Object.keys(e).length) return;
    if (role === 'teacher') {
      setBusy(true);
      try {
        const u = await registerTeacher({ ...account, specialty: f.spec, bio: f.bio.trim(), teachSkills, emailType }, photoFile);
        setUser(u); toast(t('toast_registered'));
        setTimeout(() => startExam(f.spec), 700);
      } catch (err) {
        if (err.errors) setErrors(err.errors); else toast(errText(t, err)); // the server uses the same error keys as validate()
      } finally { setBusy(false); }
    } else {
      setBusy(true);
      try {
        const u = await registerLearner(account); // no payment at sign-up
        setUser(u); toast(t('toast_registered')); go('home');
      } catch (err) {
        if (err.errors) setErrors(err.errors); else toast(errText(t, err));
      } finally { setBusy(false); }
    }
  };
  const teacher = role === 'teacher';
  const account = { firstName: f.fname.trim(), lastName: f.lname.trim(), email: f.email.trim(), phone: f.phone.trim(), password: f.pass, role, skills };
  return (
    <div className="auth-page">
      <div className="auth-left"><div className="auth-form">
        <div className="form-title">{t('reg_title')}</div><div className="form-sub">{t('reg_sub')}</div>
        <RoleSelect value={role} onChange={(r) => { setRole(r); setErrors({}); }} />
        <div className="form-row">
          <div className="form-group"><label className="form-label">{t('reg_fname')}</label><input className={cls('fname')} value={f.fname} onChange={set('fname')} maxLength={20} aria-invalid={!!errors.fname} />{fe('fname')}</div>
          <div className="form-group"><label className="form-label">{t('reg_lname')}</label><input className={cls('lname')} value={f.lname} onChange={set('lname')} maxLength={25} aria-invalid={!!errors.lname} />{fe('lname')}</div>
        </div>
        <div className="form-group">
          <label className="form-label">{t('reg_email')}</label>
          {teacher && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                {['university', 'regular'].map(k => (
                  <button key={k} type="button" onClick={() => { setEmailType(k); clearErr('email'); }}
                    style={{ flex: 1, padding: 9, borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
                      border: `1.5px solid ${emailType === k ? 'var(--accent)' : 'var(--border)'}`,
                      background: emailType === k ? 'rgba(245,166,35,0.1)' : 'var(--surface2)', color: emailType === k ? 'var(--accent)' : 'var(--muted)' }}>
                    {t(k === 'university' ? 'email_uni' : 'email_reg')}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 6 }}>{t(emailType === 'university' ? 'email_hint_uni' : 'email_hint_reg')}</div>
            </div>
          )}
          <input className={cls('email')} type="email" value={f.email} onChange={set('email')} placeholder="name@university.edu" aria-invalid={!!errors.email} />
          {fe('email')}
        </div>
        <div className="form-group"><label className="form-label">{t('reg_phone')}</label><input className={cls('phone')} type="tel" value={f.phone} onChange={set('phone')} placeholder="+20 1x xxxx xxxx" aria-invalid={!!errors.phone} />{fe('phone')}</div>
        <div className="form-group"><label className="form-label">{t('reg_pass')}</label>
          <PasswordInput className={cls('pass')} value={f.pass} onChange={set('pass')} placeholder={t('reg_pass_ph')} invalid={!!errors.pass} />
          {fe('pass')}
          <div className="strength-bar"><div className="strength-fill" style={{ width: `${strength * 25}%`, background: ['var(--border)', 'var(--accent2)', 'var(--accent)', 'var(--teal)', 'var(--success)'][strength] }} /></div>
          <div className="form-hint">{t('reg_hint2')}</div></div>
        {!teacher ? (
          <div className="form-group"><label className="form-label">{t('reg_learn_skills')}</label>
            <SkillPicker value={skills} onChange={setSkills} /></div>
        ) : (
          <>
            <div className="form-group"><label className="form-label">{t('reg_spec')}</label>
              <select className={cls('spec')} value={f.spec} onChange={e => { set('spec')(e); setTeachSkills(sk => sk.filter(x => fieldOf(x) === SPEC_FIELD[e.target.value])); }} aria-invalid={!!errors.spec}>
                <option value="">{t('reg_spec_sel')}</option>
                {SPECS.map(s => <option key={s} value={s.replace(/^\S+\s/, '')}>{s}</option>)}
                <optgroup label={t('cat_medical')}>{MED_SPECS.map(([v, ic, k]) => <option key={v} value={v}>{ic} {t(k)}</option>)}</optgroup>
              </select>{fe('spec')}</div>
            <div className="form-group"><label className="form-label">{t('reg_teach_skills')}</label>
              {f.spec ? <SkillPicker key={SPEC_FIELD[f.spec]} value={teachSkills} onChange={setTeachSkills} only={SPEC_FIELD[f.spec]} /> : <div className="form-hint">{t('sp_pick_spec_first')}</div>}</div>
            <div className="form-group"><label className="form-label">{t('reg_bio')}</label><textarea className={cls('bio')} rows={3} value={f.bio} onChange={set('bio')} maxLength={BIO_MAX} placeholder={t('reg_bio_ph')} aria-invalid={!!errors.bio} />{fe('bio')}<div className="form-hint" style={{ textAlign: 'end' }}>{f.bio.length}/{BIO_MAX}</div></div>
            <div className="form-group"><label className="form-label">{t('reg_photo')}</label>
              <label className="img-upload-wrap">
                {photo && <img className="img-preview" style={{ display: 'block' }} src={photo} alt="" />}
                <div className="img-upload-icon">📷</div>
                <div className="img-upload-text"><span>{t('reg_photo_pick')}</span></div>
                <input type="file" accept="image/*" onChange={onPhoto} />
              </label>{fe('photo')}</div>
          </>
        )}
        <div className="terms-text">{t('reg_terms')}</div>
        <button className="btn-full" onClick={submit} disabled={busy}>{t(teacher ? 'reg_btn' : 'reg_btn_pay')}</button>
        <div className="auth-switch"><span>{t('reg_switch')}</span> <a onClick={() => go('login')}>{t('reg_link')}</a></div>
      </div></div>
      <div className="auth-right"><div className="auth-illustration">🚀</div><div className="auth-right-title">{t('reg_right_title')}</div><div className="auth-right-sub">{t('reg_right_sub')}</div></div>
    </div>
  );
}

// Emoji avatar, or the uploaded photo when the person has one.
const Avatar = ({ u }) => u?.photoUrl
  ? <img src={fileUrl(u.photoUrl)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }} />
  : (u?.avatar || '👤');

function ReviewForm({ personId, toast, onSaved }) {
  const { t } = useI18n();
  const [rating, setRating] = useState(0), [comment, setComment] = useState(''), [busy, setBusy] = useState(false);
  const save = async () => {
    if (!rating) return toast(t('review_pick'));
    setBusy(true);
    try { await api.users.review(personId, rating, comment.trim()); toast(t('review_saved')); setComment(''); onSaved(); }
    catch (e) { toast(errText(t, e)); }
    finally { setBusy(false); }
  };
  return (
    <div style={{ marginTop: 16 }}>
      <div className="form-label">{t('review_add')}</div>
      <div className="review-stars" role="radiogroup" style={{ cursor: 'pointer', fontSize: '1.5rem' }}>
        {[1, 2, 3, 4, 5].map(n => <span key={n} role="radio" aria-checked={rating === n} tabIndex={0} onClick={() => setRating(n)} onKeyDown={e => e.key === 'Enter' && setRating(n)}>{n <= rating ? '★' : '☆'}</span>)}
      </div>
      <textarea className="form-input" rows={2} maxLength={500} value={comment} onChange={e => setComment(e.target.value)} placeholder={t('review_ph')} style={{ marginTop: 8 }} />
      <button className="btn-primary" style={{ marginTop: 8 }} onClick={save} disabled={busy}>{t('review_send')}</button>
    </div>
  );
}

export function Profile({ user, person, go, toast = () => {}, enrolled = new Set(), bookmarks = new Set(), openCourse = () => {} }) {
  const { t, lang } = useI18n();
  const demo = !user && !person;                       // not logged in: original demo profile
  const isTeacher = !!person || demo || user.role === 'teacher';
  const name = person?.name || user?.name || 'Nour Ibrahim';
  const avatar = person?.avatar || '👤';
  const bioOf = (o) => o ? (lang === 'ar' ? o.bio_ar : o.bio_en) : null;
  const bio = person ? person.bio : demo ? t('p_bio') : isTeacher ? (bioOf(instructorProfiles[name]) || t('p_bio')) : null;
  const teach = person ? person.teachList : user ? [...new Set([user.skill, ...(user.teachSkills || [])].filter(Boolean))] : ['Python', 'TensorFlow', 'Machine Learning'];
  const learn = person ? person.learnList : user ? (user.skills || []) : ['React', 'UI/UX Design'];
  // Real reviews from the server (not for the not-logged-in demo profile)
  const targetId = person ? person.id : user?.role === 'teacher' ? user.id : null;
  const [rev, setRev] = useState(null);
  const loadReviews = () => { if (targetId) api.users.reviews(targetId).then(setRev).catch(() => {}); };
  useEffect(() => { setRev(null); loadReviews(); }, [targetId]);
  const portfolio = person?.portfolio || [['🤖', 'AI Dashboard'], ['📊', 'Data Viz'], ['⚙️', 'ML Pipeline']];
  const learnerOwn = !person && !!user && !isTeacher;   // a trainee viewing their own profile
  const courseRow = (id) => { const c = coursesData[id], m = COURSE_META[id]; return (
    <div key={id} role="button" tabIndex={0} onClick={() => openCourse(id)} onKeyDown={e => e.key === 'Enter' && openCourse(id)}
      style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 12, borderRadius: 12, background: 'var(--surface2)', border: '1px solid var(--border)', cursor: 'pointer' }}>
      <div style={{ width: 48, height: 48, borderRadius: 10, background: c.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>{c.emoji}</div>
      <div style={{ minWidth: 0 }}><div style={{ fontWeight: 700 }}>{c.name}</div><div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{t('cat_' + m.cat)} · {m.hours} {t('hours')}</div></div>
    </div>); };
  const list = (ids) => <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>{ids.map(courseRow)}</div>;
  return (
    <div className="profile-page">
      {person && <button className="btn-secondary" style={{ marginBottom: 16 }} onClick={() => go('swap')}>{t('back_swap')}</button>}
      <div className="profile-header">
        <div className="profile-avatar-wrap"><div className="profile-avatar">{person ? <Avatar u={person} /> : user?.photo ? <img src={user.photo} alt="" /> : avatar}</div>
          <div className="profile-badges"><span className={`badge ${isTeacher ? 'badge-teacher' : 'badge-learner'}`}>{t(isTeacher ? 'p_teacher' : 'p_learner')}</span>{isTeacher && <span className="badge badge-verified">{t('p_verified')}</span>}</div></div>
        <div className="profile-info"><div className="profile-name">{name}</div>{isTeacher && <div className="profile-joined">{t('p_since')}</div>}{bio && <p className="profile-bio">{bio}</p>}</div>
      </div>
      {(teach.length > 0 || learn.length > 0) && <div className="profile-grid">
        {teach.length > 0 && <div className="profile-card"><div className="profile-card-title">{t('p_teach')}</div><div className="skill-pills">{teach.map(s => <span key={s} className="skill-pill teaching">{s}</span>)}</div></div>}
        {learn.length > 0 && <div className="profile-card"><div className="profile-card-title">{t('p_learn')}</div><div className="skill-pills">{learn.map(s => <span key={s} className="skill-pill learning">{s}</span>)}</div></div>}
      </div>}
      {learnerOwn && <>
        <div className="profile-card" style={{ marginBottom: 24 }}><div className="profile-card-title">{t('p_my_courses')}</div>
          {enrolled.size ? list([...enrolled]) : (
            <div style={{ textAlign: 'center', padding: '24px 8px' }}>
              <div style={{ fontSize: '2.2rem', marginBottom: 8 }}>🎓</div>
              <p style={{ color: 'var(--muted)', marginBottom: 16 }}>{t('p_no_courses')}</p>
              <button className="btn-primary" onClick={() => go('courses')}>{t('p_browse')}</button>
            </div>)}
        </div>
        {bookmarks.size > 0 && <div className="profile-card" style={{ marginBottom: 24 }}><div className="profile-card-title">{t('p_saved')}</div>{list([...bookmarks])}</div>}
      </>}
      {isTeacher && <>
        <div className="profile-card" style={{ marginBottom: 24 }}><div className="profile-card-title">{t('p_portfolio')}</div>
          <div className="portfolio-grid">{portfolio.map(([e, l]) => <div className="portfolio-item" key={l}>{e}<div className="portfolio-item-label">{l}</div></div>)}</div></div>
        <div className="profile-card"><div className="profile-card-title">{t('p_reviews')}{rev?.rating.count > 0 && <span> · ★ {rev.rating.average} ({rev.rating.count})</span>}</div>
          <div style={{ marginTop: 16 }}>
            {!targetId ? [['👨‍🎓', 'Ahmed Mostafa', 'rev1'], ['👩‍🎓', 'Sara Ali', 'rev2']].map(([e, n, k]) => (
              <div className="review-card" key={n}><div className="review-header"><div className="reviewer-avatar">{e}</div><div><div className="reviewer-name">{n}</div></div></div>
                <div className="review-stars">★★★★★</div><p className="review-text">{t(k)}</p></div>
            )) : rev?.reviews.length ? rev.reviews.map(r => (
              <div className="review-card" key={r.id}><div className="review-header"><div className="reviewer-avatar"><Avatar u={r.reviewer} /></div><div><div className="reviewer-name">{r.reviewer.name}</div></div></div>
                <div className="review-stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>{r.comment && <p className="review-text">{r.comment}</p>}</div>
            )) : <p style={{ color: 'var(--muted)' }}>{t('review_none')}</p>}
            {person && user && <ReviewForm personId={person.id} toast={toast} onSaved={loadReviews} />}
          </div></div>
      </>}
    </div>
  );
}

function Booking({ request, toast, onClose }) {
  const { t, lang } = useI18n();
  const [day, setDay] = useState(null), [time, setTime] = useState(null), [link, setLink] = useState('');
  const today = new Date(), y = today.getFullYear(), m = today.getMonth();
  const first = new Date(y, m, 1).getDay(), count = new Date(y, m + 1, 0).getDate();
  const wd = [...Array(7)].map((_, i) => new Intl.DateTimeFormat(lang, { weekday: 'short' }).format(new Date(2023, 0, 1 + i)));
  const slot = (h) => new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit' }).format(new Date(2023, 0, 1, h));
  const confirm = async () => {
    if (!day || time === null) return toast(t('book_pick'));
    try {
      const r = await api.swap.book(request.id, new Date(y, m, day, time).toISOString()); // local time -> universal time
      toast(`${t('booked')} — ${day} ${slot(time)}`); setLink(r.meetingLink);
    } catch (e) { toast(errText(t, e)); }
  };
  return (
    <div className="booking-card">
      <div className="booking-title">{t('book_title')} · {request.other.name}</div>
      <div style={{ marginBottom: 16, fontSize: '0.9rem', color: 'var(--muted)' }}>{t('book_sub')}</div>
      <div className="calendar-grid">
        {wd.map((d, i) => <div className="cal-header" key={i}>{d}</div>)}
        {[...Array(first)].map((_, i) => <div key={'e' + i} className="cal-day empty" />)}
        {[...Array(count)].map((_, i) => { const d = i + 1, past = d < today.getDate();
          return <div key={d} role={past ? undefined : 'button'} tabIndex={past ? undefined : 0}
            className={`cal-day ${d === today.getDate() ? 'today' : ''} ${past ? '' : 'available'} ${day === d ? 'selected' : ''}`}
            onClick={() => !past && setDay(d)}>{d}</div>; })}
      </div>
      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--muted)', marginBottom: 10 }}>{t('book_times')}</div>
      <div className="booking-times">{[9, 11, 14, 16, 19].map(h => <button key={h} className={`time-slot ${time === h ? 'selected' : ''}`} onClick={() => setTime(h)}>{slot(h)}</button>)}</div>
      {link ? <p className="live-note">{t('book_link')} <a href={link} target="_blank" rel="noopener noreferrer" dir="ltr">{link}</a></p>
            : <button className="booking-confirm-btn" onClick={confirm}>{t('book_confirm')}</button>}
      <button className="btn-secondary" style={{ marginTop: 10 }} onClick={onClose}>{t('close')}</button>
    </div>
  );
}

// Chat between the two people of an accepted request. New messages are fetched every 4 seconds.
function Chat({ request, toast, onClose }) {
  const { t } = useI18n();
  const [msgs, setMsgs] = useState([]), [text, setText] = useState(''), [bookings, setBookings] = useState([]);
  const last = useRef(0), box = useRef(null);
  const pull = () => api.swap.messages(request.id, last.current).then(m => {
    if (m.length) { last.current = m[m.length - 1].id; setMsgs(x => [...x, ...m]); }
  }).catch(() => {});
  useEffect(() => {
    last.current = 0; setMsgs([]); pull();
    api.swap.bookings(request.id).then(setBookings).catch(() => {});
    const id = setInterval(pull, 4000);
    return () => clearInterval(id);
  }, [request.id]);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [msgs]);
  const send = async () => {
    const body = text.trim(); if (!body) return;
    setText('');
    try { await api.swap.say(request.id, body); pull(); } catch (e) { setText(body); toast(errText(t, e)); }
  };
  return (
    <div className="profile-card" style={{ marginTop: 24 }}>
      <div className="profile-card-title">💬 {request.other.name} <button className="btn-secondary" style={{ marginInlineStart: 12 }} onClick={onClose}>{t('close')}</button></div>
      {bookings.map(b => <p className="live-note" key={b.id}>📅 {new Date(b.startsAt).toLocaleString()} — {t('book_link')} <a href={b.meetingLink} target="_blank" rel="noopener noreferrer" dir="ltr">{b.meetingLink}</a></p>)}
      <div className="live-chat"><div className="live-msgs" ref={box}>
        {msgs.length === 0 && <p style={{ color: 'var(--muted)' }}>{t('chat_empty')}</p>}
        {msgs.map(m => <div key={m.id} className={`live-msg ${m.mine ? 'me' : ''}`}><strong>{m.mine ? t('live_you') : request.other.name}</strong><span>{m.body}</span></div>)}</div>
        <div className="live-input"><input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder={t('live_type')} aria-label={t('live_type')} maxLength={1000} /><button onClick={send}>{t('live_send')}</button></div></div>
    </div>
  );
}

export function Swap({ user, go, toast, openProfile }) {
  const { t } = useI18n();
  const [matches, setMatches] = useState(null);           // null = still loading
  const [incoming, setIncoming] = useState([]), [outgoing, setOutgoing] = useState([]);
  const [booking, setBooking] = useState(null), [chat, setChat] = useState(null); // the request being booked / chatted
  const load = () => Promise.all([api.swap.matches(), api.swap.requests('incoming'), api.swap.requests('outgoing')])
    .then(([m, i, o]) => { setMatches(m); setIncoming(i); setOutgoing(o); })
    .catch(e => { toast(errText(t, e)); setMatches([]); });
  useEffect(() => { if (user) load(); }, [user?.id]);

  if (!user) return (
    <div className="swap-page"><div className="swap-page-title">{t('swap_title')}</div><p className="swap-page-sub">{t('swap_login')}</p>
      <button className="btn-primary" onClick={() => go('login')}>{t('nav_login')}</button></div>
  );

  const open = new Set([...incoming, ...outgoing].filter(r => r.status === 'pending' || r.status === 'accepted').map(r => r.other.id));
  const myTeach = [user.skill, ...(user.teachSkills || [])].filter(Boolean);
  const send = async (m) => {
    try {
      await api.swap.send({ toUserId: m.user.id, teachSkill: m.wantFromMe[0] || myTeach[0] || '', learnSkill: m.canTeachMe[0] || m.teaches[0] || '' });
      toast(`${t('sent_toast')} ${m.user.name}`); load();
    } catch (e) { toast(errText(t, e)); }
  };
  const answer = async (r, status) => { try { await api.swap.answer(r.id, status); load(); } catch (e) { toast(errText(t, e)); } };
  const seeProfile = (m) => openProfile({ id: m.user.id, name: m.user.name, avatar: m.user.avatar, photoUrl: m.user.photoUrl, bio: m.user.bio, teachList: m.teaches, learnList: m.learns });
  const badge = { pending: 'status-pending', accepted: 'status-accepted', rejected: 'status-rejected', cancelled: 'status-rejected' };

  const requestCard = (r, mine) => (
    <div className="request-card" key={r.id}>
      <div className="request-avatar"><Avatar u={r.other} /></div>
      <div className="request-info"><div className="request-name">{r.other.name}</div>
        <div className="request-skills">{[r.wants && `${t('wants')}: ${r.wants}`, r.offers && `${t('offers')}: ${r.offers}`].filter(Boolean).join(' · ')}</div>
        {r.message && <div className="request-skills">“{r.message}”</div>}</div>
      <span className={`request-status ${badge[r.status]}`}>{t(r.status)}</span>
      {r.status === 'pending' && !mine && <div className="request-actions">
        <button className="req-action-btn accept" onClick={() => answer(r, 'accepted')}>{t('accept')}</button>
        <button className="req-action-btn reject" onClick={() => answer(r, 'rejected')}>{t('reject')}</button></div>}
      {r.status === 'accepted' && <div className="request-actions">
        <button className="req-action-btn" onClick={() => setBooking(r)}>{t('book')}</button>
        <button className="req-action-btn" onClick={() => setChat(r)}>{t('chat')}</button></div>}
    </div>
  );

  return (
    <div className="swap-page">
      <div className="swap-page-title">{t('swap_title')}</div><p className="swap-page-sub">{t('swap_sub')}</p>
      <div className="section-tag" style={{ marginBottom: 16 }}>{t('swap_best')}</div>
      {matches && matches.length === 0 && <p style={{ color: 'var(--muted)', marginBottom: 24 }}>{t('swap_no_matches')}</p>}
      <div className="swap-grid">
        {(matches || []).map(m => (
          <div className="skill-match-card" key={m.user.id}>
            <div className="smc-header"><div className="smc-avatar"><Avatar u={m.user} /></div><div className="smc-meta"><div className="smc-name">{m.user.name}</div>
              <div className="smc-role-badges">{m.teaches[0] && <span className="badge badge-teacher">{t('teaches')}: {m.teaches[0]}</span>}{m.learns[0] && <span className="badge badge-learner">{t('learns')}: {m.learns[0]}</span>}</div></div></div>
            <div className="smc-skills"><div className="smc-skills-label">{t('avail')}</div><div className="smc-tags">{m.teaches.slice(0, 5).map(x => <span className="smc-tag" key={x}>{x}</span>)}</div></div>
            <div className="smc-match-score"><div className="match-score-bar"><div className="match-score-fill" style={{ width: m.percent + '%' }} /></div><span className="match-score-pct">{m.percent}% {t('match')}</span></div>
            <div className="smc-footer">
              <button className="send-request-btn" disabled={open.has(m.user.id)} onClick={() => send(m)}>{open.has(m.user.id) ? t('sent') : t('send_req')}</button>
              <button className="view-profile-btn" onClick={() => seeProfile(m)}>{t('view_profile')}</button>
            </div>
          </div>
        ))}
      </div>
      <div className="requests-section"><div className="requests-section-title">{t('incoming')}</div>
        {incoming.length ? incoming.map(r => requestCard(r, false)) : <p style={{ color: 'var(--muted)' }}>{t('req_none')}</p>}</div>
      {outgoing.length > 0 && <div className="requests-section"><div className="requests-section-title">{t('outgoing')}</div>{outgoing.map(r => requestCard(r, true))}</div>}
      {booking && <Booking request={booking} toast={toast} onClose={() => setBooking(null)} />}
      {chat && <Chat request={chat} toast={toast} onClose={() => setChat(null)} />}
    </div>
  );
}
