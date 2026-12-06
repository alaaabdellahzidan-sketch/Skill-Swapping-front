// ─────────────────────────────────────────────────────────────
// Payment config — EDIT THESE VALUES before going live.
// (Later the backend can serve them, so they live in one place.)
// ─────────────────────────────────────────────────────────────
export const PAYMENT_CONFIG = {
  currency: 'EGP',
  amount: 100, // TODO: replace with your real registration price
  receivers: {
    fawry: '0000000',                   // TODO: your Fawry merchant / payment code
    vodafone: '01000000000',            // TODO: your Vodafone Cash number
    etisalat: '01100000000',            // TODO: your Etisalat Cash number
    instapay: 'skillswapping@instapay', // TODO: your InstaPay address
  },
};

// kind: 'fawry'    → user pays on your Fawry code, enters the receipt number + uploads the receipt
//       'wallet'   → Vodafone/Etisalat Cash: sender number + transaction ID + screenshot
//       'instapay' → InstaPay: sender address/phone + transaction ID + screenshot
// soon: true → shown but disabled until a real payment gateway (e.g. Paymob) is connected on the backend.
export const PAYMENT_METHODS = [
  { id: 'fawry',    icon: '🏪', key: 'pay_fawry',    kind: 'fawry' },
  { id: 'vodafone', icon: '🔴', key: 'pay_vodafone', kind: 'wallet', prefix: '010' },
  { id: 'etisalat', icon: '🟢', key: 'pay_etisalat', kind: 'wallet', prefix: '011' },
  { id: 'instapay', icon: '⚡', key: 'pay_instapay', kind: 'instapay' },
  { id: 'card',     icon: '💳', key: 'pay_card',     soon: true },
];

export const EMPTY_PAYMENT = { method: '', sender: '', ref: '', proof: null };
export const MAX_PROOF_BYTES = 5 * 1024 * 1024;

// "+20 101 234 5678" / "0101-234-5678" → "01012345678"
export const normalizePhone = (s) => s.replace(/[\s\-()]/g, '').replace(/^\+?20/, '0');

const INSTAPAY_RE = /^[A-Za-z0-9._\-]{3,}@[A-Za-z]{3,}$/;

// Returns { fieldKey: translationKey } — same style as the rest of the form.
export function validatePayment(p) {
  const e = {};
  const m = PAYMENT_METHODS.find(x => x.id === p.method);
  if (!m || m.soon) return { pay_method: 'err_pay_method' };
  if (m.kind === 'wallet') {
    const n = normalizePhone(p.sender);
    if (!n) e.pay_sender = 'err_pay_sender_req';
    else if (!new RegExp(`^${m.prefix}\\d{8}$`).test(n)) e.pay_sender = m.id === 'vodafone' ? 'err_pay_vf' : 'err_pay_et';
  }
  if (m.kind === 'instapay') {
    const s = p.sender.trim();
    if (!s) e.pay_sender = 'err_pay_sender_req';
    else if (!INSTAPAY_RE.test(s) && !/^01[0125]\d{8}$/.test(normalizePhone(s))) e.pay_sender = 'err_pay_ip';
  }
  const r = p.ref.trim();
  if (!r) e.pay_ref = 'err_pay_ref_req';
  else if (!/^[A-Za-z0-9]{6,25}$/.test(r)) e.pay_ref = 'err_pay_ref';
  if (!p.proof) e.pay_proof = 'err_pay_proof';
  return e;
}

// Sent to the backend together with the screenshot file (multipart): POST /api/auth/register
// The image itself travels as a file part, not inside this object.
export function buildPaymentPayload(p) {
  const m = PAYMENT_METHODS.find(x => x.id === p.method);
  const sender = m.kind === 'wallet' ? normalizePhone(p.sender)
    : m.kind === 'instapay' ? (INSTAPAY_RE.test(p.sender.trim()) ? p.sender.trim().toLowerCase() : normalizePhone(p.sender))
    : null;
  return {
    method: m.id,                         // fawry | vodafone | etisalat | instapay
    amount: PAYMENT_CONFIG.amount,
    currency: PAYMENT_CONFIG.currency,
    senderAccount: sender,                // wallet number / InstaPay address (null for fawry)
    transactionRef: p.ref.trim(),         // TODO(backend): must be UNIQUE — rejects the same receipt used twice
    proof: { fileName: p.proof.name, mimeType: p.proof.type, size: p.proof.size },
    status: 'pending_review',             // the admin confirms against his wallet / Fawry statement, then activates the account
    createdAt: new Date().toISOString(),
  };
}
