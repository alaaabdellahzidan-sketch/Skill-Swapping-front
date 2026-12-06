// Single place where the frontend talks to the backend.
// Set VITE_API_URL in a ".env" file next to package.json (e.g. VITE_API_URL=http://localhost:5000).
const API_URL = (import.meta.env?.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const TOKEN_KEY = 'ss_token';

// ---------- login token (kept in the browser so a refresh does not log you out) ----------
export const getToken = () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } };
export const setToken = (t) => { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch {} };

// "/uploads/photos/x.jpg" -> "http://localhost:5000/uploads/photos/x.jpg"
export const fileUrl = (p) => (!p ? null : /^https?:/.test(p) ? p : API_URL + p);

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.message || 'Request failed');
    this.status = status;
    this.code = body?.code || 'ERROR';
    this.errors = body?.errors || null; // { field: 'err_key' } for form errors
  }
}

// Turns an error into a translated sentence: field error key -> "api_<CODE>" key -> server message.
export function errText(t, e) {
  if (e?.errors) return t(Object.values(e.errors)[0]);
  const key = 'api_' + (e?.code || 'ERROR');
  const s = t(key);
  return s !== key ? s : (e?.message || t('err_submit'));
}

async function request(method, path, { json, form } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let body;
  if (json !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(json); }
  if (form) body = form;
  let res;
  try { res = await fetch(API_URL + path, { method, headers, body }); }
  catch { throw new ApiError(0, { code: 'NETWORK', message: 'Cannot reach the server' }); }
  const isJson = (res.headers.get('content-type') || '').includes('json');
  const data = isJson ? await res.json() : res;
  if (!res.ok) {
    const err = new ApiError(res.status, isJson ? data : null);
    if (err.code === 'PAYMENT_REQUIRED') { // tell the app to open the payment page (live session -> pay for that session, otherwise skill swap)
      const live = path.match(/^\/api\/live\/(\d+)\/join/);
      try { window.dispatchEvent(new CustomEvent('need-payment', { detail: live ? { purpose: 'live', refId: Number(live[1]) } : { purpose: 'swap', refId: null } })); } catch {}
    }
    throw err;
  }
  return data;
}

// Server user + skills -> the "user" object the React pages already use.
const toUser = (u, skills = { teach: [], learn: [] }) => ({
  id: u.id, name: u.name, email: u.email, role: u.role, status: u.status, examPassed: u.examPassed,
  skill: u.specialty || undefined,                                  // teacher main specialty
  teachSkills: skills.teach.filter((s) => s !== u.specialty),       // other skills he teaches
  skills: skills.learn,                                             // skills he wants to learn
  photo: fileUrl(u.photoUrl),
});

export async function fetchCurrentUser() {
  const { user, skills } = await request('GET', '/api/auth/me');
  return toUser(user, skills);
}

export async function login(email, password) {
  const { token } = await request('POST', '/api/auth/login', { json: { email, password } });
  setToken(token);
  return fetchCurrentUser();
}

export const logout = () => setToken(null);

// account: { firstName, lastName, email, phone, password, role, skills }
// payment: object from buildPaymentPayload()   ·   proofFile: the screenshot (File)
export function submitSignup(account, payment, proofFile) {
  const body = new FormData();
  body.append('account', JSON.stringify(account));
  body.append('payment', JSON.stringify(payment));
  body.append('proof', proofFile);
  return request('POST', '/api/auth/register', { form: body });
}

// Learner sign-up: no payment here any more; the server logs him in at once.
export async function registerLearner(account) {
  const body = new FormData();
  body.append('account', JSON.stringify(account));
  const { token } = await request('POST', '/api/auth/register', { form: body });
  setToken(token);
  return fetchCurrentUser();
}

// Pay for skill swapping (purpose 'swap') or for one live session (purpose 'live', refId = session id).
export function submitPayment(purpose, refId, payment, proofFile) {
  const body = new FormData();
  body.append('purpose', purpose);
  if (refId != null) body.append('refId', String(refId));
  body.append('payment', JSON.stringify(payment));
  body.append('proof', proofFile);
  return request('POST', '/api/payment/submit', { form: body });
}

// Teacher sign-up: the server logs him in at once (then he takes the exam).
export async function registerTeacher(account, photoFile) {
  const body = new FormData();
  body.append('account', JSON.stringify(account));
  body.append('photo', photoFile);
  const { token } = await request('POST', '/api/auth/register', { form: body });
  setToken(token);
  return fetchCurrentUser();
}

const qs = (o) => new URLSearchParams(o).toString();

export const api = {
  users: {
    get: (id) => request('GET', `/api/users/${id}`),
    reviews: (id) => request('GET', `/api/users/${id}/reviews`),
    review: (id, rating, comment) => request('POST', `/api/users/${id}/reviews`, { json: { rating, comment } }),
  },
  courses: {
    list: () => request('GET', '/api/courses').then((r) => r.courses),
    enrolled: () => request('GET', '/api/courses/me/enrollments').then((r) => r.courses),
    saved: () => request('GET', '/api/courses/me/bookmarks').then((r) => r.courses),
    enroll: (id) => request('POST', `/api/courses/${id}/enroll`),
    save: (id) => request('POST', `/api/courses/${id}/bookmark`),
    unsave: (id) => request('DELETE', `/api/courses/${id}/bookmark`),
  },
  swap: {
    matches: () => request('GET', '/api/swap/matches').then((r) => r.matches),
    requests: (box) => request('GET', `/api/swap/requests?${qs({ box })}`).then((r) => r.requests),
    send: (body) => request('POST', '/api/swap/requests', { json: body }),
    answer: (id, status) => request('PATCH', `/api/swap/requests/${id}`, { json: { status } }),
    book: (id, startsAt) => request('POST', `/api/swap/requests/${id}/bookings`, { json: { startsAt } }),
    bookings: (id) => request('GET', `/api/swap/requests/${id}/bookings`).then((r) => r.bookings),
    messages: (id, after = 0) => request('GET', `/api/swap/requests/${id}/messages?${qs({ after })}`).then((r) => r.messages),
    say: (id, body) => request('POST', `/api/swap/requests/${id}/messages`, { json: { body } }),
  },
  live: {
    list: () => request('GET', '/api/live').then((r) => r.sessions),
    create: (body) => request('POST', '/api/live', { json: body }),
    join: (id) => request('POST', `/api/live/${id}/join`),
    remind: (id, on) => request(on ? 'PUT' : 'DELETE', `/api/live/${id}/reminder`),
  },
  exam: {
    start: () => request('POST', '/api/exam/start'),
    answer: (id, position, choice) => request('POST', `/api/exam/${id}/answer`, { json: { position, choice } }),
    finish: (id) => request('POST', `/api/exam/${id}/finish`),
  },
  admin: {
    payments: (status = 'pending_review') => request('GET', `/api/admin/payments?${qs({ status })}`).then((r) => r.payments),
    // the screenshot needs the admin token, so we download it and make a local image address from it
    proof: async (id) => URL.createObjectURL(await (await request('GET', `/api/admin/payments/${id}/proof`)).blob()),
    review: (id, status) => request('PATCH', `/api/admin/payments/${id}`, { json: { status } }),
  },
};
