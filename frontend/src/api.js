// Fetch wrapper: adds the access token and silently refreshes it once on a 401
const BASE = (import.meta.env.VITE_API_URL || 'https://webdev3-capstone.onrender.com/api').replace(/\/+$/, '');

export const tokens = {
  get access() { return localStorage.getItem('accessToken'); },
  get refresh() { return localStorage.getItem('refreshToken'); },
  set({ accessToken, refreshToken }) {
    if (accessToken) localStorage.setItem('accessToken', accessToken);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
  },
  clear() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  },
};

export async function api(path, { method = 'GET', body, auth = true } = {}) {
  const send = () =>
    fetch(BASE + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(auth && tokens.access ? { Authorization: `Bearer ${tokens.access}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

  let res = await send();

  if (res.status === 401 && auth && tokens.refresh) {
    const r = await fetch(BASE + '/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: tokens.refresh }),
    });
    if (r.ok) {
      tokens.set(await r.json());
      res = await send();
    } else {
      tokens.clear();
      window.location.href = '/login';
    }
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}
