import { useState, useRef, useEffect } from 'react';
import { useI18n } from './I18nContext.jsx';

// Rule-based assistant (no external AI service): keyword -> topic -> translated answer.
// To plug in a real LLM later, replace `topicOf` / the reply step in `ask` with a call to your own server endpoint.
const TOPICS = [
  ['medical', ['medical', 'pharmac', 'nursing', 'صيدل', 'تمريض', 'طبي', 'infirm', 'médical']],
  ['live', ['live', 'session', 'جلسة', 'جلسات', 'مباشر', 'direct', 'séance']],
  ['swap', ['swap', 'exchange', 'تبادل', 'échange', 'echange']],
  ['teacher', ['teacher', 'instructor', 'teach', 'exam', 'مدرب', 'مدرس', 'امتحان', 'تدريس', 'enseign', 'formateur', 'examen']],
  ['register', ['register', 'sign up', 'signup', 'account', 'حساب', 'تسجيل', 'inscri', 'compte']],
  ['certificate', ['certificate', 'شهادة', 'شهادات', 'certificat']],
  ['price', ['price', 'free', 'cost', 'سعر', 'اسعار', 'أسعار', 'مجان', 'فلوس', 'prix', 'gratuit', 'coût']],
  ['courses', ['course', 'learn', 'كورس', 'كورسات', 'تعلم', 'cours', 'apprendre']],
  ['theme', ['language', 'dark', 'light', 'theme', 'لغة', 'اللغة', 'مظلم', 'فاتح', 'langue', 'sombre', 'clair']],
  ['hello', [' hi ', ' hey ', ' hello ', 'مرحبا', 'اهلا', 'أهلا', 'السلام', ' salut ', ' bonjour ']],
];
const PAGE = { courses: 'courses', medical: 'courses', live: 'live', swap: 'swap', teacher: 'register', register: 'register' };
const topicOf = (text) => { const m = ' ' + text.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ') + ' '; return TOPICS.find(([, ks]) => ks.some(k => m.includes(k)))?.[0] || 'fallback'; };
const CHIPS = ['courses', 'teacher', 'live', 'price'];

export default function ChatBot({ go }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false), [input, setInput] = useState(''), [typing, setTyping] = useState(false);
  const [msgs, setMsgs] = useState([{ bot: true, key: 'bot_hello_init' }]);   // bot messages store a key so they re-translate on language switch
  const box = useRef(null), timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [msgs, typing, open]);

  const ask = (text, topic) => {
    if (!text.trim() || typing) return;
    setMsgs(m => [...m, { text: text.trim() }]); setInput(''); setTyping(true);
    const tp = topic || topicOf(text);
    timer.current = setTimeout(() => { setMsgs(m => [...m, { bot: true, key: 'bot_' + tp, page: PAGE[tp] }]); setTyping(false); }, 600);
  };
  return (
    <>
      <button className="bot-fab" aria-label={t('bot_title')} aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? '✕' : '🤖'}</button>
      {open && <div className="bot-panel" role="dialog" aria-label={t('bot_title')}>
        <div className="bot-head"><span className="bot-avatar">🤖</span><div><div className="bot-title">{t('bot_title')}</div><div className="bot-sub">{t('bot_sub')}</div></div></div>
        <div className="bot-msgs" ref={box}>
          {msgs.map((m, i) => <div key={i} className={`bot-msg ${m.bot ? 'bot' : 'me'}`}>{m.bot ? t(m.key) : m.text}
            {m.page && <button className="bot-link" onClick={() => { go(m.page); setOpen(false); }}>{t('bot_open')}</button>}</div>)}
          {typing && <div className="bot-msg bot bot-typing"><span /><span /><span /></div>}
        </div>
        <div className="bot-chips">{CHIPS.map(c => <button key={c} onClick={() => ask(t('bot_chip_' + c), c)}>{t('bot_chip_' + c)}</button>)}</div>
        <div className="bot-input"><input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && ask(input)} placeholder={t('bot_ph')} aria-label={t('bot_ph')} /><button onClick={() => ask(input)}>{t('live_send')}</button></div>
      </div>}
    </>
  );
}
