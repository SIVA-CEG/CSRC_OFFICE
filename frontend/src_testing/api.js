const BASE = import.meta.env.VITE_TESTING_API_URL || 'http://localhost:5001/api';
const KEY = 'testing_office_auth';

export const getAuth = () => {
  try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; }
};
export const logout = () => sessionStorage.removeItem(KEY);

async function request(path, { method = 'GET', body } = {}) {
  const token = getAuth()?.token;
  const isForm = body instanceof FormData;
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body && !isForm && { 'Content-Type': 'application/json' }),
      },
      body: isForm ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the Testing server. Is it running?');
  }
  if (res.status === 401 && token) {
    logout();
    window.location.assign('/testing-login');
  }
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `Request failed (${res.status})`);
  return res;
}

export const get = async (path) => (await request(path)).json();
export const post = async (path, body) => (await request(path, { method: 'POST', body })).json();
export const put = async (path, body) => (await request(path, { method: 'PUT', body })).json();
export const patch = async (path, body) => (await request(path, { method: 'PATCH', body })).json();

export async function login(username, password) {
  const data = await post('/office/auth/login', { username, password });
  sessionStorage.setItem(KEY, JSON.stringify(data));
}

// Files need the token, so they are fetched first and then shown. The tab is opened before the await to avoid popup blocking.
export async function openFile(path) {
  const tab = window.open('', '_blank');
  try {
    const url = URL.createObjectURL(await (await request(path)).blob());
    if (tab) tab.location = url;
    else window.location.assign(url);
  } catch (e) {
    tab?.close();
    window.alert(e.message);
  }
}

// Saves a file (for example the CSV report) to the user's computer
export async function download(path, filename) {
  try {
    const url = URL.createObjectURL(await (await request(path)).blob());
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  } catch (e) {
    window.alert(e.message);
  }
}
